import { createFileRoute } from "@tanstack/react-router";
import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { CheckCircle2, Clock3, Search, Wallet } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { requireAdmin, useAdminContext } from "@/lib/admin-guard";
import { rupiah } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin-transactions")({
  beforeLoad: requireAdmin,
  component: AdminTransactionsPage,
  head: () => ({ meta: [{ title: "Transaksi — Panel Pengurus Kopita" }] }),
});

type StatusFilter = "SEMUA" | "PAID" | "PENDING";

type SimpananRow = {
  simpanan_ref: string;
  koperasi_ref: string;
  anggota_ref: string;
  periode_pembayaran: string | null;
  jumlah_simpanan: number | null;
  status: string | null;
  dibuat_pada: string | null;
  dibayar_pada: string | null;
  anggota_koperasi: { nama: string | null; nik: string | null } | null;
};

function useTransactions(koperasiRef: string | null) {
  return useQuery({
    enabled: !!koperasiRef,
    queryKey: ["admin-transactions", koperasiRef],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("simpanan_anggota")
        .select("*, anggota_koperasi(nama, nik)")
        .eq("koperasi_ref", koperasiRef!)
        .order("dibuat_pada", { ascending: false });
      if (error) throw error;
      return (data ?? []) as unknown as SimpananRow[];
    },
  });
}

function AdminTransactionsPage() {
  const { data: ctx } = useAdminContext();
  const koperasiRef = ctx?.koperasiRef ?? null;
  const { data: rows = [], isLoading } = useTransactions(koperasiRef);
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("SEMUA");

  const markPaid = useMutation({
    mutationFn: async (simpananRef: string) => {
      const { error } = await supabase
        .from("simpanan_anggota")
        .update({ status: "PAID", dibayar_pada: new Date().toISOString() })
        .eq("simpanan_ref", simpananRef);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Simpanan ditandai sudah dibayar");
      queryClient.invalidateQueries({ queryKey: ["admin-transactions", koperasiRef] });
    },
    onError: () => toast.error("Gagal memperbarui status pembayaran"),
  });

  const filtered = rows.filter((r) => {
    const matchStatus = statusFilter === "SEMUA" || r.status === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (r.anggota_koperasi?.nama ?? "").toLowerCase().includes(q) ||
      (r.periode_pembayaran ?? "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const { totalPaid, totalPending, countPaid, countPending } = useMemo(() => {
    let totalPaid = 0;
    let totalPending = 0;
    let countPaid = 0;
    let countPending = 0;
    for (const r of rows) {
      if (r.status === "PAID") {
        totalPaid += r.jumlah_simpanan ?? 0;
        countPaid++;
      } else {
        totalPending += r.jumlah_simpanan ?? 0;
        countPending++;
      }
    }
    return { totalPaid, totalPending, countPaid, countPending };
  }, [rows]);

  return (
    <AppShell variant="admin">
      <div className="mx-auto max-w-7xl space-y-8">
        <div>
          <p className="text-sm text-muted-foreground">Panel Pengurus</p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">Transaksi</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Riwayat simpanan seluruh anggota koperasi.
          </p>
        </div>

        <div className="grid gap-4 sm:grid-cols-3">
          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-success/15 text-success">
                <CheckCircle2 className="h-4 w-4" />
              </div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Total Terkumpul (PAID)
              </div>
              <div className="mt-1 font-display text-2xl font-semibold">{rupiah(totalPaid)}</div>
              <div className="mt-1 text-xs text-muted-foreground">{countPaid} transaksi</div>
            </CardContent>
          </Card>
          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-gold/15 text-gold">
                <Clock3 className="h-4 w-4" />
              </div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Menunggu Pembayaran
              </div>
              <div className="mt-1 font-display text-2xl font-semibold">{rupiah(totalPending)}</div>
              <div className="mt-1 text-xs text-muted-foreground">{countPending} transaksi</div>
            </CardContent>
          </Card>
          <Card className="border-border/60 shadow-soft">
            <CardContent className="p-5">
              <div className="mb-3 flex h-9 w-9 items-center justify-center rounded-lg bg-primary-soft text-primary">
                <Wallet className="h-4 w-4" />
              </div>
              <div className="text-xs uppercase tracking-wider text-muted-foreground">
                Total Transaksi
              </div>
              <div className="mt-1 font-display text-2xl font-semibold">{rows.length}</div>
              <div className="mt-1 text-xs text-muted-foreground">Sepanjang waktu</div>
            </CardContent>
          </Card>
        </div>

        <Card className="border-border/60 shadow-soft">
          <CardContent className="p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                <TabsList>
                  <TabsTrigger value="SEMUA">Semua</TabsTrigger>
                  <TabsTrigger value="PAID">Lunas</TabsTrigger>
                  <TabsTrigger value="PENDING">Pending</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama anggota, periode..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Anggota</TableHead>
                    <TableHead>Periode</TableHead>
                    <TableHead>Tanggal</TableHead>
                    <TableHead>Jumlah</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((r) => (
                    <TableRow key={r.simpanan_ref}>
                      <TableCell>
                        <div className="text-sm font-medium">
                          {r.anggota_koperasi?.nama ?? "Anonim"}
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {r.anggota_koperasi?.nik ?? "-"}
                        </div>
                      </TableCell>
                      <TableCell className="text-sm capitalize text-muted-foreground">
                        {r.periode_pembayaran ?? "-"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {r.dibuat_pada
                          ? new Date(r.dibuat_pada).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "-"}
                      </TableCell>
                      <TableCell className="text-sm font-semibold">
                        {rupiah(r.jumlah_simpanan ?? 0)}
                      </TableCell>
                      <TableCell>
                        {r.status === "PAID" ? (
                          <Badge className="bg-success/15 text-success hover:bg-success/15">
                            Lunas
                          </Badge>
                        ) : (
                          <Badge className="bg-gold/15 text-gold hover:bg-gold/15">Pending</Badge>
                        )}
                      </TableCell>
                      <TableCell className="text-right">
                        {r.status !== "PAID" ? (
                          <Button
                            size="sm"
                            variant="outline"
                            className="border-success/40 text-success hover:bg-success/10"
                            disabled={markPaid.isPending}
                            onClick={() => markPaid.mutate(r.simpanan_ref)}
                          >
                            Tandai Lunas
                          </Button>
                        ) : (
                          <span className="text-xs text-muted-foreground">—</span>
                        )}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
              {!isLoading && filtered.length === 0 && (
                <div className="py-10 text-center text-sm text-muted-foreground">
                  Tidak ada transaksi yang cocok dengan filter.
                </div>
              )}
              {isLoading && (
                <div className="py-10 text-center text-sm text-muted-foreground">Memuat data…</div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}