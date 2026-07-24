import { cn } from "@/lib/utils";

export function KopitaLogo({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-2", className)}>
      <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-primary text-primary-foreground shadow-soft">
        <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M12 3c3.5 3 5 6 5 9a5 5 0 1 1-10 0c0-3 1.5-6 5-9z" />
          <path d="M12 21v-6" />
        </svg>
        <span className="absolute -right-1 -top-1 h-2.5 w-2.5 rounded-full bg-gold ring-2 ring-background" />
      </div>
      <div className="flex flex-col leading-none">
        <span className="font-display text-lg font-semibold tracking-tight text-foreground">Kopita</span>
        <span className="text-[10px] font-medium uppercase tracking-[0.15em] text-muted-foreground">Koperasi Kita</span>
      </div>
    </div>
  );
}
