import { createFileRoute, Link } from "@tanstack/react-router";
import { Clock } from "lucide-react";
import { PageIntro } from "@/components/site/PageIntro";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { CATEGORY_EXAMPLES, CATEGORY_IMAGE } from "@/data/salon";
import { useDemoState } from "@/lib/demo/store";
import type { Service } from "@/lib/demo/types";
import { formatBRL, formatServiceDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/servicos")({
  head: () => ({
    meta: [
      { title: "Serviços e preços — Fernando Werner Cabeleireiro" },
      {
        name: "description",
        content: "Loiros e morenas iluminadas, cortes, progressiva e tratamentos capilares: veja preços e duração estimada de cada serviço do salão.",
      },
      { property: "og:title", content: "Serviços e preços — Fernando Werner Cabeleireiro" },
      { property: "og:description", content: "Preços e duração de loiros e morenas iluminadas, cortes, progressiva e tratamentos capilares." },
    ],
  }),
  component: ServicesPage,
});

function ServiceRow({ service }: { service: Service }) {
  return (
    <article className="group flex gap-5 border-b border-border py-6 sm:gap-6">
      <div className="size-20 shrink-0 overflow-hidden rounded-sm sm:size-24">
        <img
          src={service.image}
          alt=""
          loading="lazy"
          width={96}
          height={96}
          className="size-full object-cover transition-transform duration-700 group-hover:scale-110"
        />
      </div>
      <div className="flex min-w-0 flex-1 flex-col justify-center">
        <div className="flex items-baseline justify-between gap-4">
          <h3 className="text-2xl leading-tight md:text-[1.7rem]">{service.name}</h3>
          <p className="shrink-0 font-display text-xl text-foreground md:text-2xl">
            {service.priceFrom && (
              <span className="mr-1 font-sans text-[0.65rem] tracking-[0.15em] text-muted-foreground uppercase">
                a partir de
              </span>
            )}
            {formatBRL(service.priceCents)}
          </p>
        </div>
        <p className="mt-1.5 text-sm leading-relaxed text-muted-foreground">{service.description}</p>
        <p className="mt-2.5 inline-flex items-center gap-1.5 text-[0.7rem] tracking-[0.18em] text-gold uppercase">
          <Clock className="size-3.5" /> {formatServiceDuration(service)}
        </p>
      </div>
    </article>
  );
}

function ServicesPage() {
  const categories = useDemoState((s) => s.categories);
  const services = useDemoState((s) => s.services.filter((x) => x.active));

  return (
    <SiteLayout>
      <PageIntro
        eyebrow="Procedimentos"
        title={<>Nossas <em className="text-gold">especialidades</em></>}
        description="Todos os serviços incluem finalização. Os valores indicados são iniciais e o preço final é definido na consultoria, conforme comprimento e volume do cabelo."
      />

      <nav
        className="sticky top-18 z-30 border-b border-border/70 bg-background/90 backdrop-blur-md md:top-22"
        aria-label="Categorias"
      >
        <div className="mx-auto flex max-w-7xl gap-7 overflow-x-auto px-5 py-4 md:px-10">
          {categories.map((c) => (
            <a
              key={c.id}
              href={`#${c.id}`}
              className="shrink-0 text-[0.7rem] tracking-[0.22em] text-foreground/70 uppercase hover:text-gold"
            >
              {c.name}
            </a>
          ))}
        </div>
      </nav>

      <div className="mx-auto max-w-7xl px-5 md:px-10">
        {categories.map((c, i) => {
          const list = services.filter((s) => s.categoryId === c.id);
          const examples = CATEGORY_EXAMPLES[c.id] ?? [];
          return (
            <section
              key={c.id}
              id={c.id}
              className="scroll-mt-36 grid gap-10 border-b border-border/70 py-16 md:scroll-mt-44 md:grid-cols-[0.8fr_1.2fr] md:gap-20 md:py-24"
            >
              <div className="md:sticky md:top-44 md:self-start">
                <p className="text-xs tracking-[0.25em] text-gold">0{i + 1}</p>
                <h2 className="mt-3 text-5xl md:text-6xl">{c.name}</h2>
                <p className="mt-3 text-muted-foreground">{c.tagline}</p>
                <div className={examples.length ? "hidden" : "mt-8 hidden overflow-hidden rounded-sm md:block"}>
                  <img
                    src={CATEGORY_IMAGE[c.id]}
                    alt=""
                    loading="lazy"
                    width={1024}
                    height={1280}
                    className="aspect-[4/5] w-full object-cover"
                  />
                </div>
              </div>
              <div>
                {list.length === 0 ? (
                  <p className="py-6 text-muted-foreground">Nenhum serviço disponível nesta categoria no momento.</p>
                ) : (
                  list.map((s) => <ServiceRow key={s.id} service={s} />)
                )}
                {examples.length > 0 && (
                  <div className="mt-10">
                    <p className="eyebrow mb-4">Exemplos de {c.name.toLowerCase()}</p>
                    <div className={cn("grid grid-cols-2 gap-3", examples.length % 3 === 0 && "sm:grid-cols-3")}>
                      {examples.map((src, idx) => (
                        <div key={src} className="overflow-hidden rounded-2xl">
                          <img
                            src={src}
                            alt={`Exemplo de ${c.name.toLowerCase()} ${idx + 1}`}
                            loading="lazy"
                            width={780}
                            height={1040}
                            className="aspect-[3/4] w-full object-cover transition-transform duration-700 hover:scale-105"
                          />
                        </div>
                      ))}
                    </div>
                  </div>
                )}
              </div>
            </section>
          );
        })}

        <div className="py-20 text-center md:py-28">
          <h2 className="text-4xl md:text-5xl">Pronta para o seu momento?</h2>
          <p className="mx-auto mt-4 max-w-md text-muted-foreground">
            Escolha os serviços, o dia e o horário de preferência e envie seu pedido ao Fernando pelo WhatsApp.
          </p>
          <Button asChild variant="hero" size="xl" className="mt-8">
            <Link to="/agendar">Agendar horário</Link>
          </Button>
        </div>
      </div>
    </SiteLayout>
  );
}
