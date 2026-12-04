import { Link } from "@tanstack/react-router";
import { Instagram, MapPin, Menu, MessageCircle, Phone, X } from "lucide-react";
import { type ReactNode, useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { SALON } from "@/data/salon";
import { cn } from "@/lib/utils";
import { Logo } from "./Logo";

const NAV = [
  { to: "/", label: "Início" },
  { to: "/servicos", label: "Serviços" },
  { to: "/portfolio", label: "Portfólio" },
] as const;

function Header({ overlay = false }: { overlay?: boolean }) {
  const [scrolled, setScrolled] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  return (
    <header
      className={cn(
        "fixed inset-x-0 top-0 z-50 transition-all duration-500",
        !overlay || scrolled ? "border-b border-border/70 bg-background/90 backdrop-blur-md" : "bg-transparent",
      )}
    >
      <div className="mx-auto flex h-18 max-w-7xl items-center justify-between px-5 md:h-22 md:px-10">
        <Logo />

        <nav className="hidden items-center gap-10 md:flex" aria-label="Principal">
          {NAV.map((item) => (
            <Link
              key={item.to}
              to={item.to}
              activeOptions={{ exact: true }}
              className="text-[0.72rem] tracking-[0.24em] uppercase text-foreground/70 transition-colors hover:text-foreground data-[status=active]:text-foreground"
            >
              {item.label}
            </Link>
          ))}
        </nav>

        <div className="hidden items-center gap-3 md:flex">
          <Button asChild variant="hero" size="sm">
            <Link to="/agendar">Agendar horário</Link>
          </Button>
        </div>

        <Sheet>
          <SheetTrigger asChild>
            <Button variant="ghost" size="icon" className="md:hidden" aria-label="Abrir menu">
              <Menu className="size-5" />
            </Button>
          </SheetTrigger>
          <SheetContent side="right" className="flex w-full flex-col bg-background p-0 sm:max-w-sm [&>button]:hidden">
            <SheetTitle className="sr-only">Menu</SheetTitle>
            <div className="flex h-18 items-center justify-between border-b border-border px-5">
              <Logo />
              <SheetClose asChild>
                <Button variant="ghost" size="icon" aria-label="Fechar menu">
                  <X className="size-5" />
                </Button>
              </SheetClose>
            </div>
            <nav className="flex flex-1 flex-col gap-1 px-5 py-10" aria-label="Menu móvel">
              {NAV.map((item) => (
                <SheetClose asChild key={item.to}>
                  <Link to={item.to} className="font-display border-b border-border/60 py-4 text-4xl">
                    {item.label}
                  </Link>
                </SheetClose>
              ))}
            </nav>
            <div className="border-t border-border p-5">
              <SheetClose asChild>
                <Button asChild variant="hero" size="lg" className="w-full">
                  <Link to="/agendar">Agendar horário</Link>
                </Button>
              </SheetClose>
            </div>
          </SheetContent>
        </Sheet>
      </div>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-border bg-sand/60">
      <div className="mx-auto grid max-w-7xl gap-12 px-5 py-16 md:grid-cols-4 md:px-10 md:py-20">
        <div className="md:col-span-2">
          <Logo className="[&_img]:h-20 md:[&_img]:h-24" />
          <p className="mt-6 max-w-sm text-sm leading-relaxed text-muted-foreground">
            Um salão dedicado a cortes, cor e rituais de cuidado feitos sem pressa, para cabelos que continuam
            bonitos muito depois de você sair da cadeira.
          </p>
        </div>
        <div>
          <p className="eyebrow mb-5">Navegue</p>
          <ul className="space-y-3 text-sm">
            <li><Link to="/servicos" className="hover:text-gold">Serviços e preços</Link></li>
            <li><Link to="/portfolio" className="hover:text-gold">Portfólio</Link></li>
            <li><Link to="/agendar" className="hover:text-gold">Agendar horário</Link></li>
          </ul>
        </div>
        <div>
          <p className="eyebrow mb-5">Contato</p>
          <ul className="space-y-3 text-sm text-foreground/80">
            <li className="flex gap-2.5"><MapPin className="mt-0.5 size-4 shrink-0 text-gold" />{SALON.address}</li>
            <li>
              <a href={SALON.phoneHref} className="flex gap-2.5 hover:text-gold">
                <Phone className="mt-0.5 size-4 shrink-0 text-gold" />
                {SALON.phone}
              </a>
            </li>
            <li>
              <a href={SALON.whatsappHref} target="_blank" rel="noreferrer" className="flex gap-2.5 hover:text-gold">
                <MessageCircle className="mt-0.5 size-4 shrink-0 text-gold" />
                WhatsApp
              </a>
            </li>
            <li>
              <a href={SALON.instagramHref} target="_blank" rel="noreferrer" className="flex gap-2.5 hover:text-gold">
                <Instagram className="mt-0.5 size-4 shrink-0 text-gold" />
                {SALON.instagram}
              </a>
            </li>
          </ul>
        </div>
      </div>
      <div className="border-t border-border/70">
        <div className="mx-auto flex max-w-7xl flex-col gap-2 px-5 py-6 text-xs text-muted-foreground md:flex-row md:justify-between md:px-10">
          <p>© {new Date().getFullYear()} {SALON.name}. Todos os direitos reservados.</p>
          <p>Versão de demonstração — preços e agenda ilustrativos.</p>
        </div>
      </div>
    </footer>
  );
}

export function SiteLayout({ children, overlayHeader = false }: { children: ReactNode; overlayHeader?: boolean }) {
  return (
    <div className="flex min-h-screen flex-col">
      <Header overlay={overlayHeader} />
      <main className={overlayHeader ? "flex-1" : "flex-1 pt-18 md:pt-22"}>{children}</main>
      <Footer />
    </div>
  );
}
