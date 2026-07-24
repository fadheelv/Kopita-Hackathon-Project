import { createFileRoute } from "@tanstack/react-router";
import { useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Check, Search, UserCheck, UserPlus, Users, X } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { requireAdmin, useAdminContext } from "@/lib/admin-guard";
import { initials } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin-members")({
  beforeLoad: requireAdmin,
  component: AdminMembersPage,
  head: () => ({ meta: [{ title: "Anggota — Panel Pengurus Kopita" }] }),
});

type StatusFilter = "SEMUA" | "Approved" | "Requested" | "Rejected";

function useMembers(koperasiRef: string | null) {
  return useQuery({
    enabled: !!koperasiRef,
    queryKey: ["admin-members", koperasiRef],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("anggota_koperasi")
        .select("*")
        .eq("koperasi_ref", koperasiRef!)
        .order("tanggal_terdaftar", { ascending: false });
      if (error) throw error;
      return data ?? [];
    },
  });
}

function AdminMembersPage() {
  const { data: ctx } = useAdminContext();
  const koperasiRef = ctx?.koperasiRef ?? null;
  const { data: members = [], isLoading } = useMembers(koperasiRef);
  const queryClient = useQueryClient();

  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState<StatusFilter>("SEMUA");

  const updateStatus = useMutation({
    mutationFn: async ({
      anggotaRef,
      status,
    }: {
      anggotaRef: string;
      status: "Approved" | "Rejected";
    }) => {
      const { error } = await supabase
        .from("anggota_koperasi")
        .update({ status_keanggotaan: status })
        .eq("anggota_ref", anggotaRef);
      if (error) throw error;
    },
    onSuccess: (_data, vars) => {
      toast.success(
        vars.status === "Approved" ? "Anggota disetujui" : "Pendaftaran ditolak"
      );
      queryClient.invalidateQueries({ queryKey: ["admin-members", koperasiRef] });
    },
    onError: () => toast.error("Gagal memperbarui status anggota"),
  });

  const filtered = members.filter((m) => {
    const matchStatus = statusFilter === "SEMUA" || m.status_keanggotaan === statusFilter;
    const q = search.trim().toLowerCase();
    const matchSearch =
      !q ||
      (m.nama ?? "").toLowerCase().includes(q) ||
      (m.nik ?? "").toLowerCase().includes(q) ||
      (m.pekerjaan ?? "").toLowerCase().includes(q);
    return matchStatus && matchSearch;
  });

  const total = members.length;
  const active = members.filter((m) => m.status_keanggotaan === "Approved").length;
  const pending = members.filter((m) => m.status_keanggotaan === "Requested").length;
  const rejected = members.filter((m) => m.status_keanggotaan === "Rejected").length;

  return (
    <AppShell variant="admin">
      <div className="mx-auto max-w-7xl space-y-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <p className="text-sm text-muted-foreground">Panel Pengurus</p>
            <h1 className="font-display text-3xl font-semibold sm:text-4xl">Anggota</h1>
            <p className="mt-1 text-sm text-muted-foreground">
              Kelola pendaftaran dan status keanggotaan koperasi.
            </p>
          </div>
        </div>

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          <StatCard icon={Users} label="Total Anggota" value={String(total)} />
          <StatCard icon={UserCheck} label="Aktif (Approved)" value={String(active)} tone="success" />
          <StatCard icon={UserPlus} label="Menunggu Approval" value={String(pending)} tone="warning" />
          <StatCard icon={X} label="Ditolak" value={String(rejected)} tone="danger" />
        </div>

        <Card className="border-border/60 shadow-soft">
          <CardContent className="p-6">
            <div className="mb-4 flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
              <Tabs value={statusFilter} onValueChange={(v) => setStatusFilter(v as StatusFilter)}>
                <TabsList>
                  <TabsTrigger value="SEMUA">Semua</TabsTrigger>
                  <TabsTrigger value="Requested">Menunggu</TabsTrigger>
                  <TabsTrigger value="Approved">Aktif</TabsTrigger>
                  <TabsTrigger value="Rejected">Ditolak</TabsTrigger>
                </TabsList>
              </Tabs>
              <div className="relative w-full sm:w-72">
                <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  placeholder="Cari nama, NIK, pekerjaan..."
                  className="pl-9"
                />
              </div>
            </div>

            <div className="overflow-x-auto">
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Anggota</TableHead>
                    <TableHead>NIK</TableHead>
                    <TableHead>Pekerjaan</TableHead>
                    <TableHead>Terdaftar</TableHead>
                    <TableHead>Status</TableHead>
                    <TableHead className="text-right">Aksi</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {filtered.map((m) => (
                    <TableRow key={m.anggota_ref}>
                      <TableCell>
                        <div className="flex items-center gap-3">
                          <Avatar className="h-8 w-8">
                            <AvatarFallback className="bg-primary-soft text-primary text-xs">
                              {initials(m.nama ?? "?")}
                            </AvatarFallback>
                          </Avatar>
                          <div>
                            <div className="text-sm font-medium">{m.nama ?? "Anonim"}</div>
                            <div className="text-xs text-muted-foreground">
                              {m.jenis_kelamin ?? "-"}
                            </div>
                          </div>
                        </div>
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">{m.nik ?? "-"}</TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {m.pekerjaan ?? "-"}
                      </TableCell>
                      <TableCell className="text-sm text-muted-foreground">
                        {m.tanggal_terdaftar
                          ? new Date(m.tanggal_terdaftar).toLocaleDateString("id-ID", {
                              day: "numeric",
                              month: "short",
                              year: "numeric",
                            })
                          : "-"}
                      </TableCell>
                      <TableCell>
                        <StatusBadge status={m.status_keanggotaan} />
                      </TableCell>
                      <TableCell className="text-right">
                        {m.status_keanggotaan === "Requested" ? (
                          <div className="flex justify-end gap-2">
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1 border-success/40 text-success hover:bg-success/10"
                              disabled={updateStatus.isPending}
                              onClick={() =>
                                updateStatus.mutate({ anggotaRef: m.anggota_ref, status: "Approved" })
                              }
                            >
                              <Check className="h-3.5 w-3.5" /> Setujui
                            </Button>
                            <Button
                              size="sm"
                              variant="outline"
                              className="gap-1 border-destructive/40 text-destructive hover:bg-destructive/10"
                              disabled={updateStatus.isPending}
                              onClick={() =>
                                updateStatus.mutate({ anggotaRef: m.anggota_ref, status: "Rejected" })
                              }
                            >
                              <X className="h-3.5 w-3.5" /> Tolak
                            </Button>
                          </div>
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
                  Tidak ada anggota yang cocok dengan filter.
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

function StatCard({
  icon: Icon,
  label,
  value,
  tone,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: string;
  tone?: "success" | "warning" | "danger";
}) {
  const toneClass =
    tone === "success"
      ? "bg-success/15 text-success"
      : tone === "warning"
        ? "bg-gold/15 text-gold"
        : tone === "danger"
          ? "bg-destructive/15 text-destructive"
          : "bg-primary-soft text-primary";
  return (
    <Card className="border-border/60 shadow-soft">
      <CardContent className="p-5">
        <div className={`mb-3 flex h-9 w-9 items-center justify-center rounded-lg ${toneClass}`}>
          <Icon className="h-4 w-4" />
        </div>
        <div className="text-xs uppercase tracking-wider text-muted-foreground">{label}</div>
        <div className="mt-1 font-display text-2xl font-semibold">{value}</div>
      </CardContent>
    </Card>
  );
}

function StatusBadge({ status }: { status: string | null }) {
  if (status === "Approved")
    return <Badge className="bg-success/15 text-success hover:bg-success/15">Aktif</Badge>;
  if (status === "Requested")
    return <Badge className="bg-gold/15 text-gold hover:bg-gold/15">Menunggu</Badge>;
  if (status === "Rejected")
    return (
      <Badge className="bg-destructive/15 text-destructive hover:bg-destructive/15">Ditolak</Badge>
    );
  return <Badge variant="secondary">{status ?? "-"}</Badge>;
}