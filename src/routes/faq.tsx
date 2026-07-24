import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Badge } from "@/components/ui/badge";
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from "@/components/ui/accordion";

export const Route = createFileRoute("/faq")({
  component: FAQ,
  head: () => ({
    meta: [
      { title: "FAQ Kopita — Pertanyaan Umum Anggota & Pengurus Koperasi" },
      { name: "description", content: "Jawaban atas pertanyaan umum seputar Kopita: pendaftaran, keanggotaan, SHU, voting, dan reward." },
    ],
  }),
});

const groups: { title: string; items: { q: string; a: string }[] }[] = [
  {
    title: "Pendaftaran & Keanggotaan",
    items: [
      { q: "Apakah Kopita berbayar?", a: "Gratis untuk semua warga. Onboarding koperasi juga gratis untuk pilot desa." },
      { q: "Bagaimana proses e-KYC?", a: "Cukup unggah foto KTP dan selfie. Verifikasi oleh pengurus koperasi biasanya <24 jam." },
      { q: "Apakah data KTP saya aman?", a: "Ya. Semua file KTP disimpan di penyimpanan pribadi dengan enkripsi dan aturan akses ketat (RLS)." },
    ],
  },
  {
    title: "SHU & Keuangan",
    items: [
      { q: "Kapan SHU dibagikan?", a: "SHU dibagikan setelah RAT tahunan. Proyeksi bulanan tetap dapat dilihat di dashboard anggota." },
      { q: "Bisakah saya menabung lewat Kopita?", a: "Simpanan tetap dicatat oleh pengurus, dan Kopita menampilkannya transparan ke anggota." },
    ],
  },
  {
    title: "Voting & RAT",
    items: [
      { q: "Apakah suara saya rahasia?", a: "Ya. Suara Anda dienkripsi dan tidak dapat dilihat pengurus per individu — hanya agregat." },
      { q: "Bagaimana jika saya tidak sempat hadir RAT?", a: "Semua voting RAT dapat dilakukan online dalam jendela waktu yang ditentukan." },
    ],
  },
  {
    title: "Reward & Komunitas",
    items: [
      { q: "Bagaimana cara mendapat poin?", a: "Ikut voting, hadiri event, berpartisipasi di forum, dan selesaikan misi harian." },
      { q: "Bisa ditukar apa saja?", a: "Voucher UMKM lokal, merchandise koperasi, dan diskon layanan mitra desa." },
    ],
  },
];

function FAQ() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="bg-hero-gradient">
        <div className="mx-auto max-w-3xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <Badge variant="secondary" className="mb-4">FAQ</Badge>
          <h1 className="text-balance font-display text-5xl font-semibold sm:text-6xl">Pertanyaan yang sering ditanyakan.</h1>
        </div>
      </section>

      <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6 lg:px-8">
        {groups.map((g) => (
          <div key={g.title} className="mb-10">
            <h2 className="mb-3 font-display text-2xl font-semibold">{g.title}</h2>
            <Accordion type="single" collapsible className="rounded-2xl border border-border/60 bg-card px-4">
              {g.items.map((it, i) => (
                <AccordionItem key={it.q} value={`${g.title}-${i}`} className="border-border/60">
                  <AccordionTrigger className="text-left">{it.q}</AccordionTrigger>
                  <AccordionContent className="text-muted-foreground">{it.a}</AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        ))}
      </section>
      <SiteFooter />
    </div>
  );
}
