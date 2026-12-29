import { Link, useNavigate, useRouterState } from "@tanstack/react-router";
import { type ReactNode } from "react";
import {
  Bell,
  Building2,
  CalendarDays,
  FileBarChart2,
  Gauge,
  LayoutDashboard,
  LogOut,
  MessagesSquare,
  Settings,
  Trophy,
  UserRound,
  Users,
  Wallet,
} from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { KopitaLogo } from "./kopita-logo";
import { cn } from "@/lib/utils";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/hooks/use-auth";
import { initials } from "@/lib/format";
import { useQueryClient } from "@tanstack/react-query";

type NavItem = { to: string; label: string; icon: React.ComponentType<{ className?: string }> };

const memberNav: NavItem[] = [
  { to: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
  { to: "/cooperative", label: "Koperasi Saya", icon: Building2 },
  { to: "/forum", label: "Komunitas", icon: MessagesSquare },
  { to: "/events-me", label: "Kegiatan", icon: CalendarDays },
  { to: "/rewards", label: "Reward", icon: Trophy },
  { to: "/profile", label: "Profil", icon: UserRound },
];

const adminNav: NavItem[] = [
  { to: "/admin", label: "Dashboard", icon: Gauge },
  { to: "/admin-members", label: "Anggota", icon: Users },
  { to: "/admin-transactions", label: "Transaksi", icon: Wallet },
  { to: "/admin-reports", label: "Laporan", icon: FileBarChart2 },
  { to: "/admin-settings", label: "Pengaturan", icon: Settings },
];

export function AppShell({ children, variant }: { children: ReactNode; variant: "member" | "admin" }) {
  const nav = variant === "admin" ? adminNav : memberNav;
  const path = useRouterState({ select: (s) => s.location.pathname });
  const { user } = useAuth();
  const navigate = useNavigate();
  const queryClient = useQueryClient();

  // Tabel notifications sudah tidak ada di schema baru — fitur unread badge dinonaktifkan
  // TODO: aktifkan kembali saat tabel notifikasi tersedia di schema baru
  const unread = 0;

  const signOut = async () => {
    await queryClient.cancelQueries();
    queryClient.clear();
    await supabase.auth.signOut();
    navigate({ to: "/auth", search: { mode: "login" }, replace: true });
  };

  const name = user?.user_metadata?.full_name ?? user?.email?.split("@")[0] ?? "Anggota";

  return (
    <div className="flex min-h-screen bg-muted/30">
      <aside className="sticky top-0 hidden h-screen w-64 flex-col border-r border-border/60 bg-sidebar lg:flex">
        <div className="p-5">
          <Link to="/"><KopitaLogo /></Link>
        </div>
        <nav className="flex-1 space-y-0.5 px-3">
          {nav.map((n) => {
            const active = path === n.to || (n.to !== "/" && path.startsWith(n.to + "/"));
            return (
              <Link
                key={n.to}
                to={n.to}
                className={cn(
                  "flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors",
                  active
                    ? "bg-sidebar-primary text-sidebar-primary-foreground shadow-soft"
                    : "text-sidebar-foreground/80 hover:bg-sidebar-accent hover:text-sidebar-accent-foreground",
                )}
              >
                <n.icon className="h-4 w-4" />
                {n.label}
              </Link>
            );
          })}
        </nav>
        <div className="border-t border-sidebar-border p-3">
          <div className="flex items-center gap-3 rounded-lg p-2">
            <Avatar className="h-9 w-9">
              <AvatarFallback className="bg-primary text-primary-foreground">{initials(name)}</AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <div className="truncate text-sm font-medium">{name}</div>
              <div className="truncate text-xs text-muted-foreground">{user?.email}</div>
            </div>
            <Button size="icon" variant="ghost" onClick={signOut} title="Keluar">
              <LogOut className="h-4 w-4" />
            </Button>
          </div>
        </div>
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b border-border/60 bg-background/85 px-4 backdrop-blur-xl sm:px-8">
          <div className="lg:hidden">
            <KopitaLogo />
          </div>
          <div className="ml-auto flex items-center gap-3">
            <Badge variant="secondary" className="hidden sm:inline-flex">
              {variant === "admin" ? "Panel Pengurus" : "Anggota"}
            </Badge>
            <div className="relative">
              <Button variant="ghost" size="icon">
                <Bell className="h-5 w-5" />
              </Button>
              {unread > 0 && (
                <span className="absolute right-1.5 top-1.5 flex h-4 min-w-4 items-center justify-center rounded-full bg-destructive px-1 text-[10px] font-semibold text-destructive-foreground">
                  {unread}
                </span>
              )}
            </div>
            <Avatar className="h-9 w-9 lg:hidden">
              <AvatarFallback className="bg-primary text-primary-foreground">{initials(name)}</AvatarFallback>
            </Avatar>
          </div>
        </header>
        <nav
          aria-label="Menu utama"
          className="flex gap-1 overflow-x-auto border-b border-border/60 bg-background px-4 py-2 lg:hidden"
        >
          {nav.map((n) => (
            <Link
              key={n.to}
              to={n.to}
              className={cn(
                "flex h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium",
                path === n.to ? "bg-primary text-primary-foreground" : "text-muted-foreground",
              )}
            >
              <n.icon className="h-4 w-4" />
              {n.label}
            </Link>
          ))}
          <button
            type="button"
            onClick={signOut}
            className="flex h-11 shrink-0 items-center gap-2 rounded-lg px-3 text-sm font-medium text-muted-foreground"
          >
            <LogOut className="h-4 w-4" />
            Keluar
          </button>
        </nav>
        <main className="flex-1 px-4 py-8 sm:px-8">{children}</main>
      </div>
    </div>
  );
}

