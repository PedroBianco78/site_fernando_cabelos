import { Link } from "@tanstack/react-router";
import logoDark from "@/assets/logo-dark.png";
import logoLight from "@/assets/logo-light.png";
import { cn } from "@/lib/utils";

/**
 * Logo oficial do Fernando Werner (extraído de src/assets/logo-original.png).
 * - tone="dark": logo caramelo, para fundos claros
 * - tone="light": logo bege, para fundos escuros
 */
export function LogoImage({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <img
      src={tone === "light" ? logoLight : logoDark}
      alt="Fernando Werner Cabeleireiro"
      width={333}
      height={194}
      className={cn("h-14 w-auto select-none", className)}
      draggable={false}
    />
  );
}

/** Logo com link para a página inicial (cabeçalho, rodapé, login). */
export function Logo({ className, tone = "dark" }: { className?: string; tone?: "dark" | "light" }) {
  return (
    <Link to="/" className={cn("inline-flex shrink-0", className)} aria-label="Fernando Werner Cabeleireiro — início">
      <LogoImage tone={tone} className="h-14 md:h-[4.5rem]" />
    </Link>
  );
}
