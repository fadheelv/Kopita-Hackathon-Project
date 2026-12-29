import { useEffect } from "react";
import { createFileRoute, Link } from "@tanstack/react-router";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import {
 ArrowRight,
 BadgeCheck,
 BarChart3,
 Coins,
 HandshakeIcon,
 ShieldCheck,
 Sparkles,
 Trophy,
 Users,
 Vote,
} from "lucide-react";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { supabase } from "@/integrations/supabase/client";
import { IS_DEMO } from "@/demo/config";
import { compactNumber } from "@/lib/format";


export const Route = createFileRoute("/")({
 component: Home,
 head: () => ({
   meta: [
     { title: "Kopita — Platform Kepercayaan & Partisipasi Koperasi Desa" },
     {
       name: "description",
       content:
         "Kopita membantu warga desa lebih mudah bergabung, memantau, dan berpartisipasi di koperasi mereka — dengan transparansi penuh dan reward.",
     },
   ],
 }),
});


// ---------------------------------------------------------------------
// STATS — sekarang diambil dari skema Supabase yang baru:
//   - profil_koperasi          -> jumlah koperasi aktif
//   - anggota_koperasi         -> jumlah anggota terdaftar (Approved)
//   - event_koperasi           -> jumlah kegiatan
//   - anggota_trust_score      -> rata-rata Trust Score (skor terbaru/anggota)
// ---------------------------------------------------------------------
type PublicStats = {
 cooperatives: number;
 members: number;
 events: number;
 trust: number;
};


async function fetchPublicStats(): Promise<PublicStats> {
 const [koperasiRes, anggotaRes, eventRes, trustRes] = await Promise.all([
   supabase.from("profil_koperasi").select("koperasi_ref", { count: "exact", head: true }),
   supabase
     .from("anggota_koperasi")
     .select("anggota_ref", { count: "exact", head: true })
     .eq("status_keanggotaan", "Approved"),
   supabase.from("event_koperasi").select("event_id", { count: "exact", head: true }),
   supabase
     .from("anggota_trust_score")
     .select("anggota_ref, skor, periode")
     .order("periode", { ascending: false }),
 ]);


 // Ambil skor Trust Score TERBARU per anggota (data historis per periode),
 // baru dirata-ratakan lintas anggota.
 const latestScorePerAnggota = new Map<string, number>();
 for (const row of trustRes.data ?? []) {
   if (!latestScorePerAnggota.has(row.anggota_ref)) {
     latestScorePerAnggota.set(row.anggota_ref, row.skor);
   }
 }
 const scores = Array.from(latestScorePerAnggota.values());
 const trustAvg = scores.length
   ? Math.round(scores.reduce((sum, s) => sum + s, 0) / scores.length)
   : 0;


 return {
   cooperatives: koperasiRes.count ?? 0,
   members: anggotaRes.count ?? 0,
   events: eventRes.count ?? 0,
   trust: trustAvg,
 };
}


function useStats() {
 const queryClient = useQueryClient();


 // Realtime: begitu ada perubahan di tabel-tabel terkait, query di-refetch
 // otomatis lewat Supabase Realtime (postgres_changes), jadi angka di
 // landing page selalu sinkron dengan data Supabase tanpa perlu refresh.
 useEffect(() => {
   const channel = supabase
     .channel("public-stats-realtime")
     .on(
       "postgres_changes",
       { event: "*", schema: "public", table: "profil_koperasi" },
       () => queryClient.invalidateQueries({ queryKey: ["public-stats"] }),
     )
     .on(
       "postgres_changes",
       { event: "*", schema: "public", table: "anggota_koperasi" },
       () => queryClient.invalidateQueries({ queryKey: ["public-stats"] }),
     )
     .on(
       "postgres_changes",
       { event: "*", schema: "public", table: "event_koperasi" },
       () => queryClient.invalidateQueries({ queryKey: ["public-stats"] }),
     )
     .on(
       "postgres_changes",
       { event: "*", schema: "public", table: "anggota_trust_score" },
       () => queryClient.invalidateQueries({ queryKey: ["public-stats"] }),
     )
     .subscribe();


   return () => {
     supabase.removeChannel(channel);
   };
 }, [queryClient]);


 return useQuery({
   queryKey: ["public-stats"],
   queryFn: fetchPublicStats,
 });
}


function Home() {
 const { data: stats } = useStats();
 return (
   <div className="min-h-screen bg-background">
     <SiteHeader />
     <Hero />
     <StatsBand stats={stats} />
     <Benefits />
     <DashboardPreview />
     {/* The quotes and partner names are placeholders, so the public demo leaves them out. */}
     {!IS_DEMO && <Testimonials />}
     {!IS_DEMO && <PartnerBand />}
     <CTA />
     <SiteFooter />
   </div>
 );
}


function Hero() {
 return (
   <section className="bg-hero-gradient relative overflow-hidden">
     <div className="mx-auto grid max-w-7xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-28">
       <div className="flex flex-col justify-center">
         <Badge variant="secondary" className="mb-6 w-fit gap-1 border border-primary/20 bg-primary-soft text-primary">
           <Sparkles className="h-3.5 w-3.5" /> Digital Trust Platform untuk Koperasi Desa
         </Badge>
         <h1 className="text-balance font-display text-5xl font-semibold leading-[1.05] text-foreground sm:text-6xl">
           Koperasi desa yang <span className="text-primary">terpercaya</span>, transparan, dan{" "}
           <span className="italic text-gold">hidup</span> lagi.
         </h1>
         <p className="mt-6 max-w-xl text-lg leading-relaxed text-muted-foreground">
           Kopita adalah lapisan partisipasi digital yang menghubungkan warga dengan koperasi
           mereka — mulai dari pendaftaran, voting RAT, laporan keuangan, hingga reward untuk
           anggota aktif. Melengkapi SIMKOPDES, bukan menggantikan.
         </p>
         <div className="mt-8 flex flex-wrap gap-3">
           <Button asChild size="lg" className="h-12 rounded-xl px-6 shadow-soft">
             <Link to="/auth" search={{ mode: "register" }}>
               Daftar Gratis <ArrowRight className="ml-1.5 h-4 w-4" />
             </Link>
           </Button>
           <Button asChild size="lg" variant="outline" className="h-12 rounded-xl px-6">
             <Link to="/features">Jelajahi Fitur</Link>
           </Button>
         </div>
         <div className="mt-8 flex items-center gap-6 text-sm text-muted-foreground">
           <div className="flex items-center gap-2"><ShieldCheck className="h-4 w-4 text-primary" /> e-KYC & RLS aman</div>
           <div className="flex items-center gap-2"><BadgeCheck className="h-4 w-4 text-primary" /> Kompatibel SIMKOPDES</div>
         </div>
       </div>
       <HeroPreviewCard />
     </div>
   </section>
 );
}


// ---------------------------------------------------------------------
// Preview "Digital Member Card" di Hero.
// Ini adalah contoh tampilan (belum ada user login di landing page),
// jadi diambil dari SATU anggota contoh di database (bukan hardcode lagi)
// supaya tetap terhubung ke Supabase & merefleksikan data nyata.
// Kalau tidak ada data, fallback ke placeholder generik.
// ---------------------------------------------------------------------
function useHeroPreview() {
 return useQuery({
   queryKey: ["hero-preview-member"],
   queryFn: async () => {
     const { data: anggota } = await supabase
       .from("anggota_koperasi")
       .select("anggota_ref, nama, koperasi_ref")
       .eq("status_keanggotaan", "Approved")
       .order("dibuat_pada", { ascending: true })
       .limit(1)
       .maybeSingle();


     if (!anggota) return null;


     const [{ data: profil }, { data: trust }, { data: badge }, { data: poinLog }, { data: simpanan }] =
       await Promise.all([
         supabase
           .from("profil_koperasi")
           .select("nama_koperasi")
           .eq("koperasi_ref", anggota.koperasi_ref)
           .maybeSingle(),
         supabase
           .from("anggota_trust_score")
           .select("skor")
           .eq("anggota_ref", anggota.anggota_ref)
           .order("periode", { ascending: false })
           .limit(1)
           .maybeSingle(),
         supabase
           .from("anggota_badge")
           .select("gamifikasi_badge(nama_badge, urutan_level)")
           .eq("anggota_ref", anggota.anggota_ref)
           .order("diperoleh_pada", { ascending: false })
           .limit(1)
           .maybeSingle(),
         supabase.from("anggota_poin_log").select("jumlah_poin").eq("anggota_ref", anggota.anggota_ref),
         supabase
           .from("simpanan_anggota")
           .select("jumlah_simpanan")
           .eq("anggota_ref", anggota.anggota_ref)
           .eq("status", "PAID"),
       ]);


     const poinTotal = (poinLog ?? []).reduce((sum, p) => sum + p.jumlah_poin, 0);
     const simpananTotal = (simpanan ?? []).reduce((sum, s) => sum + Number(s.jumlah_simpanan ?? 0), 0);


     return {
       nama: anggota.nama ?? "Anggota Kopita",
       koperasi: profil?.nama_koperasi ?? "Koperasi Mitra",
       levelBadge: (badge as any)?.gamifikasi_badge?.nama_badge ?? "New Member",
       trust: trust?.skor ?? 0,
       poin: poinTotal,
       simpanan: simpananTotal,
     };
   },
 });
}


function HeroPreviewCard() {
 const { data: preview } = useHeroPreview();


 const nama = preview?.nama ?? "Anggota Kopita";
 const koperasi = preview?.koperasi ?? "Koperasi Mitra";
 const level = preview?.levelBadge ?? "New Member";
 const trust = preview?.trust ?? 0;
 const poin = preview?.poin ?? 0;
 const simpanan = preview?.simpanan ?? 0;


 return (
   <div className="relative">
     <div className="absolute -inset-6 rounded-[2rem] bg-gradient-to-tr from-primary/10 via-transparent to-gold/20 blur-2xl" />
     <div className="relative rounded-3xl border border-border/60 bg-card p-6 shadow-soft-lg">
       <div className="mb-4 flex items-center justify-between">
         <div className="flex items-center gap-2">
           <div className="h-2 w-2 rounded-full bg-destructive/70" />
           <div className="h-2 w-2 rounded-full bg-gold" />
           <div className="h-2 w-2 rounded-full bg-success" />
         </div>
         <span className="text-xs text-muted-foreground">kopita.id/dashboard</span>
       </div>
       <div className="rounded-2xl bg-primary p-6 text-primary-foreground shadow-soft">
         <div className="flex items-start justify-between">
           <div>
             <p className="text-xs uppercase tracking-widest opacity-70">Digital Member Card</p>
             <p className="mt-2 font-display text-2xl">{nama}</p>
             <p className="text-sm opacity-80">{koperasi} · {level}</p>
           </div>
           <Trophy className="h-6 w-6 text-gold" />
         </div>
         <div className="mt-6 grid grid-cols-3 gap-3 text-xs">
           <div><div className="opacity-70">Trust</div><div className="text-lg font-semibold">{trust}</div></div>
           <div><div className="opacity-70">Poin</div><div className="text-lg font-semibold">{compactNumber(poin)}</div></div>
           <div><div className="opacity-70">Simpanan</div><div className="text-lg font-semibold">Rp{compactNumber(simpanan)}</div></div>
         </div>
       </div>
       <div className="mt-4 grid grid-cols-2 gap-3">
         <MiniCard label="Simpanan" value={`Rp ${simpanan.toLocaleString("id-ID")}`} trend="Live" icon={<Coins className="h-4 w-4" />} />
         <MiniCard label="Trust Score" value={`${trust} / 100`} trend="Live" icon={<Users className="h-4 w-4" />} />
       </div>
     </div>
   </div>
 );
}


function MiniCard({ label, value, trend, icon }: { label: string; value: string; trend: string; icon: React.ReactNode }) {
 return (
   <div className="rounded-xl border border-border/60 bg-background/60 p-4">
     <div className="flex items-center justify-between text-xs text-muted-foreground">
       <span className="flex items-center gap-1.5">{icon} {label}</span>
       <span className="font-medium text-success">{trend}</span>
     </div>
     <div className="mt-1 font-display text-lg font-semibold">{value}</div>
   </div>
 );
}


function StatsBand({ stats }: { stats?: { cooperatives: number; members: number; events: number; trust: number } }) {
 const items = [
   { label: "Koperasi Aktif", value: compactNumber(stats?.cooperatives ?? 0) },
   { label: "Anggota Terdaftar", value: compactNumber(stats?.members ?? 0) },
   { label: "Kegiatan Bulan Ini", value: compactNumber(stats?.events ?? 0) },
   { label: "Rata-rata Trust Score", value: `${stats?.trust ?? 0}/100` },
 ];
 return (
   <section className="border-y border-border/60 bg-card">
     <div className="mx-auto grid max-w-7xl grid-cols-2 gap-8 px-4 py-10 sm:px-6 md:grid-cols-4 lg:px-8">
       {items.map((i) => (
         <div key={i.label}>
           <div className="font-display text-3xl font-semibold text-foreground">{i.value}</div>
           <div className="mt-1 text-sm text-muted-foreground">{i.label}</div>
         </div>
       ))}
     </div>
   </section>
 );
}


function Benefits() {
 const items = [
   { icon: HandshakeIcon, title: "Keanggotaan Mudah", desc: "Daftar dan verifikasi e-KYC dalam hitungan menit — tanpa antre di kantor koperasi." },
   { icon: ShieldCheck, title: "Transparansi Penuh", desc: "Setiap rupiah, setiap SHU, setiap keputusan RAT — dapat dilihat anggota kapan saja." },
   { icon: Users, title: "Komunitas Hidup", desc: "Forum warga, pengumuman, dan kegiatan gotong-royong dalam satu ruang digital." },
   { icon: Trophy, title: "Reward Partisipasi", desc: "Misi harian, badge, dan voucher UMKM lokal untuk anggota yang aktif." },
 ];
 return (
   <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
     <div className="mx-auto max-w-2xl text-center">
       <Badge variant="secondary" className="mb-4">Kenapa Kopita</Badge>
       <h2 className="text-balance font-display text-4xl font-semibold text-foreground sm:text-5xl">
         Dibangun untuk kepercayaan, bukan sekadar administrasi.
       </h2>
       <p className="mt-4 text-muted-foreground">
         Empat manfaat inti yang membuat koperasi desa kembali menjadi jantung ekonomi warga.
       </p>
     </div>
     <div className="mt-14 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
       {items.map((it) => (
         <Card key={it.title} className="group border-border/60 shadow-soft transition-all hover:-translate-y-1 hover:shadow-soft-lg">
           <CardContent className="p-6">
             <div className="mb-5 flex h-11 w-11 items-center justify-center rounded-xl bg-primary-soft text-primary transition-colors group-hover:bg-primary group-hover:text-primary-foreground">
               <it.icon className="h-5 w-5" />
             </div>
             <h3 className="font-display text-lg font-semibold">{it.title}</h3>
             <p className="mt-2 text-sm leading-relaxed text-muted-foreground">{it.desc}</p>
           </CardContent>
         </Card>
       ))}
     </div>
   </section>
 );
}


// ---------------------------------------------------------------------
// Preview panel Admin/Pengurus — sekarang mengambil data agregat dari
// rat_koperasi (SHU YTD), voting_polling (voting aktif), dan
// anggota_koperasi (anggota baru bulan berjalan) untuk 1 contoh koperasi.
// ---------------------------------------------------------------------
function useAdminPreview() {
 return useQuery({
   queryKey: ["admin-preview"],
   queryFn: async () => {
     // Ambil koperasi contoh (yang pertama terdaftar) sebagai representasi.
     const { data: koperasi } = await supabase
       .from("referensi_koperasi_wilayah")
       .select("koperasi_ref")
       .order("dibuat_pada", { ascending: true })
       .limit(1)
       .maybeSingle();


     if (!koperasi) return null;


     const startOfMonth = new Date();
     startOfMonth.setDate(1);
     startOfMonth.setHours(0, 0, 0, 0);


     const [{ count: votingAktif }, { count: anggotaBaru }, { data: ratRows }] = await Promise.all([
       supabase
         .from("voting_polling")
         .select("voting_id", { count: "exact", head: true })
         .eq("koperasi_ref", koperasi.koperasi_ref)
         .eq("status", "ACTIVE"),
       supabase
         .from("anggota_koperasi")
         .select("anggota_ref", { count: "exact", head: true })
         .eq("koperasi_ref", koperasi.koperasi_ref)
         .gte("tanggal_terdaftar", startOfMonth.toISOString().slice(0, 10)),
       supabase
         .from("rat_koperasi")
         .select("laporan_hasil_usaha")
         .eq("koperasi_ref", koperasi.koperasi_ref),
     ]);


     const shuYtd = (ratRows ?? []).reduce((sum, r) => {
       const shu = (r.laporan_hasil_usaha as { shu?: number } | null)?.shu ?? 0;
       return sum + shu;
     }, 0);


     return {
       votingAktif: votingAktif ?? 0,
       anggotaBaru: anggotaBaru ?? 0,
       shuYtd,
     };
   },
 });
}


function DashboardPreview() {
 const { data: adminStats } = useAdminPreview();


 return (
   <section className="border-y border-border/60 bg-primary-soft/40">
     <div className="mx-auto grid max-w-7xl gap-12 px-4 py-24 sm:px-6 lg:grid-cols-2 lg:px-8">
       <div className="flex flex-col justify-center">
         <Badge className="mb-4 w-fit bg-gold text-gold-foreground hover:bg-gold/90">Untuk Pengurus</Badge>
         <h2 className="font-display text-4xl font-semibold text-foreground sm:text-5xl">
           Keputusan berbasis data, bukan asumsi.
         </h2>
         <p className="mt-4 text-lg text-muted-foreground">
           Dashboard admin memberi Anda KPI real-time — engagement, participation, growth, health
           score, dan top anggota aktif — semua dalam satu layar.
         </p>
         <ul className="mt-6 space-y-3 text-sm">
           {[
             "Realtime participation & voting analytics",
             "Approve e-KYC dan keanggotaan dalam 1 klik",
             "Laporan keuangan & partisipasi siap ekspor",
           ].map((t) => (
             <li key={t} className="flex items-start gap-3">
               <BadgeCheck className="mt-0.5 h-5 w-5 flex-shrink-0 text-primary" />
               <span>{t}</span>
             </li>
           ))}
         </ul>
       </div>
       <div className="rounded-3xl border border-border/60 bg-card p-6 shadow-soft-lg">
         <div className="mb-4 flex items-center justify-between text-sm">
           <div>
             <div className="font-display text-lg font-semibold">Kesehatan Koperasi</div>
             <div className="text-xs text-muted-foreground">Update tiap 5 menit</div>
           </div>
           <Badge className="bg-success/15 text-success hover:bg-success/15">Live</Badge>
         </div>
         <div className="space-y-4">
           <BarLine label="Partisipasi Voting" value={82} />
           <BarLine label="Aktivitas Forum" value={64} />
           <BarLine label="Kehadiran Event" value={91} />
           <BarLine label="Growth Anggota" value={48} />
         </div>
         <div className="mt-6 grid grid-cols-3 gap-3">
           <StatBox icon={<Vote className="h-4 w-4" />} label="Voting Aktif" value={`${adminStats?.votingAktif ?? 0}`} />
           <StatBox icon={<Users className="h-4 w-4" />} label="Anggota Baru" value={`+${adminStats?.anggotaBaru ?? 0}`} />
           <StatBox icon={<BarChart3 className="h-4 w-4" />} label="SHU YTD" value={`Rp ${compactNumber(adminStats?.shuYtd ?? 0)}`} />
         </div>
       </div>
     </div>
   </section>
 );
}


function BarLine({ label, value }: { label: string; value: number }) {
 return (
   <div>
     <div className="mb-1.5 flex justify-between text-xs">
       <span className="text-muted-foreground">{label}</span>
       <span className="font-semibold">{value}%</span>
     </div>
     <div className="h-2 overflow-hidden rounded-full bg-muted">
       <div className="h-full rounded-full bg-gradient-to-r from-primary to-gold" style={{ width: `${value}%` }} />
     </div>
   </div>
 );
}


function StatBox({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
 return (
   <div className="rounded-xl border border-border/60 bg-background/60 p-3">
     <div className="flex items-center gap-1.5 text-xs text-muted-foreground">{icon} {label}</div>
     <div className="mt-1 font-display text-lg font-semibold">{value}</div>
   </div>
 );
}


function Testimonials() {
 // Konten testimoni tetap statis (bukan data transaksional dari skema),
 // sesuai isi asli halaman marketing.
 const items = [
   { name: "Pak Wayan", role: "Ketua Koperasi Merta Sari, Bali", quote: "Sejak pakai Kopita, kehadiran RAT naik 3x. Warga bisa lihat laporan langsung dari HP." },
   { name: "Ibu Rina", role: "Anggota, Desa Sukamaju", quote: "Daftar cuma butuh 5 menit. Sekarang saya tahu SHU saya bulan ini, dan bisa vote dari rumah." },
   { name: "Dinas Koperasi Kab. Bandung", role: "Mitra Pilot", quote: "Kopita melengkapi SIMKOPDES kami — sisi warga jadi hidup dan terlacak." },
 ];
 return (
   <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
     <div className="mx-auto max-w-2xl text-center">
       <Badge variant="secondary" className="mb-4">Suara Pengguna</Badge>
       <h2 className="font-display text-4xl font-semibold text-foreground sm:text-5xl">Dipercaya oleh desa &amp; pengurus.</h2>
     </div>
     <div className="mt-14 grid gap-6 md:grid-cols-3">
       {items.map((t) => (
         <Card key={t.name} className="border-border/60 shadow-soft">
           <CardContent className="p-6">
             <p className="font-display text-lg italic leading-relaxed text-foreground">"{t.quote}"</p>
             <div className="mt-6 border-t border-border/60 pt-4">
               <div className="font-semibold text-foreground">{t.name}</div>
               <div className="text-sm text-muted-foreground">{t.role}</div>
             </div>
           </CardContent>
         </Card>
       ))}
     </div>
   </section>
 );
}


function PartnerBand() {
 return (
   <section className="border-y border-border/60 bg-card">
     <div className="mx-auto flex max-w-7xl flex-col items-center gap-4 px-4 py-10 text-center sm:px-6 lg:px-8">
       <p className="text-xs uppercase tracking-widest text-muted-foreground">Mitra Ekosistem</p>
       <div className="flex flex-wrap items-center justify-center gap-x-10 gap-y-4 font-display text-xl text-muted-foreground">
         <span>SIMKOPDES</span>
         <span className="text-border">•</span>
         <span>Kementerian Koperasi</span>
         <span className="text-border">•</span>
         <span>Dinas Desa</span>
         <span className="text-border">•</span>
         <span>UMKM Lokal</span>
       </div>
     </div>
   </section>
 );
}


function CTA() {
 return (
   <section className="mx-auto max-w-7xl px-4 py-24 sm:px-6 lg:px-8">
     <div className="relative overflow-hidden rounded-3xl bg-primary px-8 py-16 text-primary-foreground shadow-soft-lg sm:px-16">
       <div className="absolute -right-24 -top-24 h-72 w-72 rounded-full bg-gold/30 blur-3xl" />
       <div className="relative max-w-2xl">
         <h2 className="font-display text-4xl font-semibold sm:text-5xl">Siap membangkitkan koperasi desa Anda?</h2>
         <p className="mt-4 text-lg opacity-90">
           Gratis untuk anggota. Onboarding koperasi hanya 1 hari kerja.
         </p>
         <div className="mt-8 flex flex-wrap gap-3">
           <Button asChild size="lg" variant="secondary" className="h-12 rounded-xl bg-gold text-gold-foreground hover:bg-gold/90">
             <Link to="/auth" search={{ mode: "register" }}>Daftar Sekarang</Link>
           </Button>
           <Button asChild size="lg" variant="outline" className="h-12 rounded-xl border-primary-foreground/30 bg-transparent text-primary-foreground hover:bg-primary-foreground/10">
             <Link to="/about">Pelajari Kopita</Link>
           </Button>
         </div>
       </div>
     </div>
   </section>
 );
}

