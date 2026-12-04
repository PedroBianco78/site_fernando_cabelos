import { createFileRoute, Link } from "@tanstack/react-router";
import { InstagramPosts } from "@/components/site/InstagramPosts";
import { PageIntro } from "@/components/site/PageIntro";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";

export const Route = createFileRoute("/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfólio — Fernando Werner Cabeleireiro" },
      {
        name: "description",
        content: "Galeria de loiros, mechas, cortes e tratamentos criados por Fernando Werner.",
      },
      { property: "og:title", content: "Portfólio — Fernando Werner Cabeleireiro" },
      { property: "og:description", content: "Loiros, mechas, cortes e tratamentos criados no salão." },
    ],
  }),
  component: PortfolioPage,
});

function PortfolioPage() {
  return (
    <SiteLayout>
      <PageIntro
        eyebrow="Portfólio"
        title={<>Cada cabelo, <em className="text-gold">uma história</em></>}
        description="Trabalhos recentes direto do Instagram."
      />
      <section className="mx-auto max-w-7xl px-5 py-14 md:px-10 md:py-20">
        <InstagramPosts />
      </section>
      <section className="border-t border-border bg-sand/60 py-20 text-center">
        <h2 className="text-4xl md:text-5xl">Gostou de algum resultado?</h2>
        <Button asChild variant="hero" size="xl" className="mt-8">
          <Link to="/agendar">Agendar consultoria</Link>
        </Button>
      </section>
    </SiteLayout>
  );
}
