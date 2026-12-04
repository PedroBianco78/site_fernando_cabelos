import type { ReactNode } from "react";

export function PageIntro({ eyebrow, title, description }: { eyebrow: string; title: ReactNode; description?: ReactNode }) {
  return (
    <section className="border-b border-border/70">
      <div className="mx-auto max-w-7xl px-5 pt-14 pb-12 md:px-10 md:pt-24 md:pb-20">
        <p className="eyebrow mb-6 animate-fade-up">{eyebrow}</p>
        <h1 className="max-w-4xl animate-fade-up text-5xl leading-[0.98] text-balance [animation-delay:80ms] sm:text-6xl md:text-8xl">
          {title}
        </h1>
        {description && (
          <p className="mt-8 max-w-xl animate-fade-up text-base leading-relaxed text-muted-foreground [animation-delay:160ms] md:text-lg">
            {description}
          </p>
        )}
      </div>
    </section>
  );
}
