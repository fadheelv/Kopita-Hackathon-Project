// src/lib/admin-guard.ts
import { redirect } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

/**
 * Dipakai di beforeLoad setiap route admin-*.tsx.
 * Redirect ke /auth kalau belum login, redirect ke /dashboard kalau
 * login tapi bukan pengurus koperasi manapun.
 */
export async function requireAdmin() {
  const { data, error } = await supabase.auth.getUser();
  if (error || !data.user) {
    throw redirect({ to: "/auth", search: { mode: "login" } });
  }

  const { data: pengurus } = await supabase
    .from("pengurus_koperasi")
    .select("pengurus_ref, koperasi_ref, jabatan")
    .eq("user_id", data.user.id)
    .limit(1);

  if (!pengurus || pengurus.length === 0) {
    throw redirect({ to: "/dashboard" });
  }

  return { pengurus: pengurus[0] };
}

/**
 * Hook untuk dipakai di dalam komponen: ambil koperasi_ref + info
 * pengurus yang sedang login, plus profil koperasinya.
 */
export function useAdminContext() {
  return useQuery({
    queryKey: ["admin-context"],
    queryFn: async () => {
      const { data: authData } = await supabase.auth.getUser();
      const userId = authData.user?.id;

      const { data: pengurusData } = await supabase
        .from("pengurus_koperasi")
        .select("koperasi_ref, pengurus_ref, jabatan, nama")
        .eq("user_id", userId!)
        .limit(1)
        .maybeSingle();

      const koperasiRef = pengurusData?.koperasi_ref ?? null;

      const { data: profil } = koperasiRef
        ? await supabase
            .from("profil_koperasi")
            .select("*")
            .eq("koperasi_ref", koperasiRef)
            .maybeSingle()
        : { data: null };

      return {
        koperasiRef,
        pengurusRef: pengurusData?.pengurus_ref ?? null,
        jabatan: pengurusData?.jabatan ?? null,
        namaPengurus: pengurusData?.nama ?? null,
        profil,
      };
    },
    staleTime: 60_000,
  });
}