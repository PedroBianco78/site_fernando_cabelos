import type { AppointmentStatus } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

const STATUS: Record<AppointmentStatus, { label: string; cls: string }> = {
  confirmado: { label: "Confirmado", cls: "bg-success/12 text-success border-success/25" },
  pendente: { label: "Pendente", cls: "bg-gold/15 text-foreground border-gold/40" },
  concluido: { label: "Concluído", cls: "bg-muted text-muted-foreground border-border" },
  cancelado: { label: "Cancelado", cls: "bg-destructive/10 text-destructive border-destructive/25" },
};

export function StatusBadge({ status, className }: { status: AppointmentStatus; className?: string }) {
  const s = STATUS[status];
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full border px-2.5 py-0.5 text-[0.68rem] font-medium tracking-wide",
        s.cls,
        className,
      )}
    >
      {s.label}
    </span>
  );
}
