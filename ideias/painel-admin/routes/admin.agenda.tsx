import { createFileRoute } from "@tanstack/react-router";
import {
  addDays,
  addMonths,
  addWeeks,
  eachDayOfInterval,
  endOfMonth,
  endOfWeek,
  format,
  isSameMonth,
  isToday,
  startOfMonth,
  startOfWeek,
} from "date-fns";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader, Panel } from "@/components/admin/AdminShell";
import { AppointmentSheet } from "@/components/admin/AppointmentSheet";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/dates";
import { endTime, hoursForDate, isDayOff, timeToMin } from "@/lib/demo/scheduling";
import { useDemoState } from "@/lib/demo/store";
import type { Appointment, AppointmentStatus, BusinessHours, DayOff } from "@/lib/demo/types";
import { formatBRL, formatDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/agenda")({
  head: () => ({
    meta: [
      { title: "Agenda — Painel do Salão" },
      { name: "description", content: "Visões diária, semanal e mensal dos atendimentos." },
    ],
  }),
  component: AgendaPage,
});

type View = "dia" | "semana" | "mes";
const VIEWS: { id: View; label: string }[] = [
  { id: "dia", label: "Dia" },
  { id: "semana", label: "Semana" },
  { id: "mes", label: "Mês" },
];

const STATUS_STYLE: Record<AppointmentStatus, string> = {
  confirmado: "border-l-gold bg-champagne/60 text-foreground",
  pendente: "border-l-gold/70 border-dashed bg-card text-foreground ring-1 ring-inset ring-gold/40",
  concluido: "border-l-muted-foreground/40 bg-muted text-muted-foreground",
  cancelado: "border-l-destructive/50 bg-destructive/5 text-muted-foreground line-through",
};

const dayKey = (d: Date) => format(d, "yyyy-MM-dd");

function AgendaPage() {
  const appointments = useDemoState((s) => s.appointments);
  const clients = useDemoState((s) => s.clients);
  const services = useDemoState((s) => s.services);
  const hours = useDemoState((s) => s.hours);
  const daysOff = useDemoState((s) => s.daysOff);

  const [view, setView] = useState<View>("semana");
  const [cursor, setCursor] = useState(() => new Date());
  const [showCancelled, setShowCancelled] = useState(false);
  const [open, setOpen] = useState<Appointment | null>(null);

  const byDay = useMemo(() => {
    const map = new Map<string, Appointment[]>();
    appointments.forEach((a) => {
      if (!showCancelled && a.status === "cancelado") return;
      const k = a.start.slice(0, 10);
      map.set(k, [...(map.get(k) ?? []), a]);
    });
    return map;
  }, [appointments, showCancelled]);

  const clientName = (id: string) => clients.find((c) => c.id === id)?.name ?? "Cliente";
  const serviceNames = (ids: string[]) =>
    ids.map((id) => services.find((s) => s.id === id)?.name ?? "Serviço removido").join(" + ");

  const move = (dir: number) =>
    setCursor((c) => (view === "dia" ? addDays(c, dir) : view === "semana" ? addWeeks(c, dir) : addMonths(c, dir)));

  const weekStart = startOfWeek(cursor, { weekStartsOn: 1 });
  const title =
    view === "dia"
      ? fmt(cursor, "EEEE, d 'de' MMMM")
      : view === "semana"
        ? `${fmt(weekStart, "d MMM")} – ${fmt(addDays(weekStart, 6), "d MMM yyyy")}`
        : fmt(cursor, "MMMM 'de' yyyy");

  const days = view === "dia" ? [cursor] : view === "semana" ? eachDayOfInterval({ start: weekStart, end: addDays(weekStart, 6) }) : [];
  const inRange = days.flatMap((d) => byDay.get(dayKey(d)) ?? []).filter((a) => a.status !== "cancelado");

  return (
    <>
      <PageHeader title="Agenda" description="Clique em um horário para ver detalhes, confirmar ou cancelar." />
      <Panel>
        <div className="flex flex-col gap-3 border-b border-border px-4 py-3 md:flex-row md:items-center md:justify-between md:px-5">
          <div className="flex items-center gap-2">
            <Button variant="outline" size="icon" className="size-8" onClick={() => move(-1)} aria-label="Anterior">
              <ChevronLeft className="size-4" />
            </Button>
            <Button variant="outline" size="icon" className="size-8" onClick={() => move(1)} aria-label="Próximo">
              <ChevronRight className="size-4" />
            </Button>
            <Button variant="ghost" size="sm" onClick={() => setCursor(new Date())}>
              Hoje
            </Button>
            <h2 className="ml-1 text-base font-medium first-letter:uppercase">{title}</h2>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <label className="flex items-center gap-2 text-xs text-muted-foreground">
              <input
                type="checkbox"
                checked={showCancelled}
                onChange={(e) => setShowCancelled(e.target.checked)}
                className="accent-[var(--color-gold)]"
              />
              Mostrar cancelados
            </label>
            <div className="flex rounded-md border border-border p-0.5" role="tablist" aria-label="Visualização">
              {VIEWS.map((v) => (
                <button
                  key={v.id}
                  role="tab"
                  aria-selected={view === v.id}
                  onClick={() => setView(v.id)}
                  className={cn(
                    "rounded px-3 py-1 text-xs transition-colors",
                    view === v.id ? "bg-primary text-primary-foreground" : "text-muted-foreground hover:text-foreground",
                  )}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        {view !== "mes" && (
          <div className="flex flex-wrap gap-x-6 gap-y-1 border-b border-border px-5 py-2.5 text-xs text-muted-foreground">
            <span>
              <strong className="font-medium text-foreground">{inRange.length}</strong> atendimentos
            </span>
            <span>
              <strong className="font-medium text-foreground">
                {formatDuration(inRange.reduce((s, a) => s + a.durationMin, 0))}
              </strong>{" "}
              reservados
            </span>
            <span>
              <strong className="font-medium text-foreground">{formatBRL(inRange.reduce((s, a) => s + a.priceCents, 0))}</strong>{" "}
              previstos
            </span>
          </div>
        )}

        {view === "mes" ? (
          <MonthGrid
            cursor={cursor}
            byDay={byDay}
            hours={hours}
            daysOff={daysOff}
            clientName={clientName}
            onPickDay={(d) => {
              setCursor(d);
              setView("dia");
            }}
          />
        ) : (
          <TimeGrid
            days={days}
            byDay={byDay}
            hours={hours}
            daysOff={daysOff}
            clientName={clientName}
            serviceNames={serviceNames}
            onOpen={setOpen}
            compact={view === "semana"}
          />
        )}
        <Legend />
      </Panel>
      <AppointmentSheet appt={open} onOpenChange={(o) => !o && setOpen(null)} />
    </>
  );
}

function Legend() {
  return (
    <div className="flex flex-wrap gap-4 border-t border-border px-5 py-3 text-xs text-muted-foreground">
      {(
        [
          ["confirmado", "Confirmado"],
          ["pendente", "Pendente"],
          ["concluido", "Concluído"],
          ["cancelado", "Cancelado"],
        ] as const
      ).map(([status, label]) => (
        <span key={status} className="flex items-center gap-1.5">
          <span className={cn("h-3 w-4 rounded-sm border-l-2", STATUS_STYLE[status])} /> {label}
        </span>
      ))}
      <span className="flex items-center gap-1.5">
        <span className="h-3 w-4 rounded-sm bg-stripes" /> Pausa / fechado
      </span>
    </div>
  );
}

/** Faixa de horas exibida: do menor horário de abertura ao maior fechamento (mín. 9h–18h). */
function gridRange(hours: BusinessHours[]) {
  const open = hours.filter((h) => h.open);
  const start = Math.min(...open.map((h) => timeToMin(h.start)), 540);
  const end = Math.max(...open.map((h) => timeToMin(h.end)), 1080);
  return { start: Math.floor(start / 60) * 60, end: Math.ceil(end / 60) * 60 };
}

function TimeGrid({
  days,
  byDay,
  hours,
  daysOff,
  clientName,
  serviceNames,
  onOpen,
  compact,
}: {
  days: Date[];
  byDay: Map<string, Appointment[]>;
  hours: BusinessHours[];
  daysOff: DayOff[];
  clientName: (id: string) => string;
  serviceNames: (ids: string[]) => string;
  onOpen: (a: Appointment) => void;
  compact: boolean;
}) {
  const { start, end } = gridRange(hours);
  const ppm = compact ? 0.9 : 1.2; // pixels por minuto
  const height = (end - start) * ppm;
  const marks = Array.from({ length: (end - start) / 60 + 1 }, (_, i) => start + i * 60);

  return (
    <div className="relative overflow-x-auto">
      <div
        className={cn("grid", compact ? "min-w-[820px]" : "min-w-0")}
        style={{ gridTemplateColumns: `3.5rem repeat(${days.length}, minmax(0, 1fr))` }}
      >
        <div className="sticky left-0 z-10 border-b border-border bg-card" />
        {days.map((d) => {
          const closed = !hoursForDate(d, hours)?.open || isDayOff(d, daysOff);
          return (
            <div key={d.toISOString()} className="border-b border-l border-border px-2 py-2 text-center">
              <p className="text-[0.65rem] tracking-[0.15em] text-muted-foreground uppercase">{fmt(d, "EEE")}</p>
              <p
                className={cn(
                  "mx-auto mt-0.5 flex size-7 items-center justify-center rounded-full text-sm",
                  isToday(d) && "bg-primary text-primary-foreground",
                )}
              >
                {format(d, "d")}
              </p>
              {closed && (
                <p className="text-[0.65rem] text-muted-foreground">
                  {isDayOff(d, daysOff) ? daysOff.find((x) => x.date === dayKey(d))?.reason : "Fechado"}
                </p>
              )}
            </div>
          );
        })}

        <div className="sticky left-0 z-10 bg-card" style={{ height }}>
          {marks.slice(0, -1).map((m) => (
            <div key={m} className="relative text-right" style={{ height: 60 * ppm }}>
              <span className="absolute -top-2 right-2 text-[0.65rem] tabular-nums text-muted-foreground">
                {`${String(m / 60).padStart(2, "0")}:00`}
              </span>
            </div>
          ))}
        </div>

        {days.map((d) => {
          const h = hoursForDate(d, hours);
          const closed = !h?.open || isDayOff(d, daysOff);
          const list = byDay.get(dayKey(d)) ?? [];
          const stripe = (from: number, to: number, key: string) =>
            to > from && (
              <div key={key} className="bg-stripes absolute inset-x-0" style={{ top: (from - start) * ppm, height: (to - from) * ppm }} />
            );
          return (
            <div key={d.toISOString()} className="relative border-l border-border" style={{ height }}>
              {marks.slice(1, -1).map((m) => (
                <div key={m} className="absolute inset-x-0 border-t border-border/70" style={{ top: (m - start) * ppm }} />
              ))}
              {closed
                ? stripe(start, end, "closed")
                : [
                    stripe(start, timeToMin(h!.start), "before"),
                    stripe(timeToMin(h!.end), end, "after"),
                    h!.breakStart && h!.breakEnd ? stripe(timeToMin(h!.breakStart), timeToMin(h!.breakEnd), "break") : null,
                  ]}
              {isToday(d) && <NowLine start={start} end={end} ppm={ppm} />}
              {list.map((a) => {
                const top = timeToMin(a.start.slice(11, 16));
                const small = a.durationMin * ppm < 44;
                return (
                  <button
                    key={a.id}
                    onClick={() => onOpen(a)}
                    className={cn(
                      "absolute inset-x-1 overflow-hidden rounded-md border-l-[3px] px-2 py-1 text-left text-xs shadow-sm transition-shadow hover:z-10 hover:shadow-md",
                      STATUS_STYLE[a.status],
                    )}
                    style={{ top: (top - start) * ppm + 1, height: a.durationMin * ppm - 2 }}
                    title={`${clientName(a.clientId)} · ${serviceNames(a.serviceIds)}`}
                  >
                    <span className="font-medium tabular-nums">{a.start.slice(11, 16)}</span>
                    {small ? (
                      <span className="ml-1 truncate">{clientName(a.clientId).split(" ")[0]}</span>
                    ) : (
                      <>
                        <span className="ml-1 opacity-70">– {endTime(a.start, a.durationMin)}</span>
                        <span className="block truncate font-medium">{clientName(a.clientId)}</span>
                        <span className="block truncate opacity-75">{serviceNames(a.serviceIds)}</span>
                      </>
                    )}
                  </button>
                );
              })}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function NowLine({ start, end, ppm }: { start: number; end: number; ppm: number }) {
  const now = new Date();
  const m = now.getHours() * 60 + now.getMinutes();
  if (m < start || m > end) return null;
  return (
    <div className="pointer-events-none absolute inset-x-0 z-20 flex items-center" style={{ top: (m - start) * ppm }}>
      <span className="-ml-1 size-2 rounded-full bg-destructive" />
      <span className="h-px flex-1 bg-destructive" />
    </div>
  );
}

function MonthGrid({
  cursor,
  byDay,
  hours,
  daysOff,
  clientName,
  onPickDay,
}: {
  cursor: Date;
  byDay: Map<string, Appointment[]>;
  hours: BusinessHours[];
  daysOff: DayOff[];
  clientName: (id: string) => string;
  onPickDay: (d: Date) => void;
}) {
  const days = eachDayOfInterval({
    start: startOfWeek(startOfMonth(cursor), { weekStartsOn: 1 }),
    end: endOfWeek(endOfMonth(cursor), { weekStartsOn: 1 }),
  });
  return (
    <div className="relative overflow-x-auto">
      <div className="grid min-w-[700px] grid-cols-7">
        {["Seg", "Ter", "Qua", "Qui", "Sex", "Sáb", "Dom"].map((w) => (
          <div
            key={w}
            className="border-r border-b border-border px-2 py-2 text-center text-[0.65rem] [&:nth-child(7n)]:border-r-0 tracking-[0.15em] text-muted-foreground uppercase"
          >
            {w}
          </div>
        ))}
        {days.map((d) => {
          const list = (byDay.get(dayKey(d)) ?? []).filter((a) => a.status !== "cancelado");
          const closed = !hoursForDate(d, hours)?.open || isDayOff(d, daysOff);
          const off = daysOff.find((x) => x.date === dayKey(d));
          return (
            <button
              key={d.toISOString()}
              onClick={() => onPickDay(d)}
              className={cn(
                "flex min-h-28 flex-col gap-1 border-r border-b border-border p-2 text-left transition-colors hover:bg-muted/60 [&:nth-child(7n)]:border-r-0",
                !isSameMonth(d, cursor) && "opacity-40",
                closed && "bg-stripes",
              )}
            >
              <span className="flex items-center justify-between">
                <span
                  className={cn(
                    "flex size-6 items-center justify-center rounded-full text-xs",
                    isToday(d) && "bg-primary text-primary-foreground",
                  )}
                >
                  {format(d, "d")}
                </span>
                {list.length > 0 && <span className="text-[0.65rem] text-muted-foreground">{list.length}</span>}
              </span>
              {off && <span className="truncate text-[0.65rem] text-muted-foreground">{off.reason}</span>}
              {list.slice(0, 3).map((a) => (
                <span key={a.id} className={cn("truncate rounded-sm border-l-2 px-1.5 py-0.5 text-[0.68rem]", STATUS_STYLE[a.status])}>
                  <span className="tabular-nums">{a.start.slice(11, 16)}</span> {clientName(a.clientId).split(" ")[0]}
                </span>
              ))}
              {list.length > 3 && <span className="text-[0.65rem] text-muted-foreground">+{list.length - 3} mais</span>}
            </button>
          );
        })}
      </div>
    </div>
  );
}
