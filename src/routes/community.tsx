import { createFileRoute } from "@tanstack/react-router";
import { useQuery } from "@tanstack/react-query";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { CalendarDays, MapPin } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { IS_DEMO } from "@/demo/config";

export const Route = createFileRoute("/community")({
  component: Community,
  head: () => ({
    meta: [
      { title: "Komunitas Kopita — Kabar Desa & Kegiatan Koperasi" },
      {
        name: "description",
        content:
          "Kegiatan koperasi desa, cerita sukses anggota, dan kabar komunitas Kopita.",
      },
    ],
  }),
});

const stories = [
  {
    title: "Koperasi Merta Sari lipat 3x kehadiran RAT",
    desc: "Dengan voting online, kehadiran anggota meningkat dari 84 menjadi 261 dalam satu tahun.",
  },
  {
    title: "SHU tepat waktu di Desa Sukamaju",
    desc: "Proyeksi SHU real-time membuat perencanaan keluarga anggota jauh lebih baik.",
  },
  {
    title: "40 anggota baru dalam sebulan",
    desc: "Onboarding e-KYC mempermudah warga muda ikut serta dalam koperasi keluarga mereka.",
  },
];

function Community() {
  // Gunakan tabel event_koperasi (skema baru), bukan events (skema lama)
  const { data: events } = useQuery({
    queryKey: ["public-events"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("event_koperasi")
        .select("event_id, judul, deskripsi, lokasi, tanggal_mulai, status")
        .in("status", ["UPCOMING", "ONGOING"])
        .order("tanggal_mulai")
        .limit(6);
      if (error) throw error;
      return data ?? [];
    },
  });

  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />

      {/* Hero */}
      <section className="bg-hero-gradient">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <Badge variant="secondary" className="mb-4">
            Komunitas
          </Badge>
          <h1 className="text-balance font-display text-5xl font-semibold sm:text-6xl">
            Cerita, kabar, dan kegiatan dari desa-desa Kopita.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Ikuti perkembangan koperasi warga di seluruh Indonesia — inspirasi nyata dari lapangan.
          </p>
        </div>
      </section>

      {/* Events */}
      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <h2 className="font-display text-3xl font-semibold">Kegiatan Terdekat</h2>
        <div className="mt-8 grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(events ?? []).map((e) => (
            <Card key={e.event_id} className="border-border/60 shadow-soft">
              <CardContent className="p-6">
                <div className="mb-3 flex items-center gap-2 text-xs text-muted-foreground">
                  <CalendarDays className="h-4 w-4" />
                  {new Date(e.tanggal_mulai).toLocaleDateString("id-ID", {
                    day: "numeric",
                    month: "long",
                    year: "numeric",
                  })}
                </div>
                <h3 className="font-display text-lg font-semibold">{e.judul}</h3>
                <p className="mt-2 line-clamp-3 text-sm text-muted-foreground">{e.deskripsi}</p>
                {e.lokasi && (
                  <div className="mt-4 flex items-center gap-1.5 text-xs text-muted-foreground">
                    <MapPin className="h-3.5 w-3.5" /> {e.lokasi}
                  </div>
                )}
                <div className="mt-3">
                  <Badge
                    variant={e.status === "ONGOING" ? "default" : "secondary"}
                    className="text-xs"
                  >
                    {e.status === "ONGOING" ? "Sedang Berlangsung" : "Akan Datang"}
                  </Badge>
                </div>
              </CardContent>
            </Card>
          ))}

          {!events?.length && (
            <div className="col-span-full rounded-2xl border border-dashed border-border/70 bg-muted/30 p-10 text-center text-sm text-muted-foreground">
              Belum ada kegiatan publik yang dijadwalkan.
            </div>
          )}
        </div>
      </section>

      {/* Success stories */}
      {!IS_DEMO && (
      <section className="border-t border-border/60 bg-card">
        <div className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <h2 className="font-display text-3xl font-semibold">Cerita Sukses</h2>
          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {stories.map((s) => (
              <Card key={s.title} className="border-border/60 shadow-soft">
                <CardContent className="p-6">
                  <h3 className="font-display text-lg font-semibold">{s.title}</h3>
                  <p className="mt-3 text-sm text-muted-foreground">{s.desc}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>
      )}

      <SiteFooter />
    </div>
  );
}

