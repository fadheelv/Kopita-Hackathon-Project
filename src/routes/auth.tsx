import { createFileRoute, Link, useNavigate } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { z } from "zod";
import { toast } from "sonner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { KopitaLogo } from "@/components/kopita-logo";
import { supabase } from "@/integrations/supabase/client";
import { DEMO_ACCOUNTS, IS_DEMO } from "@/demo/config";
import { ArrowLeft, Eye, EyeOff, Loader2 } from "lucide-react";

// Kalau app-mu multi-koperasi, kirim koperasi_ref yang benar lewat search
// param / context alih-alih hardcode di sini.
const DEFAULT_KOPERASI_REF = "";

const search = z.object({
  mode: z.enum(["login", "register"]).default("login").catch("login"),
});

export const Route = createFileRoute("/auth")({
  component: AuthPage,
  validateSearch: search,
  head: () => ({
    meta: [
      { title: "Masuk / Daftar — Kopita" },
      { name: "description", content: "Masuk atau daftar Kopita untuk mulai berpartisipasi di koperasi desa Anda." },
    ],
  }),
});

/** Cek apakah user adalah pengurus/admin berdasarkan tabel pengurus_koperasi */
async function checkIsPengurus(userId: string): Promise<boolean> {
  const { data } = await supabase
    .from("pengurus_koperasi")
    .select("pengurus_ref")
    .eq("user_id", userId)
    .limit(1);
  return (data ?? []).length > 0;
}

function PasswordInput({
  id,
  name,
  placeholder,
  autoComplete,
  required = true,
  defaultValue,
}: {
  id: string;
  name: string;
  placeholder?: string;
  autoComplete?: string;
  required?: boolean;
  defaultValue?: string;
}) {
  const [visible, setVisible] = useState(false);
  return (
    <div className="relative mt-1.5">
      <Input
        id={id}
        name={name}
        type={visible ? "text" : "password"}
        required={required}
        minLength={6}
        autoComplete={autoComplete}
        placeholder={placeholder}
        defaultValue={defaultValue}
        className="pr-10"
      />
      <button
        type="button"
        onClick={() => setVisible((v) => !v)}
        tabIndex={-1}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
        aria-label={visible ? "Sembunyikan password" : "Tampilkan password"}
      >
        {visible ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
      </button>
    </div>
  );
}

function AuthPage() {
  const { mode } = Route.useSearch();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [checking, setChecking] = useState(true);
  const [showForgot, setShowForgot] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (data.session) {
        const isAdmin = await checkIsPengurus(data.session.user.id);
        navigate({ to: isAdmin ? "/admin" : "/dashboard", replace: true });
      } else {
        setChecking(false);
      }
    });
  }, [navigate]);

  useEffect(() => {
    // reset toggle Lupa Password tiap kali pindah tab
    setShowForgot(false);
  }, [mode]);

  const onSubmitLogin = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    return signIn(String(fd.get("identifier") ?? "").trim(), String(fd.get("password") ?? ""));
  };

  const signIn = async (identifier: string, password: string) => {
    setLoading(true);
    try {
      const { data: email, error: lookupError } = await supabase.rpc(
        "get_email_by_identifier",
        { p_identifier: identifier },
      );
      if (lookupError) throw lookupError;
      if (!email) {
        toast.error("Akun tidak ditemukan. Periksa kembali Nama Lengkap/NIK/Email Anda.");
        return;
      }

      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      toast.success("Selamat datang kembali!");

      const { data: sessionData } = await supabase.auth.getSession();
      if (sessionData.session) {
        const isAdmin = await checkIsPengurus(sessionData.session.user.id);
        navigate({ to: isAdmin ? "/admin" : "/dashboard", replace: true });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Nama/NIK/Email atau password salah.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmitForgot = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const nik = String(fd.get("nik_forgot") ?? "").trim();

    if (!/^\d{16}$/.test(nik)) {
      toast.error("NIK harus terdiri dari 16 digit angka.");
      return;
    }

    setLoading(true);
    try {
      const { data: email, error: lookupError } = await supabase.rpc(
        "get_email_by_identifier",
        { p_identifier: nik },
      );
      if (lookupError) throw lookupError;
      if (!email) {
        toast.error("NIK tidak ditemukan.");
        return;
      }

      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      });
      if (error) throw error;
      toast.success("Tautan reset password telah dikirim ke email terdaftar Anda.");
      setShowForgot(false);
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan saat mengirim reset password.");
    } finally {
      setLoading(false);
    }
  };

  const onSubmitRegister = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const fd = new FormData(e.currentTarget);
    const fullName = String(fd.get("full_name") ?? "").trim();
    const email = String(fd.get("email") ?? "").trim();
    const nik = String(fd.get("nik") ?? "").trim();
    const jenisKelamin = String(fd.get("jenis_kelamin") ?? "");
    const pekerjaan = String(fd.get("pekerjaan") ?? "").trim();
    const password = String(fd.get("password") ?? "");
    const confirmPassword = String(fd.get("confirm_password") ?? "");

    if (!/^\d{16}$/.test(nik)) {
      toast.error("NIK harus terdiri dari 16 digit angka.");
      return;
    }
    if (!jenisKelamin) {
      toast.error("Pilih jenis kelamin terlebih dahulu.");
      return;
    }
    if (password !== confirmPassword) {
      toast.error("Password dan konfirmasi password tidak cocok.");
      return;
    }

    setLoading(true);
    try {
      // Validasi: satu NIK hanya boleh satu akun
      const { data: nikExists, error: nikCheckError } = await supabase.rpc(
        "check_nik_terdaftar",
        { p_nik: nik },
      );
      if (nikCheckError) throw nikCheckError;
      if (nikExists) {
        toast.error("Akun dengan NIK ini sudah terdaftar. Silakan masuk atau gunakan NIK lain.");
        return;
      }

      // User ID (auth.users.id) & anggota_ref dibuat otomatis oleh sistem
      // (lihat trigger handle_new_anggota di supabase_auth_setup.sql)
      const { error: signUpError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          emailRedirectTo: `${window.location.origin}/dashboard`,
          data: {
            full_name: fullName,
            nik,
            jenis_kelamin: jenisKelamin,
            pekerjaan,
            koperasi_ref: DEFAULT_KOPERASI_REF || undefined,
          },
        },
      });
      if (signUpError) throw signUpError;

      toast.success("Akun berhasil dibuat! Mengalihkan ke dashboard…");

      const { data } = await supabase.auth.getSession();
      if (data.session) {
        const isAdmin = await checkIsPengurus(data.session.user.id);
        navigate({ to: isAdmin ? "/admin" : "/dashboard", replace: true });
      }
    } catch (err) {
      toast.error(err instanceof Error ? err.message : "Terjadi kesalahan saat mendaftar.");
    } finally {
      setLoading(false);
    }
  };

  if (checking) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <div className="grid min-h-screen bg-background lg:grid-cols-2">
      <div className="hidden bg-hero-gradient lg:flex lg:flex-col lg:justify-between lg:p-12">
        <Link to="/"><KopitaLogo /></Link>
        <div>
          <h1 className="font-display text-4xl font-semibold text-foreground">
            Bergabunglah dengan gerakan koperasi digital desa.
          </h1>
          <p className="mt-4 max-w-md text-muted-foreground">
            Transparansi, partisipasi, dan penghargaan — untuk warga, oleh warga.
          </p>
        </div>
        <p className="text-xs text-muted-foreground">© {new Date().getFullYear()} Kopita — Koperasi Kita</p>
      </div>

      <div className="flex items-center justify-center p-6 sm:p-10">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <Link
              to="/"
              className="inline-flex items-center gap-1.5 text-sm text-muted-foreground transition-colors hover:text-foreground"
            >
              <ArrowLeft className="h-4 w-4" />
              Kembali
            </Link>
            <Link to="/" className="lg:hidden"><KopitaLogo /></Link>
          </div>

          <Card className="border-border/60 shadow-soft-lg">
            <CardContent className="p-8">
              <div className="mb-1 flex gap-2 text-xs">
                <TabLink mode="login" current={mode}>Masuk</TabLink>
                <TabLink mode="register" current={mode}>Daftar</TabLink>
              </div>

              {mode === "register" ? (
                <>
                  <h2 className="mt-6 font-display text-2xl font-semibold">Buat akun Kopita</h2>
                  <p className="mt-1 text-sm text-muted-foreground">
                    Isi data berikut untuk mulai berpartisipasi.
                  </p>

                  {IS_DEMO && (
                    <p className="mt-4 rounded-xl bg-primary-soft p-4 text-sm text-foreground">
                      Formulir sudah diisi data contoh. Jangan pakai NIK atau password asli.
                    </p>
                  )}

                  <form onSubmit={onSubmitRegister} className="mt-6 space-y-4">
                    <div>
                      <Label htmlFor="full_name">Nama Lengkap</Label>
                      <Input id="full_name" name="full_name" defaultValue={IS_DEMO ? "Kirana Contoh" : undefined} required className="mt-1.5" placeholder="Sari Wulandari" />
                    </div>
                    <div>
                      <Label htmlFor="email">Email</Label>
                      <Input id="email" name="email" defaultValue={IS_DEMO ? "kirana@demo.kopita" : undefined} type="email" required autoComplete="email" className="mt-1.5" placeholder="nama@desa.id" />
                    </div>
                    <div>
                      <Label htmlFor="nik">NIK (Nomor Induk Kependudukan)</Label>
                      <Input
                        id="nik"
                        name="nik" defaultValue={IS_DEMO ? "0000000000000099" : undefined}
                        required
                        inputMode="numeric"
                        maxLength={16}
                        pattern="\d{16}"
                        title="NIK harus terdiri dari 16 digit angka"
                        className="mt-1.5"
                        placeholder="16 digit sesuai KTP"
                      />
                    </div>
                    <div>
                      <Label htmlFor="jenis_kelamin">Jenis Kelamin</Label>
                      <Select name="jenis_kelamin" defaultValue={IS_DEMO ? "Perempuan" : undefined} required>
                        <SelectTrigger id="jenis_kelamin" className="mt-1.5">
                          <SelectValue placeholder="Pilih jenis kelamin" />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Laki-laki">Laki-laki</SelectItem>
                          <SelectItem value="Perempuan">Perempuan</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label htmlFor="pekerjaan">Pekerjaan</Label>
                      <Input id="pekerjaan" name="pekerjaan" defaultValue={IS_DEMO ? "Pedagang" : undefined} required className="mt-1.5" placeholder="Petani, Pedagang, dll." />
                    </div>
                    <div>
                      <Label htmlFor="password">Password</Label>
                      <PasswordInput id="password" name="password" autoComplete="new-password" defaultValue={IS_DEMO ? "contoh123" : undefined} />
                      <p className="mt-1 text-xs text-muted-foreground">Minimal 6 karakter.</p>
                    </div>
                    <div>
                      <Label htmlFor="confirm_password">Konfirmasi Password</Label>
                      <PasswordInput id="confirm_password" name="confirm_password" autoComplete="new-password" defaultValue={IS_DEMO ? "contoh123" : undefined} />
                    </div>
                    <Button type="submit" className="h-11 w-full rounded-xl shadow-soft" disabled={loading}>
                      {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                      Daftar
                    </Button>
                  </form>
                </>
              ) : (
                <>
                  <h2 className="mt-6 font-display text-2xl font-semibold">Masuk ke akun Anda</h2>
                  <p className="mt-1 text-sm text-muted-foreground">Selamat datang kembali di Kopita.</p>

                  {IS_DEMO && !showForgot && (
                    <div className="mt-6 rounded-xl bg-primary-soft p-4">
                      <p className="text-sm text-foreground">Coba langsung dengan akun contoh, tanpa password.</p>
                      <div className="mt-3 grid gap-2 sm:grid-cols-2">
                        <Button type="button" className="h-11" disabled={loading} onClick={() => signIn(DEMO_ACCOUNTS.anggota, "")}>
                          Sebagai anggota
                        </Button>
                        <Button type="button" variant="outline" className="h-11" disabled={loading} onClick={() => signIn(DEMO_ACCOUNTS.pengurus, "")}>
                          Sebagai pengurus
                        </Button>
                      </div>
                    </div>
                  )}

                  {!showForgot ? (
                    <form onSubmit={onSubmitLogin} className="mt-6 space-y-4">
                      <div>
                        <Label htmlFor="identifier">Nama Lengkap / NIK KTP / Email</Label>
                        <Input
                          id="identifier"
                          name="identifier"
                          required
                          autoComplete="username"
                          className="mt-1.5"
                          placeholder="Nama, NIK, atau email terdaftar"
                        />
                      </div>
                      <div>
                        <Label htmlFor="password">Password</Label>
                        <PasswordInput id="password" name="password" autoComplete="current-password" />
                        <div className="mt-2 text-right">
                          <button
                            type="button"
                            onClick={() => setShowForgot(true)}
                            className="text-xs font-medium text-primary hover:underline"
                          >
                            Lupa password?
                          </button>
                        </div>
                      </div>
                      <Button type="submit" className="h-11 w-full rounded-xl shadow-soft" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Masuk
                      </Button>
                    </form>
                  ) : (
                    <form onSubmit={onSubmitForgot} className="mt-6 space-y-4">
                      <div>
                        <Label htmlFor="nik_forgot">NIK KTP</Label>
                        <Input
                          id="nik_forgot"
                          name="nik_forgot" defaultValue={IS_DEMO ? "0000000000000001" : undefined}
                          required
                          inputMode="numeric"
                          maxLength={16}
                          pattern="\d{16}"
                          title="NIK harus terdiri dari 16 digit angka"
                          className="mt-1.5"
                          placeholder="Masukkan NIK terdaftar"
                        />
                        <p className="mt-1 text-xs text-muted-foreground">
                          Tautan reset password akan dikirim ke email yang terhubung dengan NIK ini.
                        </p>
                      </div>
                      <Button type="submit" className="h-11 w-full rounded-xl shadow-soft" disabled={loading}>
                        {loading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
                        Kirim tautan reset
                      </Button>
                      <button
                        type="button"
                        onClick={() => setShowForgot(false)}
                        className="w-full text-center text-xs font-medium text-muted-foreground hover:text-foreground hover:underline"
                      >
                        Kembali ke halaman masuk
                      </button>
                    </form>
                  )}
                </>
              )}
            </CardContent>
          </Card>
          <p className="mt-6 text-center text-xs text-muted-foreground">
            Dengan mendaftar, Anda setuju dengan prinsip gotong-royong Kopita.
          </p>
        </div>
      </div>
    </div>
  );
}

function TabLink({ mode, current, children }: { mode: "login" | "register"; current: string; children: React.ReactNode }) {
  const active = mode === current;
  return (
    <Link
      to="/auth"
      search={{ mode }}
      className={`rounded-full px-3 py-1 font-medium transition-colors ${active ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:bg-muted"}`}
    >
      {children}
    </Link>
  );
}