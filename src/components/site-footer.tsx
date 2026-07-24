import { Link } from "@tanstack/react-router";
import { KopitaLogo } from "./kopita-logo";

export function SiteFooter() {
  return (
    <footer className="border-t border-border/60 bg-card">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 lg:grid-cols-4 lg:px-8">
        <div className="lg:col-span-2">
          <KopitaLogo />
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Platform kepercayaan digital yang menghubungkan warga dengan koperasi desa —
            transparansi, partisipasi, dan reward dalam satu tempat.
          </p>
          <p className="mt-6 text-xs text-muted-foreground">
            Kompatibel &amp; melengkapi <span className="font-medium text-foreground">SIMKOPDES</span>.
          </p>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Produk</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/features" className="hover:text-foreground">Fitur</Link></li>
            <li><Link to="/community" className="hover:text-foreground">Komunitas</Link></li>
            <li><Link to="/faq" className="hover:text-foreground">FAQ</Link></li>
          </ul>
        </div>
        <div>
          <h4 className="mb-3 text-sm font-semibold text-foreground">Kopita</h4>
          <ul className="space-y-2 text-sm text-muted-foreground">
            <li><Link to="/about" className="hover:text-foreground">Tentang Kami</Link></li>
            <li><Link to="/auth" search={{ mode: "register" }} className="hover:text-foreground">Daftar</Link></li>
            <li><Link to="/auth" search={{ mode: "login" }} className="hover:text-foreground">Masuk</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/60 py-6 text-center text-xs text-muted-foreground">
        © {new Date().getFullYear()} Kopita — Koperasi Kita. Dibuat untuk desa Indonesia.
      </div>
    </footer>
  );
}
