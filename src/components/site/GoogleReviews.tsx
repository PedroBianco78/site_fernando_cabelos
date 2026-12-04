import { Star } from "lucide-react";
import { useEffect, useRef } from "react";
import { Button } from "@/components/ui/button";
import { SALON } from "@/data/salon";

/** Widget de avaliações do Google (Trustindex) do Studiio Diego Werner. */
const TRUSTINDEX_WIDGET_ID = "a26e84d8729f1796c6268c1abdb";

/**
 * O loader da Trustindex desenha o widget no lugar onde o <script> está.
 * Como o site é uma SPA, o script é inserido dentro do container ao montar
 * e o container é limpo ao desmontar (para não duplicar ao navegar).
 */
function TrustindexWidget() {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const container = ref.current;
    if (!container) return;
    const script = document.createElement("script");
    script.src = `https://cdn.trustindex.io/loader.js?${TRUSTINDEX_WIDGET_ID}`;
    script.defer = true;
    script.async = true;
    container.appendChild(script);
    return () => {
      container.innerHTML = "";
    };
  }, []);

  return <div ref={ref} className="min-h-40" />;
}

export function GoogleReviews() {
  return (
    <section className="bg-sand/60 py-24 md:py-32">
      <div className="mx-auto max-w-7xl px-5 md:px-10">
        <div className="mx-auto max-w-2xl text-center">
          <p className="eyebrow mb-5">Avaliações</p>
          <h2 className="text-4xl leading-[1.05] sm:text-5xl md:text-6xl">
            Quem já passou pela <em className="text-gold">cadeira</em>
          </h2>
          <p className="mt-6 text-base leading-relaxed text-muted-foreground md:text-lg">
            Avaliações reais no Google do Studiio Diego Werner, onde o Fernando atende em Jacareí.
          </p>
        </div>

        <div className="mt-12">
          <TrustindexWidget />
        </div>

        <div className="mt-10 text-center">
          <Button asChild variant="gold" size="lg">
            <a href={SALON.googleReviewsHref} target="_blank" rel="noreferrer">
              <Star /> Avaliar no Google
            </a>
          </Button>
        </div>
      </div>
    </section>
  );
}
