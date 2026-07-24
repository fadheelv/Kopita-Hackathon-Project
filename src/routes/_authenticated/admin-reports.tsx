import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { FileText, FolderOpen, ExternalLink } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { requireAdmin, useAdminContext } from "@/lib/admin-guard";
import { rupiah } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin-reports")({
  beforeLoad: requireAdmin,
  component: AdminReportsPage,
  head: () => ({ meta: [{ title: "Laporan — Panel Pengurus Kopita" }] }),
});

function useReports(koperasiRef: string | null) {
  return useQuery({
    enabled: !!koperasiRef,
    queryKey: ["admin-reports", koperasiRef],
    queryFn: async () => {
      const [ratRes, dokumenRes] = await Promise.all([
        supabase
          .from("rat_koperasi")
          .select("*")
          .eq("koperasi_ref", koperasiRef!)
          .order("tahun_buku", { ascending: false }),
        supabase
          .from("dokumen_koperasi")
          .select("*, referensi_dokumen_koperasi(nama_dokumen)")
          .eq("koperasi_ref", koperasiRef!)
          .order("dibuat_pada", { ascending: false }),
      ]);
      return {
        rat: ratRes.data ?? [],
        dokumen: (dokumenRes.data ?? []) as unknown as Array<{
          dokumen_ref: string;
          nomor: string | null;
          tanggal_berlaku: string | null;
          tanggal_kadaluarsa: string | null;
          unggahan_dokumen: string | null;
          referensi_dokumen_koperasi: { nama_dokumen: string | null } | null;
        }>,
      };
    },
  });
}

function AdminReportsPage() {
  const { data: ctx } = useAdminContext();
  const koperasiRef = ctx?.koperasiRef ?? null;
  const { data, isLoading } = useReports(koperasiRef);
  const [expandedRat, setExpandedRat] = useState<string | null>(null);

  const rat = data?.rat ?? [];
  const dokumen = data?.dokumen ?? [];

  return (
    <AppShell variant="admin">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <p className="text-sm text-muted-foreground">Panel Pengurus</p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">Laporan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Laporan keuangan RAT dan dokumen legal koperasi.
          </p>
        </div>

        <Card className="border-border/60 shadow-soft">
          <CardContent className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <FileText className="h-5 w-5 text-primary" />
              <h3 className="font-display text-lg font-semibold">Laporan RAT per Tahun Buku</h3>
            </div>
            <div className="space-y-3">
              {rat.map((r) => {
                const posisi = r.laporan_posisi_keuangan as Record<string, number> | null;
                const hasil = r.laporan_hasil_usaha as Record<string, number> | null;
                const isOpen = expandedRat === r.rat_sample_id;
                return (
                  <div key={r.rat_sample_id} className="rounded-xl border border-border/60">
                    <button
                      type="button"
                      onClick={() => setExpandedRat(isOpen ? null : r.rat_sample_id)}
                      className="flex w-full items-center justify-between gap-4 p-4 text-left"
                    >
                      <div>
                        <div className="text-sm font-semibold">
                          Tahun Buku {r.tahun_buku ?? "-"} · {r.urutan_rat ?? "RAT"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {r.tanggal_rat
                            ? new Date(r.tanggal_rat).toLocaleDateString("id-ID", {
                                day: "numeric",
                                month: "long",
                                year: "numeric",
                              })
                            : "Belum dijadwalkan"}{" "}
                          · {r.jumlah_peserta_rat ?? 0} peserta
                        </div>
                      </div>
                      <Badge variant={r.status_rat === "SELESAI" ? "secondary" : "outline"}>
                        {r.status_rat ?? r.tahap_rat ?? "-"}
                      </Badge>
                    </button>
                    {isOpen && (
                      <div className="grid gap-4 border-t border-border/60 p-4 sm:grid-cols-2">
                        <div>
                          <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                            Posisi Keuangan
                          </div>
                          <ReportKeyValue data={posisi} />
                        </div>
                        <div>
                          <div className="mb-2 text-xs font-semibold uppercase text-muted-foreground">
                            Hasil Usaha
                          </div>
                          <ReportKeyValue data={hasil} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
              {!isLoading && !rat.length && (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Belum ada laporan RAT.
                </div>
              )}
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-soft">
          <CardContent className="p-6">
            <div className="mb-4 flex items-center gap-2">
              <FolderOpen className="h-5 w-5 text-primary" />
              <h3 className="font-display text-lg font-semibold">Dokumen Koperasi</h3>
            </div>
            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Jenis Dokumen</TableHead>
                    <TableHead>Nomor</TableHead>
                    <TableHead>Berlaku</TableHead>
                    <TableHead>Kadaluarsa</TableHead>
                    <TableHead className="text-right">File</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {dokumen.map((d) => (
                    <TableRow key={d.dokumen_ref}>
                      <TableCell className="text-sm font-medium">
                        {d.referensi_dokumen_koperasi?.nama_dokumen ?? "-"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{d.nomor ?? "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {d.tanggal_berlaku
                          ? new Date(d.tanggal_berlaku).toLocaleDateString("id-ID")
                          : "-"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {d.tanggal_kadaluarsa
                          ? new Date(d.tanggal_kadaluarsa).toLocaleDateString("id-ID")
                          : "-"}
                      </TableCell>
                      <TableCell className="text-right">
                        {d.unggahan_dokumen ? (
                          <Button asChild size="sm" variant="outline" className="gap-1">
                            <a href={d.unggahan_dokumen} target="_blank" rel="noreferrer">
                              Lihat <ExternalLink className="h-3.5 w-3.5" />
                            </a>
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">Belum diunggah</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {!isLoading && !dokumen.length && (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Belum ada dokumen tersimpan.
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function ReportKeyValue({ data }: { data: Record<string, number> | null }) {
  if (!data || !Object.keys(data).length) {
    return <p className="text-xs text-muted-foreground">Belum ada data.</p>;
  }
  return (
    <ul className="space-y-1.5">
      {Object.entries(data).map(([key, value]) => (
        <li key={key} className="flex items-center justify-between text-sm">
          <span className="capitalize text-muted-foreground">{key.replace(/_/g, " ")}</span>
          <span className="font-medium">{typeof value === "number" ? rupiah(value) : String(value)}</span>
        </li>
      ))}
    </ul>
  );
}