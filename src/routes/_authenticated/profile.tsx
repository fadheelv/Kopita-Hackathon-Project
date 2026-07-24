import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useEffect, useState } from "react";
import { QrCode, LogOut, Save, Award, Activity, ShieldCheck } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Line,
  LineChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/profile")({
  component: ProfilePage,
  head: () => ({ meta: [{ title: "Profil — Kopita" }] }),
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

function useProfileExtras(anggotaRef?: string) {
  return useQuery({
    enabled: !!anggotaRef,
    queryKey: ["profile-extras", anggotaRef],
    queryFn: async () => {
      const [trustRes, badgeRes, poinLogRes] = await Promise.all([
        supabase
          .from("anggota_trust_score")
          .select("*")
          .eq("anggota_ref", anggotaRef!)
          .order("dibuat_pada", { ascending: true }),
        supabase
          .from("anggota_badge")
          .select("*, gamifikasi_badge(nama_badge, icon_url)")
          .eq("anggota_ref", anggotaRef!)
          .order("diperoleh_pada", { ascending: false }),
        supabase
          .from("anggota_poin_log")
          .select("*")
          .eq("anggota_ref", anggotaRef!)
          .order("dibuat_pada", { ascending: false })
          .limit(10),
      ]);
      return {
        trustHistory: trustRes.data ?? [],
        badges: (badgeRes.data ?? []) as any[],
        poinLog: poinLogRes.data ?? [],
      };
    },
  });
}

function ProfilePage() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const { data: anggota } = useAnggota(user?.id);
  const { data: extras } = useProfileExtras(anggota?.anggota_ref);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("data-diri");

  const [nama, setNama] = useState("");
  const [pekerjaan, setPekerjaan] = useState("");
  const [jenisKelamin, setJenisKelamin] = useState("L");
  const [saved, setSaved] = useState(false);

  useEffect(() => {
    if (anggota) {
      setNama(anggota.nama ?? "");
      setPekerjaan(anggota.pekerjaan ?? "");
      setJenisKelamin(anggota.jenis_kelamin ?? "L");
    }
  }, [anggota]);

  const updateProfile = useMutation({
    mutationFn: async () => {
      if (!anggota?.anggota_ref) throw new Error("Data anggota tidak ditemukan");
      const { error } = await supabase
        .from("anggota_koperasi")
        .update({
          nama: nama.trim(),
          pekerjaan: pekerjaan.trim() || null,
          jenis_kelamin: jenisKelamin,
        })
        .eq("anggota_ref", anggota.anggota_ref);
      if (error) throw error;
    },
    onSuccess: () => {
      setSaved(true);
      queryClient.invalidateQueries({ queryKey: ["anggota-me"] });
      setTimeout(() => setSaved(false), 2500);
    },
  });

  const handleLogout = async () => {
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "login" } });
  };

  const trustSeries = (extras?.trustHistory ?? []).map((t) => ({
    periode: t.periode,
    skor: t.skor,
  }));
  const latestTrust = trustSeries.length ? trustSeries[trustSeries.length - 1].skor : 50;

  return (
    <AppShell variant="member">
      <div className="mx-auto max-w-4xl space-y-6">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <h1 className="font-display text-3xl font-semibold">Profil</h1>
            <p className="mt-1 text-sm text-muted-foreground">Kelola data diri dan lihat aktivitas Anda.</p>
          </div>
          <Button variant="outline" className="gap-1.5 text-destructive hover:text-destructive" onClick={handleLogout}>
            <LogOut className="h-4 w-4" /> Keluar
          </Button>
        </div>

        {/* Digital member card */}
        <Card className="relative overflow-hidden border-none bg-primary text-primary-foreground shadow-soft-lg">
          <div className="absolute -right-16 -top-16 h-48 w-48 rounded-full bg-gold/25 blur-3xl" />
          <CardContent className="relative flex flex-wrap items-center justify-between gap-4 p-6">
            <div>
              <p className="text-xs uppercase tracking-widest opacity-70">Kartu Anggota Digital</p>
              <h2 className="mt-2 font-display text-2xl">{anggota?.nama ?? "-"}</h2>
              <p className="text-sm opacity-80">NIK: {anggota?.nik ?? "-"}</p>
              <Badge className="mt-3 gap-1 bg-primary-foreground/15 text-primary-foreground hover:bg-primary-foreground/15">
                <ShieldCheck className="h-3 w-3" /> {anggota?.status_akun ?? "-"}
              </Badge>
            </div>
            <div className="rounded-lg bg-primary-foreground/10 p-4 backdrop-blur">
              <QrCode className="h-16 w-16" />
            </div>
          </CardContent>
        </Card>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="data-diri">Data Diri</TabsTrigger>
            <TabsTrigger value="trust">Trust Score</TabsTrigger>
            <TabsTrigger value="badge">Badge</TabsTrigger>
            <TabsTrigger value="aktivitas">Riwayat Aktivitas</TabsTrigger>
          </TabsList>
        </Tabs>

        {tab === "data-diri" && (
          <Card className="border-border/60 shadow-soft">
            <CardContent className="space-y-4 p-6">
              <div className="grid gap-4 sm:grid-cols-2">
                <div className="space-y-1.5">
                  <Label>Nama Lengkap</Label>
                  <Input value={nama} onChange={(e) => setNama(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Pekerjaan</Label>
                  <Input value={pekerjaan} onChange={(e) => setPekerjaan(e.target.value)} />
                </div>
                <div className="space-y-1.5">
                  <Label>Jenis Kelamin</Label>
                  <Select value={jenisKelamin} onValueChange={setJenisKelamin}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="L">Laki-laki</SelectItem>
                      <SelectItem value="P">Perempuan</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div className="space-y-1.5">
                  <Label>NIK</Label>
                  <Input value={anggota?.nik ?? "-"} disabled />
                </div>
              </div>
              {updateProfile.isError && (
                <p className="text-xs text-destructive">
                  {(updateProfile.error as Error)?.message ?? "Gagal menyimpan perubahan"}
                </p>
              )}
              {saved && <p className="text-xs text-primary">Perubahan berhasil disimpan.</p>}
              <Button
                className="gap-1.5"
                disabled={updateProfile.isPending}
                onClick={() => updateProfile.mutate()}
              >
                <Save className="h-4 w-4" /> Simpan Perubahan
              </Button>
            </CardContent>
          </Card>
        )}

        {tab === "trust" && (
          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <div className="mb-4 flex items-center justify-between">
                <h3 className="font-display text-lg font-semibold">Riwayat Trust Score</h3>
                <Badge className="bg-primary-soft text-primary hover:bg-primary-soft">
                  {latestTrust}/100
                </Badge>
              </div>
              <div className="h-64">
                <ResponsiveContainer>
                  <LineChart data={trustSeries}>
                    <CartesianGrid strokeDasharray="3 3" stroke="var(--color-border)" />
                    <XAxis dataKey="periode" stroke="var(--color-muted-foreground)" fontSize={12} />
                    <YAxis domain={[0, 100]} stroke="var(--color-muted-foreground)" fontSize={12} />
                    <Tooltip contentStyle={{ borderRadius: 12, border: "1px solid var(--color-border)" }} />
                    <Line type="monotone" dataKey="skor" stroke="var(--color-primary)" strokeWidth={2.5} dot={{ r: 3 }} />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              {trustSeries.length === 0 && (
                <p className="text-center text-sm text-muted-foreground">Belum ada riwayat trust score.</p>
              )}
            </CardContent>
          </Card>
        )}

        {tab === "badge" && (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
            {(extras?.badges ?? []).length === 0 && (
              <p className="text-sm text-muted-foreground sm:col-span-4">Belum ada badge yang diperoleh.</p>
            )}
            {(extras?.badges ?? []).map((b) => (
              <Card key={b.anggota_badge_id} className="border-border/60 text-center shadow-soft">
                <CardContent className="flex flex-col items-center gap-2 p-5">
                  <div className="flex h-16 w-16 items-center justify-center rounded-full bg-gold/20 text-gold">
                    <Award className="h-8 w-8" />
                  </div>
                  <div className="text-sm font-semibold">{b.gamifikasi_badge?.nama_badge ?? "Badge"}</div>
                  <div className="text-xs text-muted-foreground">
                    {b.diperoleh_pada ? new Date(b.diperoleh_pada).toLocaleDateString("id-ID") : "-"}
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {tab === "aktivitas" && (
          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-6">
              <div className="mb-2 flex items-center gap-2">
                <Activity className="h-4 w-4 text-muted-foreground" />
                <h3 className="font-display text-lg font-semibold">Riwayat Poin</h3>
              </div>
              <div className="space-y-2">
                {(extras?.poinLog ?? []).length === 0 && (
                  <p className="text-sm text-muted-foreground">Belum ada aktivitas.</p>
                )}
                {(extras?.poinLog ?? []).map((p) => (
                  <div
                    key={p.poin_log_id}
                    className="flex items-center justify-between rounded-lg border border-border/60 p-3 text-sm"
                  >
                    <div>
                      <div className="font-medium">{p.keterangan ?? p.sumber}</div>
                      <div className="text-xs text-muted-foreground">
                        {p.dibuat_pada ? new Date(p.dibuat_pada).toLocaleDateString("id-ID") : "-"}
                      </div>
                    </div>
                    <Badge variant={p.jumlah_poin >= 0 ? "default" : "secondary"}>
                      {p.jumlah_poin >= 0 ? "+" : ""}
                      {p.jumlah_poin}
                    </Badge>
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