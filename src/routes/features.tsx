import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  BarChart3,
  BellRing,
  CalendarDays,
  IdCard,
  MessagesSquare,
  ShieldCheck,
  Trophy,
  Vote,
} from "lucide-react";

export const Route = createFileRoute("/features")({
  component: Features,
  head: () => ({
    meta: [
      { title: "Fitur Kopita — Membership, Voting, Reward, Analytics" },
      { name: "description", content: "Delapan fitur inti Kopita: keanggotaan digital, transparansi, voting, komunitas, event, reward, notifikasi, dan analytics." },
    ],
  }),
});

const items = [
  { icon: IdCard, title: "Digital Membership", desc: "Kartu anggota digital dengan QR code, status e-KYC, dan level anggota." },
  { icon: ShieldCheck, title: "Transparency Dashboard", desc: "Simpanan, transaksi, laporan keuangan, dan proyeksi SHU — semuanya terbuka." },
  { icon: Vote, title: "Voting & RAT Online", desc: "Ikut RAT dan polling dari mana saja. Hasil realtime, audit trail lengkap." },
  { icon: MessagesSquare, title: "Community Forum", desc: "Ruang diskusi warga, pengumuman pengurus, dan koordinasi kegiatan." },
  { icon: CalendarDays, title: "Events & Attendance", desc: "Daftar kegiatan, kehadiran otomatis, dan pengingat langsung ke HP." },
  { icon: Trophy, title: "Rewards & Gamification", desc: "Misi harian, badge, leaderboard, dan voucher UMKM lokal." },
  { icon: BellRing, title: "Realtime Notifications", desc: "Voting dibuka, SHU dibagikan, event baru — anggota selalu terupdate." },
  { icon: BarChart3, title: "Admin Analytics", desc: "KPI engagement, trust score, growth, dan top members untuk pengurus." },
];

function Features() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="bg-hero-gradient">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <Badge variant="secondary" className="mb-4">Fitur</Badge>
          <h1 className="text-balance font-display text-5xl font-semibold sm:text-6xl">
            Delapan fondasi, satu koperasi yang hidup.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Setiap fitur Kopita dirancang untuk satu tujuan sederhana: memudahkan anggota
            berpartisipasi, dan membantu pengurus mengambil keputusan berbasis data.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          {items.map((it) => (
            <Card key={it.title} className="group border-border/60 shadow-soft transition-all hover:-translate-y-1 hover:shadow-soft-lg">
              <CardContent className="p-6">
                <div className="mb-5 flex h-12 w-12 items-center justify-center rounded-2xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
                  <it.icon className="h-6 w-6" />
                </div>
                <h3 className="font-display text-xl font-semibold">{it.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{it.desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>
      <SiteFooter />
    </div>
  );
}
