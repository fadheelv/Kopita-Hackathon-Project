import { createFileRoute } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Building2, Save, UsersRound } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { requireAdmin, useAdminContext } from "@/lib/admin-guard";
import { initials } from "@/lib/format";

export const Route = createFileRoute("/_authenticated/admin-settings")({
  beforeLoad: requireAdmin,
  component: AdminSettingsPage,
  head: () => ({ meta: [{ title: "Pengaturan — Panel Pengurus Kopita" }] }),
});

type ProfilForm = {
  nama_koperasi: string;
  bentuk_koperasi: string;
  kategori_usaha: string;
  alamat_lengkap: string;
  kode_pos: string;
  modal_awal: string;
  tentang_koperasi: string;
};

const emptyForm: ProfilForm = {
  nama_koperasi: "",
  bentuk_koperasi: "",
  kategori_usaha: "",
  alamat_lengkap: "",
  kode_pos: "",
  modal_awal: "",
  tentang_koperasi: "",
};

function usePengurusList(koperasiRef: string | null) {
  return useQuery({
    enabled: !!koperasiRef,
    queryKey: ["admin-pengurus-list", koperasiRef],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("pengurus_koperasi")
        .select("*")
        .eq("koperasi_ref", koperasiRef!)
        .order("dibuat_pada", { ascending: true });
      if (error) throw error;
      return data ?? [];
    },
  });
}

function AdminSettingsPage() {
  const { data: ctx } = useAdminContext();
  const koperasiRef = ctx?.koperasiRef ?? null;
  const { data: pengurusList = [], isLoading: loadingPengurus } = usePengurusList(koperasiRef);
  const queryClient = useQueryClient();

  const [form, setForm] = useState<ProfilForm>(emptyForm);

  useEffect(() => {
    if (ctx?.profil) {
      setForm({
        nama_koperasi: ctx.profil.nama_koperasi ?? "",
        bentuk_koperasi: ctx.profil.bentuk_koperasi ?? "",
        kategori_usaha: ctx.profil.kategori_usaha ?? "",
        alamat_lengkap: ctx.profil.alamat_lengkap ?? "",
        kode_pos: ctx.profil.kode_pos ?? "",
        modal_awal: ctx.profil.modal_awal ?? "",
        tentang_koperasi: ctx.profil.tentang_koperasi ?? "",
      });
    }
  }, [ctx?.profil]);

  const saveProfil = useMutation({
    mutationFn: async () => {
      if (!koperasiRef) throw new Error("koperasi_ref tidak ditemukan");
      const { error } = await supabase
        .from("profil_koperasi")
        .update({ ...form, diperbarui_pada: new Date().toISOString() })
        .eq("koperasi_ref", koperasiRef);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Profil koperasi berhasil disimpan");
      queryClient.invalidateQueries({ queryKey: ["admin-context"] });
    },
    onError: () => toast.error("Gagal menyimpan profil koperasi"),
  });

  const togglePengurusStatus = useMutation({
    mutationFn: async ({ pengurusRef, status }: { pengurusRef: string; status: string }) => {
      const { error } = await supabase
        .from("pengurus_koperasi")
        .update({ status })
        .eq("pengurus_ref", pengurusRef);
      if (error) throw error;
    },
    onSuccess: () => {
      toast.success("Status pengurus diperbarui");
      queryClient.invalidateQueries({ queryKey: ["admin-pengurus-list", koperasiRef] });
    },
    onError: () => toast.error("Gagal memperbarui status pengurus"),
  });

  return (
    <AppShell variant="admin">
      <div className="mx-auto max-w-5xl space-y-8">
        <div>
          <p className="text-sm text-muted-foreground">Panel Pengurus</p>
          <h1 className="font-display text-3xl font-semibold sm:text-4xl">Pengaturan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Kelola profil koperasi dan daftar pengurus.
          </p>
        </div>

        <Card className="border-border/60 shadow-soft">
          <CardContent className="p-6">
            <div className="mb-5 flex items-center gap-2">
              <Building2 className="h-5 w-5 text-primary" />
              <h3 className="font-display text-lg font-semibold">Profil Koperasi</h3>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field label="Nama Koperasi">
                <Input
                  value={form.nama_koperasi}
                  onChange={(e) => setForm({ ...form, nama_koperasi: e.target.value })}
                />
              </Field>
              <Field label="Bentuk Koperasi">
                <Input
                  value={form.bentuk_koperasi}
                  onChange={(e) => setForm({ ...form, bentuk_koperasi: e.target.value })}
                  placeholder="Primer / Sekunder"
                />
              </Field>
              <Field label="Kategori Usaha">
                <Input
                  value={form.kategori_usaha}
                  onChange={(e) => setForm({ ...form, kategori_usaha: e.target.value })}
                  placeholder="Simpan Pinjam, Konsumen, dll."
                />
              </Field>
              <Field label="Kode Pos">
                <Input
                  value={form.kode_pos}
                  onChange={(e) => setForm({ ...form, kode_pos: e.target.value })}
                />
              </Field>
              <Field label="Modal Awal" className="sm:col-span-2">
                <Input
                  value={form.modal_awal}
                  onChange={(e) => setForm({ ...form, modal_awal: e.target.value })}
                  placeholder="Contoh: 50000000"
                />
              </Field>
              <Field label="Alamat Lengkap" className="sm:col-span-2">
                <Textarea
                  value={form.alamat_lengkap}
                  onChange={(e) => setForm({ ...form, alamat_lengkap: e.target.value })}
                  rows={2}
                />
              </Field>
              <Field label="Tentang Koperasi" className="sm:col-span-2">
                <Textarea
                  value={form.tentang_koperasi}
                  onChange={(e) => setForm({ ...form, tentang_koperasi: e.target.value })}
                  rows={4}
                  placeholder="Deskripsi singkat koperasi yang tampil di halaman publik."
                />
              </Field>
            </div>

            <div className="mt-6 flex justify-end">
              <Button
                className="gap-2"
                disabled={saveProfil.isPending || !koperasiRef}
                onClick={() => saveProfil.mutate()}
              >
                <Save className="h-4 w-4" />
                {saveProfil.isPending ? "Menyimpan..." : "Simpan Perubahan"}
              </Button>
            </div>
          </CardContent>
        </Card>

        <Card className="border-border/60 shadow-soft">
          <CardContent className="p-6">
            <div className="mb-5 flex items-center gap-2">
              <UsersRound className="h-5 w-5 text-primary" />
              <h3 className="font-display text-lg font-semibold">Daftar Pengurus</h3>
            </div>

            <ul className="divide-y divide-border/60">
              {pengurusList.map((p) => (
                <li key={p.pengurus_ref} className="flex items-center gap-4 py-3">
                  <Avatar className="h-9 w-9">
                    <AvatarFallback className="bg-primary-soft text-primary">
                      {initials(p.nama ?? "?")}
                    </AvatarFallback>
                  </Avatar>
                  <div className="min-w-0 flex-1">
                    <div className="truncate text-sm font-medium">{p.nama ?? "Anonim"}</div>
                    <div className="text-xs text-muted-foreground">
                      {p.jabatan ?? "-"} · {p.email ?? "-"}
                    </div>
                  </div>
                  <Badge variant={p.status === "Active" ? "secondary" : "outline"}>
                    {p.status ?? "-"}
                  </Badge>
                  <Button
                    size="sm"
                    variant="outline"
                    disabled={togglePengurusStatus.isPending}
                    onClick={() =>
                      togglePengurusStatus.mutate({
                        pengurusRef: p.pengurus_ref,
                        status: p.status === "Active" ? "Nonaktif" : "Active",
                      })
                    }
                  >
                    {p.status === "Active" ? "Nonaktifkan" : "Aktifkan"}
                  </Button>
                </li>
              ))}
              {!loadingPengurus && !pengurusList.length && (
                <li className="py-8 text-center text-sm text-muted-foreground">
                  Belum ada pengurus terdaftar.
                </li>
              )}
            </ul>
          </CardContent>
        </Card>
      </div>
    </AppShell>
  );
}

function Field({
  label,
  children,
  className,
}: {
  label: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={className}>
      <Label className="mb-1.5 block text-xs text-muted-foreground">{label}</Label>
      {children}
    </div>
  );
}