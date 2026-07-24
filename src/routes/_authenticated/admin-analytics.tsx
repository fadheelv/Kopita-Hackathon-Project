import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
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
import { Activity, CalendarCheck, ShieldCheck, TrendingUp, Users, Vote } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { requireAdmin, useAdminContext } from "@/lib/admin-guard";
import { rupiah, compactNumber } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin-analytics")({
  beforeLoad: requireAdmin,
  component: AdminAnalyticsPage,
  head: () => ({ meta: [{ title: "Analytics — Panel Pengurus Kopita" }] }),
});

function useAnalytics(koperasiRef: string | null) {
  return useQuery({
    enabled: !!koperasiRef,
    queryKey: ["admin-analytics", koperasiRef],
    queryFn: async () => {
      const [anggotaRes, votingRes, eventRes, trustRes, ratRes] = await Promise.all([
        supabase.from("anggota_koperasi").select("*").eq("koperasi_ref", koperasiRef!),
        supabase.from("voting_polling").select("voting_id, status, judul").eq("koperasi_ref", koperasiRef!),
        supabase.from("event_koperasi").select("event_id, judul, status").eq("koperasi_ref", koperasiRef!),
        supabase.from("anggota_trust_score").select("anggota_ref, skor, dibuat_pada"),
        supabase
          .from("rat_koperasi")
          .select("tahun_buku, laporan_hasil_usaha")
          .eq("koperasi_ref", koperasiRef!)
          .order("tahun_buku", { ascending: true }),
      ]);

      const anggota = anggotaRes.data ?? [];
      const votings = votingRes.data ?? [];
      const events = eventRes.data ?? [];
      const rat = ratRes.data ?? [];

      const votingIds = votings.map((v) => v.voting_id);
      const eventIds = events.map((e) => e.event_id);

      const [jawabanRes, pesertaRes] = await Promise.all([
        votingIds.length
          ? supabase.from("voting_jawaban").select("anggota_ref, voting_id").in("voting_id", votingIds)
          : Promise.resolve({ data: [] as { anggota_ref: string; voting_id: string }[] }),
        eventIds.length
          ? supabase.from("event_peserta").select("anggota_ref, event_id").in("event_id", eventIds)
          : Promise.resolve({ data: [] as { anggota_ref: string; event_id: string }[] }),
      ]);

      return {
        anggota,
        votings,
        events,
        trustScores: trustRes.data ?? [],
        rat,
        jawaban: jawabanRes.data ?? [],
        peserta: pesertaRes.data ?? [],
      };
    },
  });
}

function AdminAnalyticsPage() {
  const { data: ctx } = useAdminContext();
  const koperasiRef = ctx?.koperasiRef ?? null;
  const { data, isLoading } = useAnalytics(koperasiRef);

  const anggota = data?.anggota ?? [];
  const totalMembers = anggota.length;
  const activeMembers = anggota.filter((a) => a.status_keanggotaan === "Approved").length;
  const activeRate = totalMembers ? Math.round((activeMembers / totalMembers) * 100) : 0;

  const anggotaRefs = new Set(anggota.map((a) => a.anggota_ref));
  const relevantTrust = (data?.trustScores ?? []).filter((t) => anggotaRefs.has(t.anggota_ref));
  const latestTrust = new Map<string, number>();
  for (const t of relevantTrust) {
    if (!latestTrust.has(t.anggota_ref)) latestTrust.set(t.anggota_ref, t.skor);
  }
  const avgTrust = latestTrust.size
    ? Math.round(Array.from(latestTrust.values()).reduce((a, b) => a + b, 0) / latestTrust.size)
    : 0;

  const votingParticipants = new Set((data?.jawaban ?? []).map((j) => j.anggota_ref)).size;
  const votingParticipation = totalMembers
    ? Math.round((votingParticipants / totalMembers) * 100)
    : 0;

  const eventParticipants = new Set((data?.peserta ?? []).map((p) => p.anggota_ref)).size;
  const eventParticipation = totalMembers
    ? Math.round((eventParticipants / totalMembers) * 100)
    : 0;

  const engagementIndex = Math.round((votingParticipation + eventParticipation + activeRate) / 3);

  const growth = buildGrowth(anggota);
  const trustHeat = buildTrustHeat(Array.from(latestTrust.values()));
  const shuTrend = (data?.rat ?? []).map((r) => {
    const raw = r.laporan_hasil_usaha as { shu?: number } | null;
    return { tahun: String(r.tahun_buku ?? "-"), shu: raw?.shu ?? 0 };
  });
  const heatmap = buildHeatmap(data?.jawaban ?? [], data?.peserta ?? []);

  return (
    <AppShell variant="admin">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <p className="text-sm text-muted-foreground">Panel Pengurus</p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">Analytics</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Metrik keterlibatan dan pertumbuhan koperasi.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
          <KpiCard icon={Users} label="Active Member Rate" value={`${activeRate}%`} />
          <KpiCard icon={ShieldCheck} label="Trust Score" value={`${avgTrust}/100`} />
          <KpiCard icon={Vote} label="Voting Participation" value={`${votingParticipation}%`} />
          <KpiCard icon={CalendarCheck} label="Event Participation" value={`${eventParticipation}%`} />
          <KpiCard icon={TrendingUp} label="Engagement Index" value={`${engagementIndex}%`} />
        </div>

        <div className="grid gap-6 lg:grid-cols-2">
          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <h3 className="font-display text-lg font-semibold">Member Growth</h3>
              <p className="mb-4 text-xs text-muted-foreground">Kumulatif anggota terdaftar, 6 bulan terakhir</p>
              <div className="h-72">
                <ResponsiveContainer>
                  <LineChart data={growth}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="m" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }} />
                    <Line type="monotone" dataKey="v" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <h3 className="font-display text-lg font-semibold">Sebaran Trust Score</h3>
              <p className="mb-4 text-xs text-muted-foreground">Segmen skor seluruh anggota</p>
              <div className="h-72">
                <ResponsiveContainer>
                  <BarChart data={trustHeat}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="s" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }} />
                    <Bar dataKey="v" fill="var(--color-gold)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <h3 className="font-display text-lg font-semibold">SHU Distribution</h3>
              <p className="mb-4 text-xs text-muted-foreground">Per tahun buku (dari RAT)</p>
              <div className="h-72">
                <ResponsiveContainer>
                  <BarChart data={shuTrend}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="tahun" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis
                      stroke="var(--color-muted-foreground)"
                      fontSize={12}
                      tickFormatter={(v) => `${(v / 1_000_000).toFixed(0)}jt`}
                    />
                    <Tooltip formatter={(v: number) => rupiah(v)} contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }} />
                    <Bar dataKey="shu" fill="var(--color-primary)" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </div>
              {!shuTrend.length && (
                <p className="mt-4 text-center text-xs text-muted-foreground">Belum ada data RAT.</p>
              )}
            </CardContent>
          </Card>

          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <h3 className="font-display text-lg font-semibold">Activity Heatmap</h3>
              <p className="mb-4 text-xs text-muted-foreground">
                Gabungan aktivitas voting + event per anggota (top 10)
              </p>
              <ul className="space-y-2">
                {heatmap.map((h) => (
                  <li key={h.anggotaRef} className="flex items-center gap-3">
                    <div className="w-28 truncate text-xs text-muted-foreground">{h.anggotaRef.slice(0, 8)}</div>
                    <div className="h-2 flex-1 overflow-hidden rounded-full bg-muted">
                      <div
                        className="h-full rounded-full bg-primary"
                        style={{ width: `${Math.min(100, h.score * 10)}%` }}
                      />
                    </div>
                    <div className="w-6 text-right text-xs font-semibold">{h.score}</div>
                  </li>
                ))}
                {!heatmap.length && (
                  <li className="py-6 text-center text-xs text-muted-foreground">Belum ada aktivitas.</li>
                )}
              </ul>
            </CardContent>
          </Card>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <StatMini icon={Users} label="Total Anggota" value={compactNumber(totalMembers)} />
          <StatMini icon={Vote} label="Total Voting" value={String((data?.votings ?? []).length)} />
          <StatMini icon={Activity} label="Total Event" value={String((data?.events ?? []).length)} />
        </div>

        {isLoading && <p className="text-sm text-muted-foreground">Memuat data…</p>}
      </div>
    </AppShell>
  );
}

function KpiCard({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <Card className="border-border/60 shadow-soft">
      <CardContent className="p-5">
        <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="h-4 w-4" />
        </div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}

function StatMini({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <Card className="border-border/60 shadow-soft">
      <CardContent className="flex items-center gap-4 p-5">
        <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
          <Icon className="h-5 w-5" />
        </div>
        <div>
          <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
          <div className="font-display text-xl font-semibold">{value}</div>
        </div>
      </CardContent>
    </Card>
  );
}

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

function buildHeatmap(
  jawaban: { anggota_ref: string }[],
  peserta: { anggota_ref: string }[]
) {
  const counts = new Map<string, number>();
  for (const j of jawaban) counts.set(j.anggota_ref, (counts.get(j.anggota_ref) ?? 0) + 1);
  for (const p of peserta) counts.set(p.anggota_ref, (counts.get(p.anggota_ref) ?? 0) + 1);
  return Array.from(counts.entries())
    .map(([anggotaRef, score]) => ({ anggotaRef, score }))
    .sort((a, b) => b.score - a.score)
    .slice(0, 10);
}