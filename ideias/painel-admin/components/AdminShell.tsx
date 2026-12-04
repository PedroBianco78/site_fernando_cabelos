import { Link } from "@tanstack/react-router";
import {
  CalendarRange,
  Clock4,
  ExternalLink,
  Images,
  LayoutDashboard,
  type LucideIcon,
  Menu,
  Scissors,
  Users,
} from "lucide-react";
import type { ReactNode } from "react";
import { LogoImage } from "@/components/site/Logo";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/sonner";
import { resetDemoState } from "@/lib/demo/store";

const NAV: { to: string; label: string; icon: LucideIcon; exact?: boolean }[] = [
  { to: "/admin", label: "Visão geral", icon: LayoutDashboard, exact: true },
  { to: "/admin/agenda", label: "Agenda", icon: CalendarRange },
  { to: "/admin/servicos", label: "Serviços", icon: Scissors },
  { to: "/admin/portfolio", label: "Portfólio", icon: Images },
  { to: "/admin/clientes", label: "Clientes", icon: Users },
  { to: "/admin/horarios", label: "Horários", icon: Clock4 },
];

function AdminNav() {
  return (
    <nav className="flex flex-col gap-0.5" aria-label="Painel">
      {NAV.map(({ to, label, icon: Icon, exact }) => (
        <Link
          key={to}
          to={to}
          activeOptions={{ exact: !!exact }}
          className="flex items-center gap-3 rounded-md px-3 py-2.5 text-sm text-sidebar-foreground/75 transition-colors hover:bg-sidebar-accent hover:text-sidebar-accent-foreground data-[status=active]:bg-sidebar-accent data-[status=active]:text-sidebar-primary"
        >
          <Icon className="size-4" /> {label}
        </Link>
      ))}
    </nav>
  );
}

function Brand() {
  return (
    <div className="flex items-center gap-3">
      <LogoImage tone="light" className="h-11 lg:h-16" />
      <p className="border-l border-sidebar-border pl-3 text-[0.65rem] tracking-[0.2em] text-sidebar-foreground/60 uppercase">
        Painel
      </p>
    </div>
  );
}

function SidebarFooter() {
  return (
    <div className="space-y-3 border-t border-sidebar-border pt-4">
      <div className="rounded-md bg-sidebar-accent px-3 py-2.5 text-[0.7rem] leading-relaxed text-sidebar-foreground/80">
        <span className="font-medium text-sidebar-primary">Modo demonstração.</span> Acesso ainda sem login e
        alterações apenas nesta aba.
      </div>
      <button
        onClick={() => {
          resetDemoState();
          toast("Dados de demonstração restaurados");
        }}
        className="w-full rounded-md px-3 py-2 text-left text-xs text-sidebar-foreground/70 hover:bg-sidebar-accent"
      >
        Restaurar dados de demonstração
      </button>
      <Link
        to="/"
        className="flex items-center gap-2 rounded-md px-3 py-2 text-xs text-sidebar-foreground/70 hover:bg-sidebar-accent"
      >
        <ExternalLink className="size-3.5" /> Ver site público
      </Link>
    </div>
  );
}

export function AdminShell({ children }: { children: ReactNode }) {
  return (
    <div className="theme-admin min-h-screen bg-background font-sans text-[0.9rem] font-normal">
      <aside className="fixed inset-y-0 left-0 z-40 hidden w-64 flex-col gap-8 bg-sidebar p-5 lg:flex">
        <Brand />
        <div className="flex-1">
          <AdminNav />
        </div>
        <SidebarFooter />
      </aside>

      <header className="sticky top-0 z-30 flex h-14 items-center justify-between bg-sidebar px-4 lg:hidden">
        <Brand />
        <Sheet>
          <SheetTrigger asChild>
            <Button
              variant="ghost"
              size="icon"
              className="text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
              aria-label="Abrir menu"
            >
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent
            side="left"
            className="theme-admin flex w-72 flex-col gap-8 border-sidebar-border bg-sidebar p-5 text-sidebar-foreground"
          >
            <SheetTitle className="sr-only">Menu do painel</SheetTitle>
            <Brand />
            <div className="flex-1">
              <AdminNav />
            </div>
            <SidebarFooter />
          </SheetContent>
        </Sheet>
      </header>

      <main className="lg:pl-64">
        <div className="mx-auto max-w-7xl px-4 py-6 md:px-8 md:py-8">{children}</div>
      </main>
    </div>
  );
}

export function PageHeader({ title, description, actions }: { title: string; description?: ReactNode; actions?: ReactNode }) {
  return (
    <div className="mb-6 flex flex-col gap-4 md:mb-8 md:flex-row md:items-end md:justify-between">
      <div>
        <h1 className="text-2xl md:text-3xl">{title}</h1>
        {description && <p className="mt-1 text-sm text-muted-foreground">{description}</p>}
      </div>
      {actions && <div className="flex flex-wrap gap-2">{actions}</div>}
    </div>
  );
}

export function StatCard({ label, value, hint, icon: Icon }: { label: string; value: string; hint?: string; icon: LucideIcon }) {
  return (
    <div className="rounded-lg border border-border bg-card p-5">
      <div className="flex items-center justify-between">
        <p className="text-xs text-muted-foreground">{label}</p>
        <span className="flex size-8 items-center justify-center rounded-md bg-accent text-gold">
          <Icon className="size-4" />
        </span>
      </div>
      <p className="mt-3 text-2xl font-medium tracking-tight">{value}</p>
      {hint && <p className="mt-1 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}

export function Panel({
  title,
  action,
  children,
  className = "",
}: {
  title?: string;
  action?: ReactNode;
  children: ReactNode;
  className?: string;
}) {
  return (
    <section className={`rounded-lg border border-border bg-card ${className}`}>
      {title && (
        <div className="flex items-center justify-between border-b border-border px-5 py-3.5">
          <h2 className="text-sm font-medium">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </section>
  );
}
