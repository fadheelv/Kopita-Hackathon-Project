import { createFileRoute, Link, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import {
  Bell,
  Coins,
  HandCoins,
  QrCode,
  Sparkles,
  TrendingUp,
  Trophy,
  Users,
  Vote as VoteIcon,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { rupiah } from "@/lib/format";
import {
  Area,
  AreaChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export const Route = createFileRoute("/_authenticated/dashboard")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) return; // biar route.tsx (_authenticated) yang urus redirect ke /auth

    // Kalau yang login adalah pengurus koperasi, jangan tampilkan dashboard
    // anggota — lempar ke panel admin.
    const { data: pengurus } = await supabase
      .from("pengurus_koperasi")
      .select("pengurus_ref")
      .eq("user_id", data.user.id)
      .limit(1);

    if (pengurus && pengurus.length > 0) {
      throw redirect({ to: "/admin" });
    }
  },
  component: MemberDashboard,
  head: () => ({ meta: [{ title: "Dashboard Anggota — Kopita" }] }),
});

function useDashboardData(userId?: string) {
  return useQuery({
    enabled: !!userId,
    queryKey: ["member-dashboard", userId],
    queryFn: async () => {
      // 1. Ambil data anggota berdasarkan user_id
      const { data: anggota } = await supabase
        .from("anggota_koperasi")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();

      if (!anggota) {
        return {
          anggota: null,
          simpanan: [],
          rat: null,
          notifs: [],
          votingAktif: 0,
          totalPoin: 0,
          trustScore: 0,
          profil: null,
          eventDiikuti: 0,
        };
      }

      const anggotaRef = anggota.anggota_ref;
      const koperasiRef = anggota.koperasi_ref;

      // 2. Parallel fetch semua data yang dibutuhkan
      const [simpananRes, ratRes, notifRes, votingRes, poinRes, trustRes, profilRes, eventRes] =
        await Promise.all([
          // Simpanan anggota
          supabase
            .from("simpanan_anggota")
            .select("*")
            .eq("anggota_ref", anggotaRef)
            .order("dibuat_pada", { ascending: false }),

          // RAT terbaru koperasi
          supabase
            .from("rat_koperasi")
            .select("*")
            .eq("koperasi_ref", koperasiRef)
            .order("tahun_buku", { ascending: false })
            .limit(1)
            .maybeSingle(),

          // Notifikasi anggota
          supabase
            .from("notifikasi")
            .select("*")
            .eq("anggota_ref", anggotaRef)
            .order("dibuat_pada", { ascending: false })
            .limit(5),

          // Voting aktif di koperasi
          supabase
            .from("voting_polling")
            .select("voting_id")
            .eq("koperasi_ref", koperasiRef)
            .eq("status", "ACTIVE"),

          // Total poin dari log
          supabase
            .from("anggota_poin_log")
            .select("jumlah_poin")
            .eq("anggota_ref", anggotaRef),

          // Trust score terbaru
          supabase
            .from("anggota_trust_score")
            .select("skor")
            .eq("anggota_ref", anggotaRef)
            .order("dibuat_pada", { ascending: false })
            .limit(1)
            .maybeSingle(),

          // Profil koperasi
          supabase
            .from("profil_koperasi")
            .select("*")
            .eq("koperasi_ref", koperasiRef)
            .maybeSingle(),

          // Event yang diikuti
          supabase
            .from("event_peserta")
            .select("peserta_id")
            .eq("anggota_ref", anggotaRef),
        ]);

      const totalPoin = (poinRes.data ?? []).reduce(
        (sum, row) => sum + (row.jumlah_poin ?? 0),
        0
      );

      return {
        anggota,
        simpanan: simpananRes.data ?? [],
        rat: ratRes.data,
        notifs: notifRes.data ?? [],
        votingAktif: (votingRes.data ?? []).length,
        totalPoin,
        trustScore: trustRes.data?.skor ?? 50,
        profil: profilRes.data,
        eventDiikuti: (eventRes.data ?? []).length,
      };
    },
  });
}

function MemberDashboard() {
  const { user } = useAuth();
  const { data, isLoading } = useDashboardData(user?.id);

  const anggota = data?.anggota;
  const nama =
    anggota?.nama ??
    user?.user_metadata?.full_name ??
    "Anggota";

  // Total saldo simpanan yang sudah PAID
  const balance = (data?.simpanan ?? [])
    .filter((s) => s.status === "PAID")
    .reduce((sum, s) => sum + (s.jumlah_simpanan ?? 0), 0);

  // Estimasi SHU dari laporan_hasil_usaha RAT terbaru
  const shuRaw = data?.rat?.laporan_hasil_usaha as
    | { shu?: number }
    | null
    | undefined;
  const estimatedShu = shuRaw?.shu ?? 0;

  const trust = data?.trustScore ?? 50;
  const points = data?.totalPoin ?? 0;
  const level = deriveLevel(points);

  // Tren simpanan: ambil dari array simpanan per bulan
  const trend = buildSavingsTrend(data?.simpanan ?? [], balance);

  const participationSeries = buildParticipationSeries(
    data?.eventDiikuti ?? 0,
    data?.votingAktif ?? 0
  );

  const namaKoperasi = data?.profil?.nama_koperasi ?? "Koperasi Kopita";

  return (
    <AppShell variant="member">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Selamat datang kembali,</p>
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">{nama}</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Berikut ringkasan aktivitas Anda di {namaKoperasi}.
            </p>
          </div>
          <Badge className="gap-1 bg-gold text-gold-foreground hover:bg-gold/90">
            <Sparkles className="h-3.5 w-3.5" /> {levelLabel(level)}
          </Badge>
        </div>

        {/* Digital Member Card + Summary */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="relative overflow-hidden border-none bg-primary text-primary-foreground shadow-soft-lg lg:col-span-1">
            <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/25 blur-3xl" />
            <CardContent className="relative p-6">
              <div className="flex items-start justify-between">
                <div>
                  <p className="text-xs uppercase tracking-widest opacity-70">Kartu Anggota Digital</p>
                  <h2 className="mt-2 font-display text-2xl">{nama}</h2>
                  <p className="text-sm opacity-80">{namaKoperasi}</p>
                </div>
                <div className="rounded-lg bg-primary-foreground/10 p-2 backdrop-blur">
                  <QrCode className="h-8 w-8" />
                </div>
              </div>
              <div className="mt-6 grid grid-cols-3 gap-3 text-xs">
                <MiniStat label="Trust" value={String(trust)} />
                <MiniStat label="Status" value={anggota?.status_keanggotaan ?? "-"} />
                <MiniStat label="Poin" value={String(points)} />
              </div>
              <div className="mt-6 flex items-center justify-between text-xs">
                <span className="opacity-70">Level</span>
                <span className="font-semibold">{levelLabel(level)}</span>
              </div>
              <Progress value={levelProgress(level, points)} className="mt-2 h-1.5 bg-primary-foreground/20" />
            </CardContent>
          </Card>

          <div className="grid gap-4 sm:grid-cols-2 lg:col-span-2">
            <SummaryCard icon={Coins} label="Total Simpanan" value={rupiah(balance)} sub="Real-time" />
            <SummaryCard
              icon={HandCoins}
              label="Proyeksi SHU"
              value={rupiah(estimatedShu)}
              sub={`Tahun ${data?.rat?.tahun_buku ?? new Date().getFullYear()}`}
            />
            <SummaryCard icon={Trophy} label="Poin Reward" value={points.toLocaleString("id-ID")} sub="Klaim voucher UMKM" />
            <SummaryCard
              icon={TrendingUp}
              label="Trust Score"
              value={`${trust}/100`}
              sub="Skor kepercayaan Anda"
            />
          </div>
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border/60 shadow-soft lg:col-span-2">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold">Tren Simpanan</h3>
                  <p className="text-xs text-muted-foreground">6 bulan terakhir</p>
                </div>
                <Badge variant="secondary">{rupiah(balance)}</Badge>
              </div>
              <div className="h-64">
                <ResponsiveContainer>
                  <AreaChart data={trend}>
                    <defs>
                      <linearGradient id="gSav" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="0%" stopColor="var(--color-primary)" stopOpacity={0.35} />
                        <stop offset="100%" stopColor="var(--color-primary)" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis
                      stroke="var(--color-muted-foreground)"
                      fontSize={12}
                      tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}jt`}
                    />
                    <Tooltip
                      formatter={(v: number) => rupiah(v)}
                      contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }}
                    />
                    <Area
                      type="monotone"
                      dataKey="v"
                      stroke="var(--color-primary)"
                      fill="url(#gSav)"
                      strokeWidth={2}
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <div>
                  <h3 className="font-display text-lg font-semibold">Aktivitas</h3>
                  <p className="text-xs text-muted-foreground">6 bulan terakhir</p>
                </div>
              </div>
              <div className="h-64">
                <ResponsiveContainer>
                  <LineChart data={participationSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke="var(--color-gold)"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Quick actions + notifications */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border/60 shadow-soft lg:col-span-2">
            <CardContent className="p-6">
              <h3 className="font-display text-lg font-semibold">Aksi Cepat</h3>
              <div className="mt-4 grid gap-3 sm:grid-cols-2">
                <QuickAction icon={VoteIcon} to="/cooperative" label="Voting Aktif" desc={`${data?.votingAktif ?? 0} sesi voting terbuka`} />
                <QuickAction icon={Users} to="/forum" label="Buka Forum" desc="Diskusi warga" />
                <QuickAction icon={Coins} to="/cooperative" label="Riwayat Simpanan" desc="Semua transaksi" />
                <QuickAction icon={HandCoins} to="/cooperative" label="Detail SHU" desc="Proyeksi & distribusi" />
              </div>
            </CardContent>
          </Card>
          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">Notifikasi Terbaru</h3>
                <Bell className="h-4 w-4 text-muted-foreground" />
              </div>
              <ul className="space-y-3">
                {(data?.notifs ?? []).length === 0 && (
                  <li className="rounded-lg border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground">
                    Belum ada notifikasi.
                  </li>
                )}
                {(data?.notifs ?? []).map((n) => (
                  <li
                    key={n.notifikasi_id}
                    className={`rounded-lg border p-3 ${n.is_read ? "border-border/40" : "border-primary/40 bg-primary/5"}`}
                  >
                    <div className="text-sm font-medium">{n.judul}</div>
                    <div className="mt-0.5 text-xs text-muted-foreground">{n.pesan}</div>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">Memuat data…</p>}
      </div>
    </AppShell>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <div className="opacity-70">{label}</div>
      <div className="text-lg font-semibold">{value}</div>
    </div>
  );
}

function SummaryCard({
  icon: Icon,
  label,
  value,
  sub,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  sub: string;
}) {
  return (
    <Card className="border-border/60 shadow-soft">
      <CardContent className="p-6">
        <div className="mb-4 flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
        <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
      </CardContent>
    </Card>
  );
}

function QuickAction({
  to,
  icon: Icon,
  label,
  desc,
}: {
  to: "/cooperative" | "/forum";
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  desc: string;
}) {
  return (
    <Button
      asChild
      variant="outline"
      className="h-auto w-full justify-start gap-4 rounded-xl border-border/60 bg-card p-4 text-left hover:bg-muted"
    >
      <Link to={to}>
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-sm font-semibold">{label}</div>
          <div className="text-xs font-normal text-muted-foreground">{desc}</div>
        </div>
      </Link>
    </Button>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function deriveLevel(points: number): string {
  if (points >= 5000) return "village_champion";
  if (points >= 2000) return "gold";
  if (points >= 800) return "silver";
  if (points >= 300) return "bronze";
  return "new";
}

function levelLabel(l: string) {
  return (
    {
      new: "Anggota Baru",
      bronze: "Bronze",
      silver: "Silver",
      gold: "Gold",
      village_champion: "Village Champion",
    } as Record<string, string>
  )[l] ?? l;
}

function levelProgress(l: string, points: number) {
  const targets: Record<string, number> = {
    new: 300,
    bronze: 800,
    silver: 2000,
    gold: 5000,
    village_champion: 5000,
  };
  const t = targets[l] ?? 300;
  return Math.min(100, Math.round((points / t) * 100));
}

function buildSavingsTrend(
  simpanan: { jumlah_simpanan: number | null; dibuat_pada: string | null; status: string | null }[],
  current: number
) {
  const months: string[] = [];
  const now = new Date();
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    months.push(d.toLocaleDateString("id-ID", { month: "short" }));
  }
  if (!simpanan.length) {
    const base = current || 5_000_000;
    return months.map((m, i) => ({ m, v: Math.round(base * (0.55 + i * 0.09)) }));
  }
  // Kumpulkan simpanan per bulan
  const byMonth = new Map<string, number>();
  let running = 0;
  for (const s of [...simpanan].reverse()) {
    if (!s.dibuat_pada) continue;
    const key = new Date(s.dibuat_pada).toLocaleDateString("id-ID", { month: "short" });
    const amount = s.status === "PAID" ? (s.jumlah_simpanan ?? 0) : 0;
    running += amount;
    byMonth.set(key, running);
  }
  return months.map((m) => ({ m, v: byMonth.get(m) ?? running }));
}

function buildParticipationSeries(eventCount: number, votingCount: number) {
  const months = ["Jan", "Feb", "Mar", "Apr", "Mei", "Jun"];
  // Generate sederhana berdasarkan data nyata di bulan terakhir
  return months.map((m, i) => ({
    m,
    v: i < 5 ? Math.max(0, (eventCount + votingCount) * (i + 1) * 2) : (eventCount + votingCount) * 12,
  }));
}