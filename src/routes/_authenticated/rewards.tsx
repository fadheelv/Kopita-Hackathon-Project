import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Trophy, Award, Gift, History, Star, Lock } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/rewards")({
  component: RewardsPage,
  head: () => ({ meta: [{ title: "Reward — Kopita" }] }),
});

function useAnggota(userId?: string) {
  return useQuery({
    enabled: !!userId,
    queryKey: ["anggota-me", userId],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anggota_koperasi")
        .select("*")
        .eq("user_id", userId!)
        .maybeSingle();
      if (error) throw error;
      return data;
    },
  });
}

function useRewardsData(koperasiRef?: string, anggotaRef?: string) {
  return useQuery({
    enabled: !!anggotaRef,
    queryKey: ["rewards-data", koperasiRef, anggotaRef],
    queryFn: async () => {
      const [
        missionRes,
        progressRes,
        badgeRes,
        anggotaBadgeRes,
        katalogRes,
        penukaranRes,
        poinLogRes,
      ] = await Promise.all([
        supabase.from("gamifikasi_mission").select("*").eq("status", "ACTIVE"),
        supabase.from("anggota_mission_progress").select("*").eq("anggota_ref", anggotaRef!),
        supabase.from("gamifikasi_badge").select("*").order("urutan_level", { ascending: true }),
        supabase.from("anggota_badge").select("*").eq("anggota_ref", anggotaRef!),
        supabase
          .from("reward_katalog")
          .select("*")
          .eq("status", "ACTIVE")
          .or(`koperasi_ref.eq.${koperasiRef ?? ""},koperasi_ref.is.null`),
        supabase
          .from("reward_penukaran")
          .select("*, reward_katalog(nama_reward)")
          .eq("anggota_ref", anggotaRef!)
          .order("dibuat_pada", { ascending: false }),
        supabase.from("anggota_poin_log").select("jumlah_poin").eq("anggota_ref", anggotaRef!),
      ]);

      const totalPoin = (poinLogRes.data ?? []).reduce((sum, r) => sum + (r.jumlah_poin ?? 0), 0);

      return {
        missions: missionRes.data ?? [],
        progress: progressRes.data ?? [],
        badges: badgeRes.data ?? [],
        myBadgeIds: new Set((anggotaBadgeRes.data ?? []).map((b) => b.badge_id)),
        katalog: katalogRes.data ?? [],
        penukaran: (penukaranRes.data ?? []) as any[],
        totalPoin,
      };
    },
  });
}

function RewardsPage() {
  const { user } = useAuth();
  const { data: anggota } = useAnggota(user?.id);
  const { data, isLoading } = useRewardsData(anggota?.koperasi_ref, anggota?.anggota_ref);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("misi");
  const [error, setError] = useState<string | null>(null);

  const progressMap = new Map((data?.progress ?? []).map((p) => [p.mission_id, p]));
  const points = data?.totalPoin ?? 0;

  const redeem = useMutation({
    mutationFn: async (reward: { reward_id: string; poin_dibutuhkan: number; stok: number | null }) => {
      if (!anggota?.anggota_ref) throw new Error("Data anggota tidak ditemukan");
      if (points < reward.poin_dibutuhkan) throw new Error("Poin Anda tidak cukup");
      if (reward.stok !== null && reward.stok <= 0) throw new Error("Stok reward habis");

      const { error: insertErr } = await supabase.from("reward_penukaran").insert({
        reward_id: reward.reward_id,
        anggota_ref: anggota.anggota_ref,
        poin_digunakan: reward.poin_dibutuhkan,
        status: "PENDING",
      });
      if (insertErr) throw insertErr;

      const { error: logErr } = await supabase.from("anggota_poin_log").insert({
        anggota_ref: anggota.anggota_ref,
        jumlah_poin: -reward.poin_dibutuhkan,
        sumber: "PENUKARAN_REWARD",
        referensi_id: reward.reward_id,
        keterangan: "Penukaran reward",
      });
      if (logErr) throw logErr;

      if (reward.stok !== null) {
        await supabase
          .from("reward_katalog")
          .update({ stok: reward.stok - 1 })
          .eq("reward_id", reward.reward_id);
      }
    },
    onSuccess: () => {
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["rewards-data"] });
    },
    onError: (err: any) => setError(err?.message ?? "Gagal menukar reward"),
  });

  return (
    <AppShell variant="member">
      <div className="mx-auto max-w-5xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold">Reward</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Selesaikan misi, kumpulkan badge, dan tukarkan poin Anda.
            </p>
          </div>
          <Card className="border-none bg-primary text-primary-foreground shadow-soft">
            <CardContent className="flex items-center gap-3 px-5 py-3">
              <Trophy className="h-5 w-5 text-gold" />
              <div>
                <div className="text-xs opacity-80">Poin Anda</div>
                <div className="font-display text-xl font-semibold">
                  {points.toLocaleString("id-ID")}
                </div>
              </div>
            </CardContent>
          </Card>
        </div>

        {error && (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>
        )}

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList className="grid w-full grid-cols-2 gap-1 sm:grid-cols-4">
            <TabsTrigger value="misi">Misi</TabsTrigger>
            <TabsTrigger value="badge">Badge</TabsTrigger>
            <TabsTrigger value="katalog">Katalog</TabsTrigger>
            <TabsTrigger value="riwayat">Riwayat</TabsTrigger>
          </TabsList>
        </Tabs>

        {isLoading && <p className="text-sm text-muted-foreground">Memuat data…</p>}

        {tab === "misi" && (
          <div className="grid gap-4 sm:grid-cols-2">
            {(data?.missions ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground sm:col-span-2">Belum ada misi aktif.</p>
            )}
            {(data?.missions ?? []).map((m) => {
              const prog = progressMap.get(m.mission_id);
              const value = prog?.progress_value ?? 0;
              const pct = Math.min(100, Math.round((value / m.target_value) * 100));
              const done = prog?.status === "COMPLETED" || pct >= 100;
              return (
                <Card key={m.mission_id} className="border-border/60 shadow-soft">
                  <CardContent className="p-5">
                    <div className="flex items-start justify-between gap-2">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-primary-soft text-primary">
                        <Star className="h-5 w-5" />
                      </div>
                      <Badge className={done ? "bg-primary-soft text-primary hover:bg-primary-soft" : ""} variant={done ? "default" : "secondary"}>
                        {done ? "Selesai" : "Berjalan"}
                      </Badge>
                    </div>
                    <h3 className="mt-3 text-sm font-semibold">{m.nama_mission}</h3>
                    {m.deskripsi && (
                      <p className="mt-1 text-xs text-muted-foreground">{m.deskripsi}</p>
                    )}
                    <div className="mt-3">
                      <div className="flex justify-between text-xs text-muted-foreground">
                        <span>{value} / {m.target_value}</span>
                        <span>+{m.poin_reward} poin</span>
                      </div>
                      <Progress value={pct} className="mt-1.5 h-1.5" />
                    </div>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {tab === "badge" && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(data?.badges ?? []).map((b) => {
              const owned = data?.myBadgeIds.has(b.badge_id);
              return (
                <Card
                  key={b.badge_id}
                  className={`border-border/60 text-center shadow-soft ${!owned ? "opacity-50" : ""}`}
                >
                  <CardContent className="flex flex-col items-center gap-2 p-5">
                    <div
                      className={`flex h-16 w-16 items-center justify-center rounded-full ${
                        owned ? "bg-gold/20 text-gold" : "bg-muted text-muted-foreground"
                      }`}
                    >
                      {owned ? <Award className="h-8 w-8" /> : <Lock className="h-6 w-6" />}
                    </div>
                    <div className="text-sm font-semibold">{b.nama_badge}</div>
                    {b.deskripsi && (
                      <p className="text-xs text-muted-foreground line-clamp-2">{b.deskripsi}</p>
                    )}
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {tab === "katalog" && (
          <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {(data?.katalog ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground sm:col-span-3">Belum ada reward tersedia.</p>
            )}
            {(data?.katalog ?? []).map((r) => {
              const canRedeem = points >= r.poin_dibutuhkan && (r.stok === null || r.stok > 0);
              return (
                <Card key={r.reward_id} className="overflow-hidden border-border/60 shadow-soft">
                  {r.foto_reward && (
                    <img src={r.foto_reward} alt={r.nama_reward} className="h-32 w-full object-cover" />
                  )}
                  <CardContent className="p-5">
                    <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                      <Gift className="h-4 w-4" />
                    </div>
                    <h3 className="mt-3 text-sm font-semibold">{r.nama_reward}</h3>
                    {r.deskripsi && (
                      <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{r.deskripsi}</p>
                    )}
                    <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                      <span>{r.poin_dibutuhkan.toLocaleString("id-ID")} poin</span>
                      {r.stok !== null && <span>Stok: {r.stok}</span>}
                    </div>
                    <Button
                      className="mt-3 w-full"
                      size="sm"
                      disabled={!canRedeem || redeem.isPending}
                      onClick={() =>
                        redeem.mutate({
                          reward_id: r.reward_id,
                          poin_dibutuhkan: r.poin_dibutuhkan,
                          stok: r.stok,
                        })
                      }
                    >
                      {canRedeem ? "Tukar Sekarang" : "Poin Tidak Cukup"}
                    </Button>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        )}

        {tab === "riwayat" && (
          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <div className="mb-2 flex items-center gap-2">
                <History className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-display text-lg font-semibold">Riwayat Penukaran</h3>
              </div>
              <div className="space-y-2">
                {(data?.penukaran ?? []).length === 0 && (
                  <p className="text-sm text-muted-foreground">Belum ada riwayat penukaran.</p>
                )}
                {(data?.penukaran ?? []).map((p) => (
                  <div
                    key={p.penukaran_id}
                    className="flex items-center justify-between rounded-lg border border-border/60 p-3 text-sm"
                  >
                    <div>
                      <div className="font-medium">{p.reward_katalog?.nama_reward ?? "Reward"}</div>
                      <div className="text-xs text-muted-foreground">
                        {p.dibuat_pada ? new Date(p.dibuat_pada).toLocaleDateString("id-ID") : "-"}
                      </div>
                    </div>
                    <div className="text-right">
                      <div className="text-xs text-muted-foreground">
                        -{p.poin_digunakan.toLocaleString("id-ID")} poin
                      </div>
                      <Badge variant="secondary">{p.status}</Badge>
                    </div>
                  </div>
                ))}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    </AppShell>
  );
}