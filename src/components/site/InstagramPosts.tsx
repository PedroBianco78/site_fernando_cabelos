import { Instagram } from "lucide-react";
import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import { INSTAGRAM_POSTS, SALON } from "@/data/salon";

declare global {
  interface Window {
    instgrm?: { Embeds: { process: () => void } };
  }
}

const EMBED_SCRIPT = "https://www.instagram.com/embed.js";

/** Carrega o script oficial de incorporação do Instagram (uma vez) e processa os posts da página. */
function useInstagramEmbeds() {
  useEffect(() => {
    if (window.instgrm) {
      window.instgrm.Embeds.process();
      return;
    }
    let script = document.querySelector<HTMLScriptElement>(`script[src="${EMBED_SCRIPT}"]`);
    if (!script) {
      script = document.createElement("script");
      script.src = EMBED_SCRIPT;
      script.async = true;
      document.body.appendChild(script);
    }
    const onLoad = () => window.instgrm?.Embeds.process();
    script.addEventListener("load", onLoad);
    return () => script?.removeEventListener("load", onLoad);
  }, []);
}

/** Posts do Instagram escolhidos manualmente (lista em src/data/salon.ts → INSTAGRAM_POSTS). */
export function InstagramPosts({ limit, showProfileButton = true }: { limit?: number; showProfileButton?: boolean }) {
  useInstagramEmbeds();
  const posts = limit ? INSTAGRAM_POSTS.slice(0, limit) : INSTAGRAM_POSTS;

  return (
    <div>
      <div className="grid items-start gap-6 md:grid-cols-2 lg:grid-cols-3">
        {posts.map((code) => (
          <div key={code} className="flex justify-center">
            <blockquote
              className="instagram-media"
              data-instgrm-permalink={`https://www.instagram.com/p/${code}/?utm_source=ig_embed&utm_campaign=loading`}
              data-instgrm-version="14"
              style={{
                background: "#fff",
                border: 0,
                borderRadius: 8,
                boxShadow: "0 0 1px 0 rgba(0,0,0,0.5), 0 1px 10px 0 rgba(0,0,0,0.15)",
                margin: 0,
                maxWidth: 540,
                minWidth: 280,
                padding: 0,
                width: "100%",
              }}
            >
              {/* Conteúdo exibido enquanto o Instagram carrega (ou se estiver bloqueado). */}
              <a
                href={`https://www.instagram.com/p/${code}/`}
                target="_blank"
                rel="noreferrer"
                className="flex aspect-square items-center justify-center gap-2 text-sm text-muted-foreground"
              >
                <Instagram className="size-4" /> Ver post no Instagram
              </a>
            </blockquote>
          </div>
        ))}
      </div>
      {showProfileButton && (
        <div className="mt-12 text-center">
          <Button asChild variant="gold" size="lg">
            <a href={SALON.instagramHref} target="_blank" rel="noreferrer">
              <Instagram /> Ver mais em {SALON.instagram}
            </a>
          </Button>
        </div>
      )}
    </div>
  );
}
