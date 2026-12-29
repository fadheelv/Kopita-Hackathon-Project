/** True only in the public demo build (VITE_DEMO=1), which never talks to Supabase. */
export const IS_DEMO = import.meta.env.VITE_DEMO === "1";

export const DEMO_ACCOUNTS = {
  anggota: "anggota@demo.kopita",
  pengurus: "pengurus@demo.kopita",
} as const;
