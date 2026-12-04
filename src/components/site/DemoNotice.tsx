import { Info } from "lucide-react";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

export function DemoNotice({
  children = "Modo demonstração — nenhuma informação é salva de verdade nem enviada ao salão.",
  className,
  tone = "light",
}: {
  children?: ReactNode;
  className?: string;
  tone?: "light" | "dark";
}) {
  return (
    <div
      role="note"
      className={cn(
        "flex items-start gap-2.5 rounded-md border px-3.5 py-2.5 text-xs leading-relaxed",
        tone === "light"
          ? "border-gold/40 bg-champagne/40 text-foreground/80"
          : "border-sidebar-border bg-sidebar-accent text-sidebar-foreground",
        className,
      )}
    >
      <Info className="mt-0.5 size-3.5 shrink-0 text-gold" aria-hidden />
      <span>{children}</span>
    </div>
  );
}
