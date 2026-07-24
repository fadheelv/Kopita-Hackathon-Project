import { createFileRoute, redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Line,
  LineChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import {
  Activity,
  HeartPulse,
  ShieldCheck,
  TrendingUp,
  Users,
  Vote,
  Wallet,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { rupiah, compactNumber, initials } from "@/lib/format";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";

export const Route = createFileRoute("/_authenticated/admin")({
  beforeLoad: async () => {
    const { data } = await supabase.auth.getUser();
    if (!data.user) throw redirect({ to: "/auth", search: { mode: "login" } });

    // Cek apakah user adalah pengurus koperasi (pengganti user_roles)
    const { data: pengurus } = await supabase
      .from("pengurus_koperasi")
      .select("pengurus_ref")
      .eq("user_id", data.user.id)
      .limit(1);

    if (!pengurus || pengurus.length === 0) {
      throw redirect({ to: "/dashboard" });
    }
  },
  component: AdminDashboard,
  head: () => ({ meta: [{ title: "Dashboard Pengurus — Kopita" }] }),
});

function useAdminData() {
  return useQuery({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      // Ambil koperasi_ref pengurus yang login
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData.user?.id;

      const { data: pengurusData } = await supabase
        .from("pengurus_koperasi")
        .select("koperasi_ref, pengurus_ref, jabatan")
        .eq("user_id", userId!)
        .limit(1)
        .maybeSingle();

      const koperasiRef = pengurusData?.koperasi_ref;
      if (!koperasiRef) return null;

      const [anggota, simpanan, votings, events, peserta, profil, rat, trustScores] =
        await Promise.all([
          // Semua anggota koperasi ini
          supabase
            .from("anggota_koperasi")
            .select("*")
            .eq("koperasi_ref", koperasiRef),

          // Simpanan koperasi ini
          supabase
            .from("simpanan_anggota")
            .select("*")
            .eq("koperasi_ref", koperasiRef)
            .order("dibuat_pada", { ascending: false })
            .limit(30),

          // Voting di koperasi ini
          supabase
            .from("voting_polling")
            .select("*")
            .eq("koperasi_ref", koperasiRef),

          // Event koperasi ini
          supabase
            .from("event_koperasi")
            .select("*")
            .eq("koperasi_ref", koperasiRef),

          // Peserta event
          supabase.from("event_peserta").select("event_id"),

          // Profil koperasi
          supabase
            .from("profil_koperasi")
            .select("*")
            .eq("koperasi_ref", koperasiRef)
            .maybeSingle(),

          // RAT terbaru
          supabase
            .from("rat_koperasi")
            .select("*")
            .eq("koperasi_ref", koperasiRef)
            .order("tahun_buku", { ascending: false })
            .limit(1)
            .maybeSingle(),

          // Trust score semua anggota
          supabase
            .from("anggota_trust_score")
            .select("anggota_ref, skor")
            .order("dibuat_pada", { ascending: false }),
        ]);

      return {
        koperasiRef,
        pengurusData,
        anggota: anggota.data ?? [],
        simpanan: simpanan.data ?? [],
        votings: votings.data ?? [],
        events: events.data ?? [],
        peserta: peserta.data ?? [],
        profil: profil.data,
        rat: rat.data,
        trustScores: trustScores.data ?? [],
      };
    },
  });
}

function AdminDashboard() {
  const { data, isLoading } = useAdminData();

  if (!data && !isLoading) {
    return (
      <AppShell variant="admin">
        <div className="flex h-64 items-center justify-center text-muted-foreground">
          Data tidak ditemukan. Pastikan akun Anda terdaftar sebagai pengurus koperasi.
        </div>
      </AppShell>
    );
  }

  const anggota = data?.anggota ?? [];
  const simpanan = data?.simpanan ?? [];
  const votings = data?.votings ?? [];
  const events = data?.events ?? [];

  const totalMembers = anggota.length;
  const activeMembers = anggota.filter((a) => a.status_keanggotaan === "Approved").length;

  // Total simpanan PAID
  const totalSavings = simpanan
    .filter((s) => s.status === "PAID")
    .reduce((sum, s) => sum + (s.jumlah_simpanan ?? 0), 0);

  // SHU dari RAT terbaru
  const shuRaw = data?.rat?.laporan_hasil_usaha as { shu?: number } | null | undefined;
  const shuDistributed = shuRaw?.shu ?? 0;

  // Trust score rata-rata dari anggota koperasi ini
  const anggotaRefs = new Set(anggota.map((a) => a.anggota_ref));
  const relevantTrust = (data?.trustScores ?? []).filter((t) => anggotaRefs.has(t.anggota_ref));
  // Ambil skor terbaru per anggota
  const latestTrustByAnggota = new Map<string, number>();
  for (const t of relevantTrust) {
    if (!latestTrustByAnggota.has(t.anggota_ref)) {
      latestTrustByAnggota.set(t.anggota_ref, t.skor);
    }
  }
  const avgTrust =
    latestTrustByAnggota.size > 0
      ? Math.round(
          Array.from(latestTrustByAnggota.values()).reduce((a, b) => a + b, 0) /
            latestTrustByAnggota.size
        )
      : 0;

  const openVotings = votings.filter((v) => v.status === "ACTIVE").length;

  const growth = buildGrowth(anggota);
  const trustHeat = buildTrustHeat(Array.from(latestTrustByAnggota.values()));

  // Top anggota berdasarkan trust score
  const topMembers = anggota
    .map((a) => ({
      ...a,
      skor: latestTrustByAnggota.get(a.anggota_ref) ?? 0,
    }))
    .sort((a, b) => b.skor - a.skor)
    .slice(0, 5);

  return (
    <AppShell variant="admin">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Panel Pengurus</p>
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">
              {data?.profil?.nama_koperasi ?? "Kesehatan Koperasi"}
            </h1>
          </div>
          <Badge className="gap-1 bg-success/15 text-success hover:bg-success/15">
            <HeartPulse className="h-3.5 w-3.5" />
            {avgTrust >= 70 ? "Sehat" : "Perlu perhatian"} · Skor {avgTrust}
          </Badge>
        </div>

        {/* KPI Grid */}
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <KpiCard
            icon={Users}
            label="Anggota Aktif"
            value={compactNumber(activeMembers)}
            sub={`dari ${totalMembers} total`}
          />
          <KpiCard
            icon={ShieldCheck}
            label="Trust Score Rata-rata"
            value={`${avgTrust}/100`}
            sub="Rata-rata anggota"
          />
          <KpiCard
            icon={Vote}
            label="Voting Terbuka"
            value={String(openVotings)}
            sub={`${votings.length} total voting`}
          />
          <KpiCard
            icon={Wallet}
            label="Total Simpanan"
            value={rupiah(totalSavings)}
            sub="Akumulatif PAID"
          />
          <KpiCard
            icon={TrendingUp}
            label="SHU Tahun Berjalan"
            value={rupiah(shuDistributed)}
            sub={`Tahun buku ${data?.rat?.tahun_buku ?? "-"}`}
          />
          <KpiCard
            icon={Activity}
            label="Kegiatan"
            value={String(events.length)}
            sub={`${data?.peserta?.length ?? 0} pendaftar`}
          />
          <KpiCard
            icon={Users}
            label="Menunggu Approval"
            value={String(anggota.filter((a) => a.status_keanggotaan === "Requested").length)}
            sub="Anggota baru"
          />
          <KpiCard
            icon={Activity}
            label="Engagement Index"
            value={`${Math.min(100, Math.round((activeMembers / Math.max(totalMembers, 1)) * 100))}%`}
            sub="Anggota aktif / total"
          />
        </div>

        {/* Charts */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border/60 shadow-soft lg:col-span-2">
            <CardContent className="p-6">
              <div className="mb-4">
                <h3 className="font-display text-lg font-semibold">Pertumbuhan Anggota</h3>
                <p className="text-xs text-muted-foreground">6 bulan terakhir</p>
              </div>
              <div className="h-72">
                <ResponsiveContainer>
                  <LineChart data={growth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }}
                    />
                    <Line
                      type="monotone"
                      dataKey="v"
                      stroke="var(--color-primary)"
                      strokeWidth={2.5}
                      dot={{ r: 3 }}
                    />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <div className="mb-4">
                <h3 className="font-display text-lg font-semibold">Sebaran Trust Score</h3>
                <p className="text-xs text-muted-foreground">Segmen skor anggota</p>
              </div>
              <div className="h-72">
                <ResponsiveContainer>
                  <BarChart data={trustHeat}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="s" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip
                      contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }}
                    />
                    <Bar dataKey="v" fill="var(--color-gold)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Top members + simpanan terbaru */}
        <div className="grid gap-6 lg:grid-cols-3">
          <Card className="border-border/60 shadow-soft lg:col-span-2">
            <CardContent className="p-6">
              <h3 className="font-display text-lg font-semibold">Anggota Trust Score Tertinggi</h3>
              <ul className="mt-4 divide-y divide-border/60">
                {topMembers.map((a, i) => (
                  <li key={a.anggota_ref} className="flex items-center gap-4 py-3">
                    <span className="w-4 text-sm font-semibold text-muted-foreground">{i + 1}</span>
                    <Avatar className="h-9 w-9">
                      <AvatarFallback className="bg-primary-soft text-primary">
                        {initials(a.nama ?? "?")}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0 flex-1">
                      <div className="truncate text-sm font-medium">{a.nama ?? "Anonim"}</div>
                      <div className="text-xs text-muted-foreground">{a.pekerjaan ?? "-"}</div>
                    </div>
                    <div className="w-40">
                      <div className="mb-1 flex justify-between text-xs text-muted-foreground">
                        <span>Trust</span>
                        <span className="font-semibold text-foreground">{a.skor}</span>
                      </div>
                      <Progress value={a.skor} className="h-1.5" />
                    </div>
                  </li>
                ))}
                {!topMembers.length && (
                  <li className="py-6 text-center text-sm text-muted-foreground">
                    Belum ada data anggota.
                  </li>
                )}
              </ul>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <h3 className="font-display text-lg font-semibold">Simpanan Terbaru</h3>
              <ul className="mt-4 space-y-3">
                {simpanan.slice(0, 8).map((s) => (
                  <li
                    key={s.simpanan_ref}
                    className="flex items-center justify-between rounded-lg border border-border/60 px-3 py-2"
                  >
                    <div>
                      <div className="text-sm font-medium capitalize">
                        {s.periode_pembayaran ?? "Simpanan"}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        {s.dibuat_pada
                          ? new Date(s.dibuat_pada).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                            })
                          : "-"}
                      </div>
                    </div>
                    <div
                      className={`text-sm font-semibold ${s.status === "PAID" ? "text-success" : "text-destructive"}`}
                    >
                      {rupiah(s.jumlah_simpanan ?? 0)}
                    </div>
                  </li>
                ))}
                {!simpanan.length && (
                  <li className="rounded-lg border border-dashed border-border/60 p-4 text-center text-xs text-muted-foreground">
                    Belum ada data simpanan.
                  </li>
                )}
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

function KpiCard({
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
      <CardContent className="p-5">
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
        <div className="mt-1 text-xs text-muted-foreground">{sub}</div>
      </CardContent>
    </Card>
  );
}

// ─── Helpers ──────────────────────────────────────────────────────────────────

function buildGrowth(anggota: { tanggal_terdaftar: string | null }[]) {
  const now = new Date();
  const buckets: { m: string; v: number }[] = [];
  for (let i = 5; i >= 0; i--) {
    const d = new Date(now.getFullYear(), now.getMonth() - i, 1);
    const label = d.toLocaleDateString("id-ID", { month: "short" });
    const end = new Date(d.getFullYear(), d.getMonth() + 1, 0);
    const count = anggota.filter(
      (a) => a.tanggal_terdaftar && new Date(a.tanggal_terdaftar) <= end
    ).length;
    buckets.push({ m: label, v: count });
  }
  return buckets;
}

function buildTrustHeat(scores: number[]) {
  const segs = ["0-20", "21-40", "41-60", "61-80", "81-100"];
  const counts = [0, 0, 0, 0, 0];
  for (const s of scores) {
    const idx = Math.min(4, Math.floor(s / 20));
    counts[idx]++;
  }
  return segs.map((s, i) => ({ s, v: counts[i] }));
}

