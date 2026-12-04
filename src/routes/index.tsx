import { createFileRoute, Link } from "@tanstack/react-router";
import {
  ArrowRight,
  Clock,
  HeartHandshake,
  Instagram,
  MapPin,
  MessagesSquare,
  Palette,
  Phone,
  Sparkles,
} from "lucide-react";
import heroImg from "@/assets/hero-novo.jpg";
import professionalImg from "@/assets/professional.jpg";
import { Button } from "@/components/ui/button";
import { GoogleReviews } from "@/components/site/GoogleReviews";
import { InstagramPosts } from "@/components/site/InstagramPosts";
import { LogoImage } from "@/components/site/Logo";
import { SectionHeading } from "@/components/site/SectionHeading";
import { SiteLayout } from "@/components/site/SiteLayout";
import { ATTENDANCE_STEPS, CATEGORY_IMAGE, SALON, SALON_IMAGES, WEEKDAY_LABELS } from "@/data/salon";
import { useDemoState } from "@/lib/demo/store";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Fernando Werner Cabeleireiro — Seu cabelo, sua melhor versão | Jacareí - SP" },
      { name: "description", content: "Loiros e morenas iluminadas, cortes, progressiva e tratamentos capilares em Jacareí - SP. Conheça o salão e agende seu horário online." },
      { property: "og:title", content: "Fernando Werner Cabeleireiro — Seu cabelo, sua melhor versão" },
      { property: "og:description", content: "Cortes, cor e rituais de cuidado em Jacareí. Agende online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: HomePage,
});

function HomePage() {
  return (
    <SiteLayout overlayHeader>
      <Hero />
      <About />
      <ServicesPreview />
      <PortfolioPreview />
      <HowItWorks />
      <GoogleReviews />
      <Contact />
    </SiteLayout>
  );
}

function Hero() {
  return (
    <section className="relative overflow-hidden bg-[var(--hero-mid)] md:min-h-[100svh] md:hero-gradient">
      <div className="grid md:min-h-[100svh] md:grid-cols-[1fr_1.05fr]">
        <div className="relative z-10 -mt-14 flex flex-col px-5 pb-14 md:mt-0 md:justify-center md:px-10 md:pt-22 md:pb-0 lg:pl-[max(2.5rem,calc((100vw-80rem)/2+2.5rem))]">
          <p className="eyebrow mb-6 animate-fade-up">Cabeleireiro · Jacareí, SP</p>
          <h1 className="animate-fade-up text-[3rem] leading-[0.95] [animation-delay:100ms] sm:text-6xl lg:text-[5.5rem]">
            Seu cabelo,
            <br />
            <em className="text-gold">sua melhor versão.</em>
          </h1>
          <p className="mt-8 max-w-md animate-fade-up font-display text-2xl italic leading-snug [animation-delay:200ms] md:text-[1.7rem]">
            Beleza, técnica e cuidado em cada detalhe.
          </p>
          <p className="mt-4 max-w-md animate-fade-up text-base leading-relaxed text-foreground/75 [animation-delay:250ms] md:text-lg">
            Especialista em loiros, transformando cabelos, valorizando a beleza e a personalidade de cada cliente.
          </p>
          <div className="mt-10 flex animate-fade-up flex-col gap-3 [animation-delay:300ms] sm:flex-row">
            <Button asChild variant="hero" size="xl">
              <Link to="/agendar">Agendar horário</Link>
            </Button>
            <Button asChild variant="gold" size="xl">
              <Link to="/servicos">Ver serviços</Link>
            </Button>
          </div>
        </div>

        {/* celular: foto em cima e texto embaixo; computador: foto à direita */}
        <div className="relative order-first h-[58svh] overflow-hidden md:order-none md:h-auto">
          <img
            src={heroImg}
            alt="Cliente com loiro acinzentado em camadas"
            width={1080}
            height={1242}
            className="size-full animate-slow-zoom object-cover object-[65%_40%]"
          />
          {/* celular: faixa clara no topo para o logo do cabeçalho ficar legível */}
          <div className="absolute inset-x-0 top-0 h-28 bg-gradient-to-b from-[var(--hero-light)]/90 to-transparent md:hidden" />
          {/* celular: a foto se dissolve no fundo liso onde fica o texto */}
          <div className="absolute inset-x-0 bottom-0 h-2/5 bg-gradient-to-t from-[var(--hero-mid)] via-[var(--hero-mid)]/60 to-transparent md:hidden" />
          {/* desktop: funde a borda esquerda da foto com o gradiente do fundo */}
          <div className="absolute inset-y-0 left-0 hidden w-2/5 bg-gradient-to-r from-[var(--hero-mid)] via-[var(--hero-mid)]/50 to-transparent md:block" />
        </div>
      </div>
      {/* selo com o logo, transparente e centralizado na página */}
      <div className="pointer-events-none absolute inset-x-0 bottom-8 z-20 hidden justify-center md:flex">
        <div className="flex animate-fade-in items-center gap-4 [animation-delay:800ms]">
          <LogoImage className="h-16" />
          <span className="border-l border-gold/40 pl-4 text-[0.65rem] leading-relaxed tracking-[0.2em] uppercase">Jacareí<br />SP</span>
        </div>
      </div>
    </section>
  );
}

function About() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-36">
      <div className="grid items-center gap-14 md:grid-cols-2 md:gap-20">
        <div className="relative mx-auto w-full max-w-md">
          <div className="overflow-hidden rounded-3xl shadow-soft">
            <img src={professionalImg} alt="Fernando Werner, cabeleireiro" loading="lazy" width={755} height={1167} className="h-auto w-full" />
          </div>
          <div className="absolute -right-3 -bottom-5 hidden border border-gold/50 bg-ivory px-6 py-4 sm:block md:-right-10">
            <p className="font-display text-xl">Fernando Werner</p>
            <p className="mt-1 text-[0.6rem] tracking-[0.22em] text-gold uppercase">Studiio Diego Werner · Jacareí</p>
          </div>
        </div>
        <div>
          <SectionHeading
            eyebrow="Sobre"
            title={<>Muito além de transformar <em className="text-gold">cabelos.</em></>}
          />
          <p className="mt-6 font-display text-2xl italic leading-snug md:text-[1.7rem]">
            Cada cabelo tem sua beleza, sua história e suas particularidades.
          </p>
          <div className="mt-6 space-y-4 text-base leading-relaxed text-muted-foreground md:text-lg">
            <p>
              Fernando Werner é cabeleireiro no Studiio Diego Werner, em Jacareí, com foco em técnicas de iluminação,
              loiros e cuidados capilares.
            </p>
            <p>
              Seu trabalho une técnica, atenção aos detalhes e valorização da beleza individual, buscando resultados que
              combinem com o estilo e a personalidade de cada cliente.
            </p>
          </div>
          <div className="hairline my-10 max-w-sm" />
          <p className="eyebrow mb-4 text-center">Foco em</p>
          <ul className="grid grid-cols-3 gap-6">
            {["Iluminação", "Loiros", "Cuidados capilares"].map((item) => (
              <li key={item} className="border-l border-gold/50 pl-4">
                <p className="font-display text-xl leading-tight md:text-2xl">{item}</p>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}

function ServicesPreview() {
  const CATEGORIES = useDemoState((s) => s.categories);
  return (
    <section className="bg-sand/60 py-24 md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="flex flex-col justify-between gap-8 md:flex-row md:items-end">
          <SectionHeading eyebrow="Especialidades" title={<em className="text-gold">Serviços</em>} />
          <Link to="/servicos" className="link-editorial self-start md:self-auto">
            Todos os serviços <ArrowRight className="size-3.5" />
          </Link>
        </div>

        <div className="mt-14 grid gap-px overflow-hidden bg-border sm:grid-cols-2 lg:grid-cols-4">
          {CATEGORIES.map((c, i) => {
            return (
              <Link
                key={c.id}
                to="/servicos"
                hash={c.id}
                className="group relative flex flex-col bg-ivory"
              >
                <div className="aspect-[4/5] overflow-hidden lg:aspect-[3/4]">
                  <img src={CATEGORY_IMAGE[c.id]} alt="" loading="lazy" width={1024} height={1280} className="size-full object-cover transition-transform duration-1000 group-hover:scale-105" />
                </div>
                <div className="p-6">
                  <p className="text-[0.65rem] tracking-[0.25em] text-gold">0{i + 1}</p>
                  <h3 className="mt-2 text-3xl">{c.name}</h3>
                  <p className="mt-1 text-sm text-muted-foreground">{c.tagline}</p>
                </div>
              </Link>
            );
          })}
        </div>
      </div>
    </section>
  );
}

function PortfolioPreview() {
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-36">
      <SectionHeading align="center" eyebrow="Portfólio" title={<>Trabalhos <em className="text-gold">recentes</em></>} />
      <div className="mt-14">
        <InstagramPosts limit={3} showProfileButton={false} />
      </div>
      <div className="mt-14 text-center">
        <Button asChild variant="gold" size="lg">
          <Link to="/portfolio">Ver portfólio completo</Link>
        </Button>
      </div>
    </section>
  );
}

const STEP_ICONS = [MessagesSquare, Palette, Sparkles, HeartHandshake];

function HowItWorks() {
  return (
    <section className="bg-espresso py-24 text-espresso-foreground md:py-36">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <p className="eyebrow mb-5 text-center text-gold-soft">Atendimento</p>
        <h2 className="text-center text-4xl sm:text-5xl md:text-6xl">
          Como funciona o <em className="text-gold-soft">atendimento</em>
        </h2>
        <ol className="mt-16 grid gap-10 sm:grid-cols-2 lg:grid-cols-4 lg:gap-8">
          {ATTENDANCE_STEPS.map((step, i) => {
            const Icon = STEP_ICONS[i % STEP_ICONS.length];
            return (
              <li key={step.title} className="border-t border-gold-soft/40 pt-8">
                <div className="flex items-center justify-between">
                  <span className="flex size-12 items-center justify-center rounded-full border border-gold-soft/50 text-gold-soft">
                    <Icon className="size-5" aria-hidden />
                  </span>
                  <span className="font-display text-4xl text-gold-soft/40">0{i + 1}</span>
                </div>
                <h3 className="mt-6 text-2xl md:text-[1.7rem]">{step.title}</h3>
                <p className="mt-3 text-sm leading-relaxed text-espresso-foreground/75">{step.description}</p>
              </li>
            );
          })}
        </ol>
        <div className="mt-16 text-center">
          <Button asChild variant="ivory" size="xl">
            <Link to="/agendar">Agendar meu horário</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}

function Contact() {
  const hours = useDemoState((s) => s.hours);
  return (
    <section className="mx-auto max-w-7xl px-5 py-24 md:px-10 md:py-36">
      <div className="grid gap-12 md:grid-cols-[1.2fr_1fr] md:gap-20">
        <div className="grid grid-cols-2 items-start gap-3 self-center md:gap-4">
          {SALON_IMAGES.map((img) => (
            <div key={img.src} className="overflow-hidden rounded-2xl shadow-soft">
              <img
                src={img.src}
                alt={img.alt}
                loading="lazy"
                width={1200}
                height={1600}
                className="aspect-[4/5] h-auto w-full object-cover"
                style={{ objectPosition: img.position }}
              />
            </div>
          ))}
        </div>
        <div>
          <SectionHeading eyebrow="Visite o salão" title={<>Um espaço feito <em className="text-gold">para você</em></>} />
          <ul className="mt-10 space-y-5 text-sm">
            <li className="flex gap-3"><MapPin className="mt-0.5 size-4 text-gold" />{SALON.address}</li>
            <li>
              <a href={SALON.phoneHref} className="flex gap-3 hover:text-gold"><Phone className="mt-0.5 size-4 text-gold" />{SALON.phone}</a>
            </li>
            <li>
              <a href={SALON.instagramHref} target="_blank" rel="noreferrer" className="flex gap-3 hover:text-gold">
                <Instagram className="mt-0.5 size-4 text-gold" />{SALON.instagram}
              </a>
            </li>
          </ul>
          <div className="mt-10">
            <p className="mb-4 flex items-center gap-2 text-xs tracking-[0.2em] uppercase"><Clock className="size-3.5 text-gold" /> Horário de funcionamento</p>
            <dl className="divide-y divide-border border-y border-border text-sm">
              {[2, 3, 4, 5, 6, 0, 1].map((wd) => {
                const h = hours.find((x) => x.weekday === wd)!;
                return (
                  <div key={wd} className="flex justify-between py-2.5">
                    <dt className="text-foreground/80">{WEEKDAY_LABELS[wd]}</dt>
                    <dd className={h.open ? "" : "text-muted-foreground"}>{h.open ? `${h.start} — ${h.end}` : "Fechado"}</dd>
                  </div>
                );
              })}
            </dl>
          </div>
          <Button asChild variant="hero" size="xl" className="mt-10 w-full sm:w-auto">
            <Link to="/agendar">Agendar meu horário</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
