import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import {
  Building2,
  FileText,
  MapPin,
  Vote as VoteIcon,
  Wallet,
  CheckCircle2,
  Clock,
  ShieldCheck,
} from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";
import { rupiah } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/cooperative")({
  component: CooperativePage,
  head: () => ({ meta: [{ title: "Koperasi Saya — Kopita" }] }),
});

// ─── Data hooks ─────────────────────────────────────────────────────────────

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

function useCooperativeData(koperasiRef?: string, anggotaRef?: string) {
  return useQuery({
    enabled: !!koperasiRef && !!anggotaRef,
    queryKey: ["cooperative-data", koperasiRef, anggotaRef],
    queryFn: async () => {
      const [profilRes, wilayahRes, simpananRes, ratRes, votingRes, dokumenRes, myVotesRes] =
        await Promise.all([
          supabase
            .from("profil_koperasi")
            .select("*")
            .eq("koperasi_ref", koperasiRef!)
            .maybeSingle(),
          supabase
            .from("referensi_koperasi_wilayah")
            .select("*, referensi_wilayah(provinsi, kab_kota, kecamatan, desa_kelurahan)")
            .eq("koperasi_ref", koperasiRef!)
            .maybeSingle(),
          supabase
            .from("simpanan_anggota")
            .select("*")
            .eq("anggota_ref", anggotaRef!)
            .order("dibuat_pada", { ascending: false }),
          supabase
            .from("rat_koperasi")
            .select("*")
            .eq("koperasi_ref", koperasiRef!)
            .order("tahun_buku", { ascending: false }),
          supabase
            .from("voting_polling")
            .select("*, voting_opsi(*, voting_jawaban(count))")
            .eq("koperasi_ref", koperasiRef!)
            .order("tanggal_mulai", { ascending: false }),
          supabase
            .from("dokumen_koperasi")
            .select("*, referensi_dokumen_koperasi(nama_dokumen)")
            .eq("koperasi_ref", koperasiRef!),
          supabase
            .from("voting_jawaban")
            .select("voting_id, opsi_id")
            .eq("anggota_ref", anggotaRef!),
        ]);

      return {
        profil: profilRes.data,
        wilayah: wilayahRes.data as
          | (Record<string, unknown> & {
              referensi_wilayah: {
                provinsi: string | null;
                kab_kota: string | null;
                kecamatan: string | null;
                desa_kelurahan: string | null;
              } | null;
            })
          | null,
        simpanan: simpananRes.data ?? [],
        rat: ratRes.data ?? [],
        voting: (votingRes.data ?? []) as any[],
        dokumen: (dokumenRes.data ?? []) as any[],
        myVotes: myVotesRes.data ?? [],
      };
    },
  });
}

// ─── Page ───────────────────────────────────────────────────────────────────

function CooperativePage() {
  const { user } = useAuth();
  const { data: anggota } = useAnggota(user?.id);
  const { data, isLoading } = useCooperativeData(anggota?.koperasi_ref, anggota?.anggota_ref);
  const queryClient = useQueryClient();
  const [voteError, setVoteError] = useState<string | null>(null);

  const castVote = useMutation({
    mutationFn: async ({ votingId, opsiId }: { votingId: string; opsiId: string }) => {
      if (!anggota?.anggota_ref) throw new Error("Data anggota tidak ditemukan");
      const { error } = await supabase
        .from("voting_jawaban")
        .insert({ voting_id: votingId, opsi_id: opsiId, anggota_ref: anggota.anggota_ref });
      if (error) throw error;
    },
    onSuccess: () => {
      setVoteError(null);
      queryClient.invalidateQueries({ queryKey: ["cooperative-data"] });
    },
    onError: (err: any) => setVoteError(err?.message ?? "Gagal mengirim suara"),
  });

  const myVoteMap = new Map((data?.myVotes ?? []).map((v) => [v.voting_id, v.opsi_id]));
  const wilayahRef = data?.wilayah?.referensi_wilayah;
  const alamatWilayah = wilayahRef
    ? [wilayahRef.desa_kelurahan, wilayahRef.kecamatan, wilayahRef.kab_kota, wilayahRef.provinsi]
        .filter(Boolean)
        .join(", ")
    : "-";

  const totalSimpanan = (data?.simpanan ?? [])
    .filter((s) => s.status === "PAID")
    .reduce((sum, s) => sum + (s.jumlah_simpanan ?? 0), 0);

  return (
    <AppShell variant="member">
      <div className="mx-auto max-w-6xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Koperasi Saya</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Profil, transparansi, dan partisipasi Anda di {data?.profil?.nama_koperasi ?? "koperasi"}.
          </p>
        </div>

        <Tabs defaultValue="profil" className="w-full">
          <TabsList className="grid w-full grid-cols-2 gap-1 sm:grid-cols-4">
            <TabsTrigger value="profil">Profil</TabsTrigger>
            <TabsTrigger value="simpanan">Simpanan</TabsTrigger>
            <TabsTrigger value="rat">e-RAT & Voting</TabsTrigger>
            <TabsTrigger value="dokumen">Dokumen</TabsTrigger>
          </TabsList>

          {/* Profil Koperasi */}
          <TabsContent value="profil" className="mt-6 space-y-4">
            <Card className="border-border/60 shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-soft text-primary">
                    <Building2 className="h-6 w-6" />
                  </div>
                  <div className="flex-1">
                    <h2 className="font-display text-xl font-semibold">
                      {data?.profil?.nama_koperasi ?? "-"}
                    </h2>
                    <div className="mt-1 flex flex-wrap gap-2">
                      <Badge variant="secondary">{data?.profil?.bentuk_koperasi ?? "-"}</Badge>
                      <Badge variant="secondary">{data?.profil?.kategori_usaha ?? "-"}</Badge>
                      <Badge className="bg-primary-soft text-primary hover:bg-primary-soft">
                        {data?.profil?.status_registrasi ?? "-"}
                      </Badge>
                    </div>
                  </div>
                </div>

                <div className="mt-6 grid gap-4 sm:grid-cols-2">
                  <InfoRow icon={MapPin} label="Alamat" value={data?.profil?.alamat_lengkap ?? "-"} />
                  <InfoRow icon={MapPin} label="Wilayah Administratif" value={alamatWilayah} />
                  <InfoRow icon={FileText} label="NIK Koperasi" value={data?.profil?.nik_koperasi ?? "-"} />
                  <InfoRow
                    icon={Wallet}
                    label="Modal Awal"
                    value={data?.profil?.modal_awal ? rupiah(Number(data.profil.modal_awal)) : "-"}
                  />
                </div>

                {data?.profil?.tentang_koperasi && (
                  <div className="mt-6 rounded-lg bg-muted/50 p-4 text-sm text-muted-foreground">
                    {data.profil.tentang_koperasi}
                  </div>
                )}
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-soft">
              <CardContent className="p-6">
                <h3 className="font-display text-lg font-semibold">Status Keanggotaan Anda</h3>
                <div className="mt-4 grid gap-4 sm:grid-cols-3">
                  <InfoRow icon={ShieldCheck} label="Status Akun" value={anggota?.status_akun ?? "-"} />
                  <InfoRow
                    icon={CheckCircle2}
                    label="Status Keanggotaan"
                    value={anggota?.status_keanggotaan ?? "-"}
                  />
                  <InfoRow
                    icon={Clock}
                    label="Terdaftar Sejak"
                    value={
                      anggota?.tanggal_terdaftar
                        ? new Date(anggota.tanggal_terdaftar).toLocaleDateString("id-ID", {
                            day: "2-digit",
                            month: "long",
                            year: "numeric",
                          })
                        : "-"
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Simpanan */}
          <TabsContent value="simpanan" className="mt-6 space-y-4">
            <Card className="border-border/60 shadow-soft">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-semibold">Riwayat Simpanan</h3>
                  <Badge className="bg-primary-soft text-primary hover:bg-primary-soft">
                    {rupiah(totalSimpanan)}
                  </Badge>
                </div>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="border-b border-border/60 text-left text-xs uppercase text-muted-foreground">
                        <th className="pb-2 pr-4">Periode</th>
                        <th className="pb-2 pr-4">Jumlah</th>
                        <th className="pb-2 pr-4">Status</th>
                        <th className="pb-2">Dibayar</th>
                      </tr>
                    </thead>
                    <tbody>
                      {(data?.simpanan ?? []).length === 0 && (
                        <tr>
                          <td colSpan={4} className="py-6 text-center text-muted-foreground">
                            Belum ada riwayat simpanan.
                          </td>
                        </tr>
                      )}
                      {(data?.simpanan ?? []).map((s) => (
                        <tr key={s.simpanan_ref} className="border-b border-border/40">
                          <td className="py-3 pr-4">{s.periode_pembayaran ?? "-"}</td>
                          <td className="py-3 pr-4 font-medium">{rupiah(s.jumlah_simpanan ?? 0)}</td>
                          <td className="py-3 pr-4">
                            <Badge variant={s.status === "PAID" ? "default" : "secondary"}>
                              {s.status ?? "-"}
                            </Badge>
                          </td>
                          <td className="py-3 text-muted-foreground">
                            {s.dibayar_pada
                              ? new Date(s.dibayar_pada).toLocaleDateString("id-ID")
                              : "-"}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* e-RAT & Voting */}
          <TabsContent value="rat" className="mt-6 space-y-4">
            <Card className="border-border/60 shadow-soft">
              <CardContent className="p-6">
                <h3 className="font-display text-lg font-semibold">Rapat Anggota Tahunan (RAT)</h3>
                <div className="mt-4 space-y-3">
                  {(data?.rat ?? []).length === 0 && (
                    <p className="text-sm text-muted-foreground">Belum ada data RAT.</p>
                  )}
                  {(data?.rat ?? []).map((r) => (
                    <div
                      key={r.rat_sample_id}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 p-4"
                    >
                      <div>
                        <div className="font-medium">Tahun Buku {r.tahun_buku ?? "-"}</div>
                        <div className="text-xs text-muted-foreground">
                          {r.tanggal_rat
                            ? new Date(r.tanggal_rat).toLocaleDateString("id-ID", {
                                day: "2-digit",
                                month: "long",
                                year: "numeric",
                              })
                            : "Jadwal belum ditentukan"}
                          {" · "}
                          {r.jumlah_peserta_rat ?? 0} peserta
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <Badge variant="secondary">{r.tahap_rat ?? "-"}</Badge>
                        <Badge className="bg-primary-soft text-primary hover:bg-primary-soft">
                          {r.status_rat ?? "-"}
                        </Badge>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>

            <Card className="border-border/60 shadow-soft">
              <CardContent className="p-6">
                <h3 className="font-display text-lg font-semibold">Voting & Polling</h3>
                {voteError && (
                  <p className="mt-2 rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">
                    {voteError}
                  </p>
                )}
                <div className="mt-4 space-y-4">
                  {(data?.voting ?? []).length === 0 && (
                    <p className="text-sm text-muted-foreground">Belum ada voting.</p>
                  )}
                  {(data?.voting ?? []).map((v) => {
                    const myOpsi = myVoteMap.get(v.voting_id);
                    const opsiList = (v.voting_opsi ?? []) as any[];
                    const totalSuara = opsiList.reduce(
                      (sum, o) => sum + (o.voting_jawaban?.[0]?.count ?? 0),
                      0
                    );
                    return (
                      <div key={v.voting_id} className="rounded-lg border border-border/60 p-4">
                        <div className="flex flex-wrap items-center justify-between gap-2">
                          <div>
                            <div className="flex items-center gap-2 font-medium">
                              <VoteIcon className="h-4 w-4 text-primary" /> {v.judul}
                            </div>
                            {v.deskripsi && (
                              <p className="mt-1 text-xs text-muted-foreground">{v.deskripsi}</p>
                            )}
                          </div>
                          <Badge variant={v.status === "ACTIVE" ? "default" : "secondary"}>
                            {v.status}
                          </Badge>
                        </div>
                        <div className="mt-3 space-y-2">
                          {opsiList
                            .sort((a, b) => (a.urutan ?? 0) - (b.urutan ?? 0))
                            .map((o) => {
                              const count = o.voting_jawaban?.[0]?.count ?? 0;
                              const pct = totalSuara ? Math.round((count / totalSuara) * 100) : 0;
                              const isMine = myOpsi === o.opsi_id;
                              return (
                                <button
                                  key={o.opsi_id}
                                  disabled={!!myOpsi || v.status !== "ACTIVE" || castVote.isPending}
                                  onClick={() => castVote.mutate({ votingId: v.voting_id, opsiId: o.opsi_id })}
                                  className={`relative w-full overflow-hidden rounded-lg border p-3 text-left text-sm transition disabled:cursor-not-allowed ${
                                    isMine
                                      ? "border-primary bg-primary-soft"
                                      : "border-border/60 hover:bg-muted"
                                  }`}
                                >
                                  <div
                                    className="absolute inset-y-0 left-0 bg-primary/10"
                                    style={{ width: `${pct}%` }}
                                  />
                                  <div className="relative flex items-center justify-between">
                                    <span className="flex items-center gap-2">
                                      {isMine && <CheckCircle2 className="h-4 w-4 text-primary" />}
                                      {o.opsi_text}
                                    </span>
                                    <span className="text-xs text-muted-foreground">
                                      {count} suara · {pct}%
                                    </span>
                                  </div>
                                </button>
                              );
                            })}
                        </div>
                        {myOpsi && (
                          <p className="mt-2 text-xs text-muted-foreground">
                            Anda sudah memberikan suara pada voting ini.
                          </p>
                        )}
                      </div>
                    );
                  })}
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Dokumen */}
          <TabsContent value="dokumen" className="mt-6">
            <Card className="border-border/60 shadow-soft">
              <CardContent className="p-6">
                <h3 className="font-display text-lg font-semibold">Dokumen Koperasi</h3>
                <div className="mt-4 space-y-3">
                  {(data?.dokumen ?? []).length === 0 && (
                    <p className="text-sm text-muted-foreground">Belum ada dokumen.</p>
                  )}
                  {(data?.dokumen ?? []).map((d) => (
                    <div
                      key={d.dokumen_ref}
                      className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border/60 p-4"
                    >
                      <div className="flex items-center gap-3">
                        <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                          <FileText className="h-4 w-4" />
                        </div>
                        <div>
                          <div className="text-sm font-medium">
                            {d.referensi_dokumen_koperasi?.nama_dokumen ?? "Dokumen"}
                          </div>
                          <div className="text-xs text-muted-foreground">Nomor: {d.nomor ?? "-"}</div>
                        </div>
                      </div>
                      <div className="text-right text-xs text-muted-foreground">
                        <div>
                          Berlaku:{" "}
                          {d.tanggal_berlaku
                            ? new Date(d.tanggal_berlaku).toLocaleDateString("id-ID")
                            : "-"}
                        </div>
                        <div>
                          Kadaluarsa:{" "}
                          {d.tanggal_kadaluarsa
                            ? new Date(d.tanggal_kadaluarsa).toLocaleDateString("id-ID")
                            : "-"}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {isLoading && <p className="text-sm text-muted-foreground">Memuat data…</p>}
      </div>
    </AppShell>
  );
}

function InfoRow({
  icon: Icon,
  label,
  value,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
}) {
  return (
    <div className="flex items-start gap-3">
      <div className="mt-0.5 flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-lg bg-muted text-muted-foreground">
        <Icon className="h-4 w-4" />
      </div>
      <div>
        <div className="text-xs uppercase tracking-wide text-muted-foreground">{label}</div>
        <div className="text-sm font-medium">{value}</div>
      </div>
    </div>
  );
}