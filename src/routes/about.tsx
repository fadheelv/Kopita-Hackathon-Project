import { createFileRoute } from "@tanstack/react-router";
import { SiteHeader } from "@/components/site-header";
import { SiteFooter } from "@/components/site-footer";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Compass, Heart, Target } from "lucide-react";

export const Route = createFileRoute("/about")({
  component: About,
  head: () => ({
    meta: [
      { title: "Tentang Kopita — Membangun Kepercayaan Digital Koperasi Desa" },
      { name: "description", content: "Kopita adalah platform kepercayaan digital pelengkap SIMKOPDES yang menghubungkan warga desa dengan koperasi mereka." },
    ],
  }),
});

function About() {
  return (
    <div className="min-h-screen bg-background">
      <SiteHeader />
      <section className="bg-hero-gradient">
        <div className="mx-auto max-w-4xl px-4 py-24 text-center sm:px-6 lg:px-8">
          <Badge variant="secondary" className="mb-4">Tentang Kami</Badge>
          <h1 className="text-balance font-display text-5xl font-semibold sm:text-6xl">
            Koperasi desa yang <span className="text-primary">dipercaya kembali</span> oleh warganya.
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-muted-foreground">
            Kopita hadir untuk mengembalikan semangat gotong-royong koperasi desa lewat teknologi
            yang mengedepankan transparansi, partisipasi, dan penghargaan bagi anggota aktif.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-20 sm:px-6 lg:px-8">
        <div className="grid gap-8 md:grid-cols-3">
          {[
            { icon: Compass, title: "Visi", body: "Setiap desa di Indonesia memiliki koperasi yang aktif, transparan, dan menjadi jantung ekonomi warganya." },
            { icon: Target, title: "Misi", body: "Menyederhanakan keanggotaan, membuka data keuangan, dan memberi ruang partisipasi bagi setiap anggota." },
            { icon: Heart, title: "Nilai", body: "Gotong-royong, keterbukaan, keadilan bagi hasil, dan penghargaan atas kontribusi setiap anggota." },
          ].map((v) => (
            <Card key={v.title} className="border-border/60 shadow-soft">
              <CardContent className="p-8">
                <v.icon className="h-8 w-8 text-primary" />
                <h3 className="mt-5 font-display text-2xl font-semibold">{v.title}</h3>
                <p className="mt-3 text-muted-foreground">{v.body}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <section className="border-y border-border/60 bg-card">
        <div className="mx-auto grid max-w-6xl gap-12 px-4 py-20 sm:px-6 lg:grid-cols-2 lg:px-8">
          <div>
            <Badge variant="secondary" className="mb-4">Bagaimana Kopita Bekerja</Badge>
            <h2 className="font-display text-4xl font-semibold">Empat langkah, satu koperasi yang hidup.</h2>
          </div>
          <ol className="space-y-6">
            {[
              ["Daftar & Verifikasi", "Warga membuat akun, unggah KTP untuk e-KYC, dan memilih koperasi desanya."],
              ["Aktif Berpartisipasi", "Ikut voting RAT, hadiri kegiatan, dan pantau simpanan serta SHU real-time."],
              ["Kumpulkan Reward", "Setiap partisipasi menambah poin, badge, dan level anggota."],
              ["Koperasi Berkembang", "Pengurus mendapat data yang membantu keputusan lebih baik."],
            ].map(([t, d], i) => (
              <li key={t} className="flex gap-4">
                <div className="flex h-10 w-10 flex-shrink-0 items-center justify-center rounded-full bg-primary font-display text-lg font-semibold text-primary-foreground">
                  {i + 1}
                </div>
                <div>
                  <div className="font-display text-lg font-semibold">{t}</div>
                  <p className="mt-1 text-muted-foreground">{d}</p>
                </div>
              </li>
            ))}
          </ol>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
        <Badge variant="secondary" className="mb-4">Hubungan dengan SIMKOPDES</Badge>
        <h2 className="font-display text-4xl font-semibold">Bukan pengganti — kami adalah lapisan partisipasi.</h2>
        <p className="mt-6 text-lg text-muted-foreground">
          SIMKOPDES sudah baik dalam sisi administrasi dan pelaporan pengurus. Kopita melengkapi dari
          sisi warga: keanggotaan mudah, transparansi, komunitas, dan reward. Data mengalir dua arah,
          sehingga pengurus tetap satu sumber kebenaran, dan anggota tetap terlibat aktif.
        </p>
      </section>
      <SiteFooter />
    </div>
  );
}
