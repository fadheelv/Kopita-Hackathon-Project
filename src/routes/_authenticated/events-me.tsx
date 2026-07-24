import { createFileRoute } from "@tanstack/react-router";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useState } from "react";
import { Calendar, MapPin, Users, CheckCircle2, Clock } from "lucide-react";
import { AppShell } from "@/components/app-shell";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from "@/integrations/supabase/client";
import { useAuth } from "@/hooks/use-auth";

export const Route = createFileRoute("/_authenticated/events-me")({
  component: EventsPage,
  head: () => ({ meta: [{ title: "Kegiatan — Kopita" }] }),
});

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

function useEvents(koperasiRef?: string, anggotaRef?: string) {
  return useQuery({
    enabled: !!koperasiRef && !!anggotaRef,
    queryKey: ["events", koperasiRef, anggotaRef],
    queryFn: async () => {
      const [eventsRes, pesertaRes] = await Promise.all([
        supabase
          .from("event_koperasi")
          .select("*, event_peserta(count)")
          .eq("koperasi_ref", koperasiRef!)
          .order("tanggal_mulai", { ascending: true }),
        supabase.from("event_peserta").select("*").eq("anggota_ref", anggotaRef!),
      ]);
      if (eventsRes.error) throw eventsRes.error;
      if (pesertaRes.error) throw pesertaRes.error;
      return {
        events: (eventsRes.data ?? []) as any[],
        myRegistrations: pesertaRes.data ?? [],
      };
    },
  });
}

function EventsPage() {
  const { user } = useAuth();
  const { data: anggota } = useAnggota(user?.id);
  const { data, isLoading } = useEvents(anggota?.koperasi_ref, anggota?.anggota_ref);
  const queryClient = useQueryClient();
  const [tab, setTab] = useState("mendatang");
  const [error, setError] = useState<string | null>(null);

  const registrationMap = new Map((data?.myRegistrations ?? []).map((r) => [r.event_id, r]));

  const register = useMutation({
    mutationFn: async (eventId: string) => {
      if (!anggota?.anggota_ref) throw new Error("Data anggota tidak ditemukan");
      const { error } = await supabase.from("event_peserta").insert({
        event_id: eventId,
        anggota_ref: anggota.anggota_ref,
        status_pendaftaran: "TERDAFTAR",
      });
      if (error) throw error;
    },
    onSuccess: () => {
      setError(null);
      queryClient.invalidateQueries({ queryKey: ["events"] });
    },
    onError: (err: any) => setError(err?.message ?? "Gagal mendaftar event"),
  });

  const cancelRegistration = useMutation({
    mutationFn: async (pesertaId: string) => {
      const { error } = await supabase.from("event_peserta").delete().eq("peserta_id", pesertaId);
      if (error) throw error;
    },
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["events"] }),
  });

  const now = new Date();
  const events = data?.events ?? [];
  const upcoming = events.filter((e) => new Date(e.tanggal_mulai) >= now);
  const past = events.filter((e) => new Date(e.tanggal_mulai) < now);
  const registered = events.filter((e) => registrationMap.has(e.event_id));

  const listByTab = tab === "mendatang" ? upcoming : tab === "selesai" ? past : registered;

  return (
    <AppShell variant="member">
      <div className="mx-auto max-w-5xl space-y-6">
        <div>
          <h1 className="font-display text-3xl font-semibold">Kegiatan</h1>
          <p className="mt-1 text-sm text-muted-foreground">
            Ikuti event dan kegiatan koperasi untuk mendapatkan badge & poin.
          </p>
        </div>

        <Tabs value={tab} onValueChange={setTab}>
          <TabsList>
            <TabsTrigger value="mendatang">Mendatang ({upcoming.length})</TabsTrigger>
            <TabsTrigger value="terdaftar">Terdaftar ({registered.length})</TabsTrigger>
            <TabsTrigger value="selesai">Selesai ({past.length})</TabsTrigger>
          </TabsList>
        </Tabs>

        {error && (
          <p className="rounded-md bg-destructive/10 px-3 py-2 text-xs text-destructive">{error}</p>
        )}

        <div className="grid gap-4 sm:grid-cols-2">
          {isLoading && <p className="text-sm text-muted-foreground">Memuat event…</p>}
          {!isLoading && listByTab.length === 0 && (
            <Card className="border-dashed border-border/60 sm:col-span-2">
              <CardContent className="p-8 text-center text-sm text-muted-foreground">
                Tidak ada kegiatan di kategori ini.
              </CardContent>
            </Card>
          )}
          {listByTab.map((event) => {
            const myReg = registrationMap.get(event.event_id);
            const participantCount = event.event_peserta?.[0]?.count ?? 0;
            const isFull = event.kuota ? participantCount >= event.kuota : false;
            const isPast = new Date(event.tanggal_mulai) < now;

            return (
              <Card key={event.event_id} className="overflow-hidden border-border/60 shadow-soft">
                {event.foto_event && (
                  <img
                    src={event.foto_event}
                    alt={event.judul}
                    className="h-36 w-full object-cover"
                  />
                )}
                <CardContent className="p-5">
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="font-display text-base font-semibold">{event.judul}</h3>
                    <Badge variant={event.status === "PUBLISHED" ? "default" : "secondary"}>
                      {event.status}
                    </Badge>
                  </div>
                  {event.deskripsi && (
                    <p className="mt-1 line-clamp-2 text-xs text-muted-foreground">{event.deskripsi}</p>
                  )}
                  <div className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                    <div className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5" />
                      {new Date(event.tanggal_mulai).toLocaleDateString("id-ID", {
                        day: "2-digit",
                        month: "long",
                        year: "numeric",
                        hour: "2-digit",
                        minute: "2-digit",
                      })}
                    </div>
                    {event.lokasi && (
                      <div className="flex items-center gap-1.5">
                        <MapPin className="h-3.5 w-3.5" /> {event.lokasi}
                      </div>
                    )}
                    <div className="flex items-center gap-1.5">
                      <Users className="h-3.5 w-3.5" />
                      {participantCount}
                      {event.kuota ? ` / ${event.kuota}` : ""} peserta
                    </div>
                  </div>

                  <div className="mt-4">
                    {myReg ? (
                      <div className="flex items-center justify-between gap-2">
                        <Badge className="gap-1 bg-primary-soft text-primary hover:bg-primary-soft">
                          {myReg.checked_in_pada ? (
                            <>
                              <CheckCircle2 className="h-3 w-3" /> Sudah hadir
                            </>
                          ) : (
                            <>
                              <Clock className="h-3 w-3" /> {myReg.status_pendaftaran}
                            </>
                          )}
                        </Badge>
                        {!isPast && !myReg.checked_in_pada && (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="text-xs text-destructive hover:text-destructive"
                            disabled={cancelRegistration.isPending}
                            onClick={() => cancelRegistration.mutate(myReg.peserta_id)}
                          >
                            Batalkan
                          </Button>
                        )}
                      </div>
                    ) : (
                      <Button
                        className="w-full"
                        size="sm"
                        disabled={isPast || isFull || register.isPending}
                        onClick={() => register.mutate(event.event_id)}
                      >
                        {isPast ? "Sudah berakhir" : isFull ? "Kuota penuh" : "Daftar Sekarang"}
                      </Button>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      </div>
    </AppShell>
  );
}