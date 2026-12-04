import { CalendarDays, Clock, type LucideIcon, Mail, Phone, StickyNote } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toast } from "@/components/ui/sonner";
import { fmt } from "@/lib/dates";
import { minToTime, timeToMin } from "@/lib/demo/scheduling";
import { demoActions, useDemoState } from "@/lib/demo/store";
import type { Appointment, AppointmentStatus } from "@/lib/demo/types";
import { formatBRL, formatDuration } from "@/lib/format";
import { StatusBadge } from "./StatusBadge";

export function AppointmentSheet({
  appt,
  onOpenChange,
}: {
  appt: Appointment | null;
  onOpenChange: (open: boolean) => void;
}) {
  const client = useDemoState((s) => s.clients.find((c) => c.id === appt?.clientId));
  const services = useDemoState((s) => s.services);
  const current = useDemoState((s) => s.appointments.find((a) => a.id === appt?.id)) ?? appt;

  const setStatus = (status: AppointmentStatus, message: string) => {
    if (!current) return;
    demoActions.updateAppointment(current.id, { status });
    toast.success(message, { description: "Alteração apenas nesta demonstração." });
  };

  return (
    <Sheet open={!!appt} onOpenChange={onOpenChange}>
      <SheetContent className="theme-admin w-full overflow-y-auto font-sans sm:max-w-md">
        {current && (
          <>
            <SheetHeader className="text-left">
              <div className="flex items-center gap-2">
                <StatusBadge status={current.status} />
              </div>
              <SheetTitle className="text-xl font-medium">{client?.name ?? "Cliente"}</SheetTitle>
              <SheetDescription className="first-letter:uppercase">
                {fmt(current.start, "EEEE, d 'de' MMMM")}
              </SheetDescription>
            </SheetHeader>

            <div className="mt-6 space-y-5 text-sm">
              <div className="grid grid-cols-2 gap-3">
                <InfoBox
                  icon={Clock}
                  label="Horário"
                  value={`${current.start.slice(11, 16)} – ${minToTime(timeToMin(current.start.slice(11, 16)) + current.durationMin)}`}
                />
                <InfoBox icon={CalendarDays} label="Duração" value={formatDuration(current.durationMin)} />
              </div>

              <div className="rounded-lg border border-border">
                {current.serviceIds.map((id) => {
                  const s = services.find((x) => x.id === id);
                  return (
                    <div key={id} className="flex justify-between border-b border-border px-4 py-3 last:border-0">
                      <span>{s?.name ?? "Serviço removido"}</span>
                      <span className="text-muted-foreground">{s ? formatBRL(s.priceCents) : "—"}</span>
                    </div>
                  );
                })}
                <div className="flex justify-between bg-muted px-4 py-3 font-medium">
                  <span>Total</span>
                  <span>{formatBRL(current.priceCents)}</span>
                </div>
              </div>

              {client && (
                <div className="space-y-2 text-muted-foreground">
                  <p className="flex items-center gap-2">
                    <Phone className="size-3.5" /> {client.phone}
                  </p>
                  <p className="flex items-center gap-2">
                    <Mail className="size-3.5" /> {client.email}
                  </p>
                </div>
              )}

              {(current.notes || client?.notes) && (
                <div className="flex gap-2 rounded-lg bg-accent p-3 text-xs leading-relaxed">
                  <StickyNote className="mt-0.5 size-3.5 shrink-0 text-gold" />
                  <span>{current.notes ?? client?.notes}</span>
                </div>
              )}

              <div className="flex flex-wrap gap-2 border-t border-border pt-5">
                {current.status === "pendente" && (
                  <Button size="sm" onClick={() => setStatus("confirmado", "Horário confirmado")}>
                    Confirmar
                  </Button>
                )}
                {(current.status === "confirmado" || current.status === "pendente") && (
                  <>
                    <Button size="sm" variant="outline" onClick={() => setStatus("concluido", "Atendimento concluído")}>
                      Marcar concluído
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      className="text-destructive hover:text-destructive"
                      onClick={() => setStatus("cancelado", "Horário cancelado")}
                    >
                      Cancelar
                    </Button>
                  </>
                )}
                {(current.status === "cancelado" || current.status === "concluido") && (
                  <p className="text-xs text-muted-foreground">Nenhuma ação disponível para este status.</p>
                )}
              </div>
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
}

function InfoBox({ icon: Icon, label, value }: { icon: LucideIcon; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <p className="flex items-center gap-1.5 text-xs text-muted-foreground">
        <Icon className="size-3.5" /> {label}
      </p>
      <p className="mt-1 font-medium">{value}</p>
    </div>
  );
}
