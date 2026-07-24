import { useEffect, useState } from "react";
import type { Session, User } from "@supabase/supabase-js";
import { supabase } from "@/integrations/supabase/client";

export type AuthRole = "admin" | "manager" | "member" | null;

export function useAuth() {
  const [session, setSession] = useState<Session | null>(null);
  const [user, setUser] = useState<User | null>(null);
  const [role, setRole] = useState<AuthRole>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const { data: sub } = supabase.auth.onAuthStateChange((_e, s) => {
      setSession(s);
      setUser(s?.user ?? null);
    });
    supabase.auth.getSession().then(({ data }) => {
      setSession(data.session);
      setUser(data.session?.user ?? null);
      setLoading(false);
    });
    return () => sub.subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (!user) {
      setRole(null);
      return;
    }

    // Schema baru: role ditentukan dari tabel pengurus_koperasi (jabatan)
    // Kalau user ada di pengurus_koperasi → admin/manager
    // Kalau tidak ada → member (cek di anggota_koperasi)
    supabase
      .from("pengurus_koperasi")
      .select("jabatan")
      .eq("user_id", user.id)
      .eq("status", "aktif")
      .then(({ data }) => {
        if (data && data.length > 0) {
          // Cek jabatan untuk tentukan level admin
          const jabatanList = data.map((p) => p.jabatan?.toLowerCase() ?? "");
          if (jabatanList.some((j) => j.includes("ketua") || j.includes("admin"))) {
            setRole("admin");
          } else {
            setRole("manager");
          }
        } else {
          // Bukan pengurus → cek sebagai anggota
          supabase
            .from("anggota_koperasi")
            .select("anggota_ref")
            .eq("user_id", user.id)
            .then(({ data: anggotaData }) => {
              if (anggotaData && anggotaData.length > 0) {
                setRole("member");
              } else {
                setRole("member"); // default fallback
              }
            });
        }
      });
  }, [user]);

  return {
    session,
    user,
    role,
    loading,
    isAdmin: role === "admin" || role === "manager",
  };
}

