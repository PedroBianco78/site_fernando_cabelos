import { createFileRoute, Link } from "@tanstack/react-router";
import { addDays, format, startOfDay, startOfMonth, startOfWeek, subWeeks } from "date-fns";
import { CalendarCheck, Percent, TrendingUp, Wallet } from "lucide-react";
import { useMemo, useState } from "react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { PageHeader, Panel, StatCard } from "@/components/admin/AdminShell";
import { AppointmentSheet } from "@/components/admin/AppointmentSheet";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { fmt } from "@/lib/dates";
import { hoursForDate, isOpenDay, timeToMin } from "@/lib/demo/scheduling";
import { useDemoState } from "@/lib/demo/store";
import type { Appointment } from "@/lib/demo/types";
import { formatBRL, formatDuration, initials } from "@/lib/format";

export const Route = createFileRoute("/admin/")({
  head: () => ({
    meta: [
      { title: "Visão geral — Painel do Salão" },
      { name: "description", content: "Indicadores do dia e do mês, próximos atendimentos e serviços mais procurados." },
    ],
  }),
  component: Dashboard,
});

function Dashboard() {
  const appointments = useDemoState((s) => s.appointments);
  const clients = useDemoState((s) => s.clients);
  const services = useDemoState((s) => s.services);
  const hours = useDemoState((s) => s.hours);
  const daysOff = useDemoState((s) => s.daysOff);
  const [open, setOpen] = useState<Appointment | null>(null);

  const stats = useMemo(() => {
    const today = startOfDay(new Date());
    const todayKey = format(today, "yyyy-MM-dd");
    const monthKey = format(startOfMonth(today), "yyyy-MM");
    const active = appointments.filter((a) => a.status !== "cancelado");
    const todays = active.filter((a) => a.start.startsWith(todayKey));
    const monthDone = appointments.filter((a) => a.start.startsWith(monthKey) && a.status === "concluido");
    const pending = appointments.filter((a) => a.status === "pendente" && a.start >= todayKey);

    // Ocupação: minutos reservados / minutos abertos na semana corrente.
    const weekStart = startOfWeek(today, { weekStartsOn: 1 });
    let openMin = 0;
    let bookedMin = 0;
    for (let i = 0; i < 7; i++) {
      const d = addDays(weekStart, i);
      if (!isOpenDay(d, hours, daysOff)) continue;
      const h = hoursForDate(d, hours)!;
      openMin +=
        timeToMin(h.end) - timeToMin(h.start) - (h.breakStart && h.breakEnd ? timeToMin(h.breakEnd) - timeToMin(h.breakStart) : 0);
      const key = format(d, "yyyy-MM-dd");
      bookedMin += active.filter((a) => a.start.startsWith(key)).reduce((sum, a) => sum + a.durationMin, 0);
    }

    const weeks = Array.from({ length: 6 }).map((_, i) => {
      const ws = startOfWeek(subWeeks(today, 5 - i), { weekStartsOn: 1 });
      const we = addDays(ws, 7);
      const [from, to] = [format(ws, "yyyy-MM-dd"), format(we, "yyyy-MM-dd")];
      const total = appointments
        .filter((a) => a.status !== "cancelado" && a.start >= from && a.start < to)
        .reduce((sum, a) => sum + a.priceCents, 0);
      return { semana: fmt(ws, "dd/MM"), valor: total / 100 };
    });

    const counts = new Map<string, number>();
    active.forEach((a) => a.serviceIds.forEach((id) => counts.set(id, (counts.get(id) ?? 0) + 1)));
    const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 5);

    return {
      todays,
      todayRevenue: todays.reduce((s, a) => s + a.priceCents, 0),
      monthRevenue: monthDone.reduce((s, a) => s + a.priceCents, 0),
      monthCount: monthDone.length,
      occupancy: openMin ? Math.round((bookedMin / openMin) * 100) : 0,
      pending,
      weeks,
      top,
    };
  }, [appointments, hours, daysOff]);

  const clientName = (id: string) => clients.find((c) => c.id === id)?.name ?? "Cliente";
  const topMax = stats.top[0]?.[1] ?? 1;

  return (
    <>
      <PageHeader
        title="Bom dia, Fernando"
        description={<span className="inline-block first-letter:uppercase">{fmt(new Date(), "EEEE, d 'de' MMMM 'de' yyyy")}</span>}
        actions={
          <Button asChild size="sm">
            <Link to="/admin/agenda">Abrir agenda</Link>
          </Button>
        }
      />

      <div className="grid grid-cols-2 gap-3 md:gap-4 lg:grid-cols-4">
        <StatCard
          icon={CalendarCheck}
          label="Atendimentos hoje"
          value={String(stats.todays.length)}
          hint={stats.pending.length ? `${stats.pending.length} pendentes de confirmação` : "Nenhum pendente"}
        />
        <StatCard icon={Wallet} label="Previsto hoje" value={formatBRL(stats.todayRevenue)} />
        <StatCard
          icon={TrendingUp}
          label="Faturado no mês"
          value={formatBRL(stats.monthRevenue)}
          hint={`${stats.monthCount} atendimentos concluídos`}
        />
        <StatCard icon={Percent} label="Ocupação da semana" value={`${stats.occupancy}%`} hint="Minutos reservados / abertos" />
      </div>

      <div className="mt-4 grid gap-4 md:mt-6 lg:grid-cols-[1.3fr_1fr]">
        <Panel
          title="Agenda de hoje"
          action={
            <Link to="/admin/agenda" className="text-xs text-muted-foreground hover:text-foreground">
              Ver tudo →
            </Link>
          }
        >
          {stats.todays.length === 0 ? (
            <p className="px-5 py-12 text-center text-sm text-muted-foreground">Nenhum atendimento hoje.</p>
          ) : (
            <ul className="divide-y divide-border">
              {stats.todays.map((a) => (
                <li key={a.id}>
                  <button onClick={() => setOpen(a)} className="flex w-full items-center gap-4 px-5 py-3.5 text-left hover:bg-muted/60">
                    <span className="w-12 text-sm font-medium tabular-nums">{a.start.slice(11, 16)}</span>
                    <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-medium">
                      {initials(clientName(a.clientId))}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{clientName(a.clientId)}</span>
                      <span className="block truncate text-xs text-muted-foreground">
                        {a.serviceIds.map((id) => services.find((s) => s.id === id)?.name).join(" + ")} ·{" "}
                        {formatDuration(a.durationMin)}
                      </span>
                    </span>
                    <StatusBadge status={a.status} className="hidden sm:inline-flex" />
                  </button>
                </li>
              ))}
            </ul>
          )}
        </Panel>

        <Panel title="Serviços mais procurados">
          <ul className="space-y-4 p-5">
            {stats.top.map(([id, count]) => (
              <li key={id}>
                <div className="flex justify-between text-sm">
                  <span>{services.find((s) => s.id === id)?.name ?? "—"}</span>
                  <span className="text-muted-foreground tabular-nums">{count}</span>
                </div>
                <div className="mt-1.5 h-1.5 overflow-hidden rounded-full bg-muted">
                  <div className="h-full rounded-full bg-gold" style={{ width: `${(count / topMax) * 100}%` }} />
                </div>
              </li>
            ))}
          </ul>
        </Panel>
      </div>

      <Panel title="Faturamento por semana (previsto + realizado)" className="mt-4 md:mt-6">
        <div className="h-64 p-4">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={stats.weeks}>
              <CartesianGrid vertical={false} stroke="var(--color-border)" />
              <XAxis dataKey="semana" tickLine={false} axisLine={false} fontSize={12} stroke="var(--color-muted-foreground)" />
              <YAxis
                tickLine={false}
                axisLine={false}
                fontSize={12}
                width={60}
                stroke="var(--color-muted-foreground)"
                tickFormatter={(v: number) => `R$ ${(v / 1000).toFixed(1)}k`}
              />
              <Tooltip
                cursor={{ fill: "var(--color-muted)" }}
                formatter={(v: number) => formatBRL(v * 100)}
                contentStyle={{ borderRadius: 8, border: "1px solid var(--color-border)", fontSize: 12 }}
              />
              <Bar dataKey="valor" name="Faturamento" fill="var(--color-gold)" radius={[4, 4, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </Panel>

      <AppointmentSheet appt={open} onOpenChange={(o) => !o && setOpen(null)} />
    </>
  );
}
