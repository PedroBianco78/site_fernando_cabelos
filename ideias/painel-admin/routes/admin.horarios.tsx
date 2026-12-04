import { createFileRoute } from "@tanstack/react-router";
import { format } from "date-fns";
import { CalendarOff, Plus, Trash2, TriangleAlert } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader, Panel } from "@/components/admin/AdminShell";
import { Field } from "@/components/admin/form-bits";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { toast } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import { WEEKDAY_LABELS } from "@/data/salon";
import { fmt } from "@/lib/dates";
import { findConflicts, timeToMin, validateHours } from "@/lib/demo/scheduling";
import { demoActions, useDemoState } from "@/lib/demo/store";
import type { BusinessHours, DayOff } from "@/lib/demo/types";
import { formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/horarios")({
  head: () => ({
    meta: [
      { title: "Horários — Painel do Salão" },
      { name: "description", content: "Horário de funcionamento, pausas e folgas." },
    ],
  }),
  component: HoursPage,
});

/** Segunda primeiro, domingo por último. */
const WEEK_ORDER = [1, 2, 3, 4, 5, 6, 0];

function HoursPage() {
  const hours = useDemoState((s) => s.hours);
  const daysOff = useDemoState((s) => s.daysOff);
  // Remonta o editor quando o estado salvo muda (ex.: "Restaurar dados").
  return <HoursEditor key={JSON.stringify([hours, daysOff])} savedHours={hours} savedDaysOff={daysOff} />;
}

function HoursEditor({ savedHours, savedDaysOff }: { savedHours: BusinessHours[]; savedDaysOff: DayOff[] }) {
  const appointments = useDemoState((s) => s.appointments);
  const clients = useDemoState((s) => s.clients);
  const [hours, setHours] = useState(savedHours);
  const [daysOff, setDaysOff] = useState(savedDaysOff);
  const [offDate, setOffDate] = useState("");
  const [offReason, setOffReason] = useState("");
  const [offError, setOffError] = useState<string>();
  const today = format(new Date(), "yyyy-MM-dd");

  const errors = useMemo(() => new Map(hours.map((h) => [h.weekday, validateHours(h)])), [hours]);
  const hasErrors = [...errors.values()].some(Boolean);
  const dirty = JSON.stringify(hours) !== JSON.stringify(savedHours) || JSON.stringify(daysOff) !== JSON.stringify(savedDaysOff);
  const conflicts = useMemo(
    () => (hasErrors ? [] : findConflicts(appointments, hours, daysOff, new Date())),
    [appointments, hours, daysOff, hasErrors],
  );

  const patchDay = (weekday: number, patch: Partial<BusinessHours>) =>
    setHours((list) => list.map((h) => (h.weekday === weekday ? { ...h, ...patch } : h)));

  const addDayOff = () => {
    if (!offDate) return setOffError("Escolha a data.");
    if (offDate < today) return setOffError("Escolha uma data a partir de hoje.");
    if (daysOff.some((d) => d.date === offDate)) return setOffError("Essa data já está na lista.");
    setDaysOff((list) =>
      [...list, { date: offDate, reason: offReason.trim() || "Folga" }].sort((a, b) => a.date.localeCompare(b.date)),
    );
    setOffDate("");
    setOffReason("");
    setOffError(undefined);
  };

  const save = () => {
    demoActions.setHours(hours, daysOff);
    toast.success("Horários salvos", {
      description: "O agendamento online já usa os novos horários nesta demonstração.",
    });
  };

  const weeklyMin = hours.reduce((sum, h) => {
    if (!h.open || errors.get(h.weekday)) return sum;
    const pause = h.breakStart && h.breakEnd ? timeToMin(h.breakEnd) - timeToMin(h.breakStart) : 0;
    return sum + timeToMin(h.end) - timeToMin(h.start) - pause;
  }, 0);
  const clientName = (id: string) => clients.find((c) => c.id === id)?.name ?? "Cliente";

  return (
    <>
      <PageHeader
        title="Horários"
        description={`Base para os horários oferecidos no agendamento online · ${formatDuration(weeklyMin)} de atendimento por semana.`}
        actions={
          <>
            {dirty && (
              <Button
                size="sm"
                variant="ghost"
                onClick={() => {
                  setHours(savedHours);
                  setDaysOff(savedDaysOff);
                }}
              >
                Descartar
              </Button>
            )}
            <Button size="sm" onClick={save} disabled={!dirty || hasErrors}>
              Salvar horários
            </Button>
          </>
        }
      />

      {conflicts.length > 0 && (
        <div className="mb-4 flex gap-3 rounded-lg border border-gold/50 bg-accent px-4 py-3 text-sm" role="status">
          <TriangleAlert className="mt-0.5 size-4 shrink-0 text-gold" />
          <div>
            <p className="font-medium">{conflicts.length} agendamento(s) marcado(s) ficariam fora deste horário</p>
            <p className="mt-0.5 text-xs text-muted-foreground">
              {conflicts
                .slice(0, 4)
                .map((a) => `${fmt(a.start, "dd/MM HH:mm")} · ${clientName(a.clientId)}`)
                .join(" — ")}
              {conflicts.length > 4 && ` e mais ${conflicts.length - 4}`}. Eles continuam na agenda; avise as clientes para
              remarcar.
            </p>
          </div>
        </div>
      )}

      <div className="grid gap-6 xl:grid-cols-[1fr_360px]">
        <Panel title="Funcionamento semanal">
          <ul className="divide-y divide-border">
            {WEEK_ORDER.map((wd) => {
              const h = hours.find((x) => x.weekday === wd)!;
              const error = errors.get(wd);
              const hasBreak = !!(h.breakStart || h.breakEnd);
              const label = WEEKDAY_LABELS[wd];
              return (
                <li key={wd} className="px-5 py-4">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-3">
                    <label className="flex w-36 items-center gap-3">
                      <Switch checked={h.open} onCheckedChange={(open) => patchDay(wd, { open })} aria-label={`${label} aberto`} />
                      <span className={cn("font-medium", !h.open && "text-muted-foreground")}>{label}</span>
                    </label>
                    {h.open ? (
                      <>
                        <TimeRange
                          label="Expediente"
                          start={h.start}
                          end={h.end}
                          onStart={(start) => patchDay(wd, { start })}
                          onEnd={(end) => patchDay(wd, { end })}
                          day={label}
                        />
                        {hasBreak ? (
                          <div className="flex flex-wrap items-center gap-2">
                            <TimeRange
                              label="Pausa"
                              start={h.breakStart ?? ""}
                              end={h.breakEnd ?? ""}
                              onStart={(breakStart) => patchDay(wd, { breakStart })}
                              onEnd={(breakEnd) => patchDay(wd, { breakEnd })}
                              day={label}
                            />
                            <Button
                              variant="ghost"
                              size="icon"
                              className="size-8"
                              aria-label="Remover pausa"
                              onClick={() => patchDay(wd, { breakStart: undefined, breakEnd: undefined })}
                            >
                              <Trash2 className="size-3.5" />
                            </Button>
                          </div>
                        ) : (
                          <Button
                            variant="ghost"
                            size="sm"
                            className="h-8 text-xs"
                            onClick={() => patchDay(wd, { breakStart: "12:00", breakEnd: "13:00" })}
                          >
                            <Plus className="size-3.5" /> Pausa
                          </Button>
                        )}
                      </>
                    ) : (
                      <span className="text-sm text-muted-foreground">Fechado</span>
                    )}
                  </div>
                  {error && (
                    <p className="mt-2 text-xs text-destructive" role="alert">
                      {error}
                    </p>
                  )}
                </li>
              );
            })}
          </ul>
        </Panel>

        <Panel title="Folgas e feriados" className="self-start">
          <div className="space-y-3 border-b border-border p-5">
            <div className="grid grid-cols-[1fr_1.2fr] gap-2">
              <Field label="Data" htmlFor="off-date">
                <Input id="off-date" type="date" min={today} value={offDate} onChange={(e) => setOffDate(e.target.value)} />
              </Field>
              <Field label="Motivo" htmlFor="off-reason">
                <Input
                  id="off-reason"
                  value={offReason}
                  onChange={(e) => setOffReason(e.target.value)}
                  placeholder="Folga"
                  maxLength={40}
                />
              </Field>
            </div>
            {offError && (
              <p className="text-xs text-destructive" role="alert">
                {offError}
              </p>
            )}
            <Button size="sm" variant="outline" className="w-full" onClick={addDayOff}>
              <CalendarOff className="size-4" /> Adicionar folga
            </Button>
          </div>
          {daysOff.length === 0 ? (
            <p className="px-5 py-8 text-center text-sm text-muted-foreground">Nenhuma folga cadastrada.</p>
          ) : (
            <ul className="divide-y divide-border">
              {daysOff.map((d) => (
                <li
                  key={d.date}
                  className={cn("flex items-center justify-between px-5 py-3 text-sm", d.date < today && "text-muted-foreground")}
                >
                  <div>
                    <p className="font-medium first-letter:uppercase">{fmt(d.date, "EEEE, dd/MM/yyyy")}</p>
                    <p className="text-xs text-muted-foreground">
                      {d.reason}
                      {d.date < today && " · já passou"}
                    </p>
                  </div>
                  <Button
                    variant="ghost"
                    size="icon"
                    className="size-8 text-destructive hover:text-destructive"
                    aria-label={`Remover folga de ${fmt(d.date, "dd/MM")}`}
                    onClick={() => setDaysOff((list) => list.filter((x) => x.date !== d.date))}
                  >
                    <Trash2 className="size-3.5" />
                  </Button>
                </li>
              ))}
            </ul>
          )}
          <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
            Lembre de clicar em “Salvar horários”. Modo demonstração: vale apenas nesta aba.
          </p>
        </Panel>
      </div>
    </>
  );
}

function TimeRange({
  label,
  start,
  end,
  onStart,
  onEnd,
  day,
}: {
  label: string;
  start: string;
  end: string;
  onStart: (v: string) => void;
  onEnd: (v: string) => void;
  day: string;
}) {
  return (
    <div className="flex items-center gap-2 text-sm">
      <span className="w-16 text-xs text-muted-foreground sm:w-20">{label}</span>
      <Input
        type="time"
        step={900}
        value={start}
        onChange={(e) => onStart(e.target.value)}
        className="h-8 w-[6.5rem] sm:w-28"
        aria-label={`${label} de ${day}: início`}
      />
      <span className="text-muted-foreground">às</span>
      <Input
        type="time"
        step={900}
        value={end}
        onChange={(e) => onEnd(e.target.value)}
        className="h-8 w-[6.5rem] sm:w-28"
        aria-label={`${label} de ${day}: fim`}
      />
    </div>
  );
}
