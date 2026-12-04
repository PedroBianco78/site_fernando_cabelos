import {
  createRootRoute,
  type ErrorComponentProps,
  HeadContent,
  Link,
  Outlet,
  useRouter,
} from "@tanstack/react-router";
import { useEffect } from "react";
import { Toaster } from "@/components/ui/sonner";
import { hydrateDemoState } from "@/lib/demo/store";

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { title: "Fernando Werner Cabeleireiro — Seu cabelo, sua melhor versão" },
      {
        name: "description",
        content: "Cabeleireiro em Jacareí - SP: loiros e morenas iluminadas, cortes, progressiva e tratamentos capilares com agendamento online.",
      },
      { name: "author", content: "Fernando Werner Cabeleireiro" },
      { property: "og:title", content: "Fernando Werner Cabeleireiro" },
      { property: "og:description", content: "Cortes, cor e rituais de cuidado com agendamento online." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: RootComponent,
  notFoundComponent: NotFound,
  errorComponent: RootError,
});

function RootComponent() {
  useEffect(() => {
    hydrateDemoState();
  }, []);
  return (
    <>
      <HeadContent />
      <Outlet />
      <Toaster />
    </>
  );
}

function NotFound() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <p className="eyebrow mb-4">Erro 404</p>
        <h1 className="text-6xl text-foreground">Página não encontrada</h1>
        <p className="mt-4 text-sm text-muted-foreground">O endereço que você procura não existe ou foi movido.</p>
        <div className="mt-8">
          <Link
            to="/"
            className="inline-flex h-12 items-center justify-center bg-primary px-8 text-[0.7rem] tracking-[0.2em] uppercase text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Voltar ao início
          </Link>
        </div>
      </div>
    </div>
  );
}

function RootError({ error, reset }: ErrorComponentProps) {
  const router = useRouter();
  console.error(error);
  return (
    <div className="flex min-h-screen items-center justify-center bg-background px-4">
      <div className="max-w-md text-center">
        <h1 className="text-4xl text-foreground">Esta página não carregou</h1>
        <p className="mt-3 text-sm text-muted-foreground">Algo deu errado. Tente novamente ou volte ao início.</p>
        <div className="mt-8 flex flex-wrap justify-center gap-2">
          <button
            onClick={() => {
              router.invalidate();
              reset();
            }}
            className="inline-flex h-11 items-center justify-center bg-primary px-6 text-sm text-primary-foreground transition-colors hover:bg-primary/90"
          >
            Tentar novamente
          </button>
          <a
            href="/"
            className="inline-flex h-11 items-center justify-center border border-input bg-background px-6 text-sm text-foreground transition-colors hover:bg-accent"
          >
            Início
          </a>
        </div>
      </div>
    </div>
  );
}
