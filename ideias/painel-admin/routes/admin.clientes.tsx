import { createFileRoute } from "@tanstack/react-router";
import { CalendarClock, Mail, Phone, Search } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader, Panel } from "@/components/admin/AdminShell";
import { FilterTabs } from "@/components/admin/form-bits";
import { StatusBadge } from "@/components/admin/StatusBadge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Sheet, SheetContent, SheetDescription, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toast } from "@/components/ui/sonner";
import { Textarea } from "@/components/ui/textarea";
import { fmt, nowISO } from "@/lib/dates";
import { demoActions, useDemoState } from "@/lib/demo/store";
import type { Appointment, Client } from "@/lib/demo/types";
import { formatBRL, initials } from "@/lib/format";

export const Route = createFileRoute("/admin/clientes")({
  head: () => ({
    meta: [
      { title: "Clientes — Painel do Salão" },
      { name: "description", content: "Lista de clientes com busca, ficha e histórico." },
    ],
  }),
  component: ClientsPage,
});

const NO_RETURN_DAYS = 60;
type Filter = "todas" | "com-horario" | "sem-retorno";

interface Row {
  client: Client;
  history: Appointment[];
  visits: number;
  spentCents: number;
  last?: Appointment;
  next?: Appointment;
}

function ClientsPage() {
  const clients = useDemoState((s) => s.clients);
  const appointments = useDemoState((s) => s.appointments);
  const [query, setQuery] = useState("");
  const [filter, setFilter] = useState<Filter>("todas");
  const [openId, setOpenId] = useState<string | null>(null);

  const rows = useMemo<Row[]>(() => {
    const now = nowISO();
    return clients
      .map((client) => {
        const history = appointments
          .filter((a) => a.clientId === client.id)
          .sort((a, b) => b.start.localeCompare(a.start));
        const done = history.filter((a) => a.status === "concluido");
        const upcoming = history.filter((a) => a.start >= now && (a.status === "confirmado" || a.status === "pendente"));
        return {
          client,
          history,
          visits: done.length,
          spentCents: done.reduce((s, a) => s + a.priceCents, 0),
          last: done[0],
          next: upcoming[upcoming.length - 1],
        };
      })
      .sort((a, b) => a.client.name.localeCompare(b.client.name, "pt-BR"));
  }, [clients, appointments]);

  const cutoff = fmt(new Date(Date.now() - NO_RETURN_DAYS * 864e5), "yyyy-MM-dd");
  const noReturn = (r: Row) => !r.next && (!r.last || r.last.start < cutoff);
  const matchesFilter = (r: Row) => (filter === "todas" ? true : filter === "com-horario" ? !!r.next : noReturn(r));

  const q = query.trim().toLowerCase();
  const digits = q.replace(/\D/g, "");
  const visible = rows.filter(
    (r) =>
      matchesFilter(r) &&
      (!q ||
        r.client.name.toLowerCase().includes(q) ||
        r.client.email.toLowerCase().includes(q) ||
        (digits.length >= 3 && r.client.phone.replace(/\D/g, "").includes(digits))),
  );
  const openRow = rows.find((r) => r.client.id === openId) ?? null;

  return (
    <>
      <PageHeader title="Clientes" description={`${clients.length} clientes cadastradas.`} />
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterTabs
          value={filter}
          onChange={setFilter}
          options={[
            { id: "todas", label: "Todas", count: rows.length },
            { id: "com-horario", label: "Com horário marcado", count: rows.filter((r) => r.next).length },
            { id: "sem-retorno", label: `Sem retorno há ${NO_RETURN_DAYS}+ dias`, count: rows.filter(noReturn).length },
          ]}
        />
        <div className="relative md:w-72">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Nome, e-mail ou telefone"
            className="pl-9"
            aria-label="Buscar cliente"
          />
        </div>
      </div>

      <Panel>
        {visible.length === 0 ? (
          <p className="px-6 py-16 text-center text-sm text-muted-foreground">Nenhuma cliente encontrada.</p>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[760px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-5 py-3 font-normal">Cliente</th>
                  <th className="px-3 py-3 font-normal">Telefone</th>
                  <th className="px-3 py-3 font-normal">Atendimentos</th>
                  <th className="px-3 py-3 font-normal">Última visita</th>
                  <th className="px-3 py-3 font-normal">Próximo horário</th>
                  <th className="px-5 py-3 text-right font-normal">Total gasto</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visible.map((r) => (
                  <tr key={r.client.id} onClick={() => setOpenId(r.client.id)} className="cursor-pointer hover:bg-muted/40">
                    <td className="px-5 py-3">
                      <button className="flex items-center gap-3 text-left" onClick={() => setOpenId(r.client.id)}>
                        <span className="flex size-9 shrink-0 items-center justify-center rounded-full bg-accent text-xs font-medium">
                          {initials(r.client.name)}
                        </span>
                        <span className="min-w-0">
                          <span className="block truncate font-medium">{r.client.name}</span>
                          <span className="block truncate text-xs text-muted-foreground">{r.client.email}</span>
                        </span>
                      </button>
                    </td>
                    <td className="px-3 py-3 tabular-nums text-muted-foreground">{r.client.phone}</td>
                    <td className="px-3 py-3 tabular-nums">{r.visits}</td>
                    <td className="px-3 py-3 text-muted-foreground">{r.last ? fmt(r.last.start, "dd/MM/yyyy") : "—"}</td>
                    <td className="px-3 py-3">
                      {r.next ? (
                        <span className="tabular-nums">{fmt(r.next.start, "dd/MM 'às' HH:mm")}</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </td>
                    <td className="px-5 py-3 text-right tabular-nums">{formatBRL(r.spentCents)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Sheet open={!!openRow} onOpenChange={(o) => !o && setOpenId(null)}>
        <SheetContent className="theme-admin w-full overflow-y-auto font-sans sm:max-w-md">
          {openRow && <ClientDetail key={openRow.client.id} row={openRow} />}
        </SheetContent>
      </Sheet>
    </>
  );
}

function ClientDetail({ row }: { row: Row }) {
  const services = useDemoState((s) => s.services);
  const { client, history, visits, spentCents, next } = row;
  const [notes, setNotes] = useState(client.notes ?? "");
  const names = (ids: string[]) => ids.map((id) => services.find((s) => s.id === id)?.name ?? "Serviço removido").join(" + ");

  return (
    <>
      <SheetHeader className="text-left">
        <div className="flex items-center gap-3">
          <span className="flex size-12 items-center justify-center rounded-full bg-accent text-sm font-medium">
            {initials(client.name)}
          </span>
          <div>
            <SheetTitle className="text-xl font-medium">{client.name}</SheetTitle>
            <SheetDescription>Cliente desde {fmt(client.since, "MMMM 'de' yyyy")}</SheetDescription>
          </div>
        </div>
      </SheetHeader>

      <div className="mt-6 space-y-6 text-sm">
        <div className="space-y-2 text-muted-foreground">
          <a href={`tel:${client.phone.replace(/\D/g, "")}`} className="flex items-center gap-2 hover:text-foreground">
            <Phone className="size-3.5" /> {client.phone}
          </a>
          <a href={`mailto:${client.email}`} className="flex items-center gap-2 hover:text-foreground">
            <Mail className="size-3.5" /> {client.email}
          </a>
        </div>

        <div className="grid grid-cols-3 gap-2">
          <MiniStat label="Visitas" value={String(visits)} />
          <MiniStat label="Total gasto" value={formatBRL(spentCents)} />
          <MiniStat label="Ticket médio" value={visits ? formatBRL(Math.round(spentCents / visits)) : "—"} />
        </div>

        {next && (
          <div className="flex items-center gap-3 rounded-lg border border-gold/40 bg-accent px-4 py-3">
            <CalendarClock className="size-4 text-gold" />
            <div>
              <p className="font-medium first-letter:uppercase">{fmt(next.start, "EEEE, d 'de' MMMM 'às' HH:mm")}</p>
              <p className="text-xs text-muted-foreground">{names(next.serviceIds)}</p>
            </div>
          </div>
        )}

        <div>
          <p className="mb-2 font-medium">Observações</p>
          <Textarea
            rows={3}
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            placeholder="Preferências, alergias, fórmulas de cor…"
          />
          {notes !== (client.notes ?? "") && (
            <div className="mt-2 flex justify-end">
              <Button
                size="sm"
                onClick={() => {
                  demoActions.updateClientNotes(client.id, notes.trim());
                  toast.success("Observações salvas", { description: "Alteração apenas nesta demonstração." });
                }}
              >
                Salvar observações
              </Button>
            </div>
          )}
        </div>

        <div>
          <p className="mb-2 font-medium">Histórico</p>
          {history.length === 0 ? (
            <p className="text-muted-foreground">Nenhum atendimento ainda.</p>
          ) : (
            <ul className="divide-y divide-border rounded-lg border border-border">
              {history.map((a) => (
                <li key={a.id} className="flex items-start justify-between gap-3 px-4 py-3">
                  <div className="min-w-0">
                    <p className="tabular-nums">{fmt(a.start, "dd/MM/yyyy · HH:mm")}</p>
                    <p className="truncate text-xs text-muted-foreground">{names(a.serviceIds)}</p>
                  </div>
                  <div className="flex shrink-0 flex-col items-end gap-1">
                    <StatusBadge status={a.status} />
                    <span className="text-xs tabular-nums text-muted-foreground">{formatBRL(a.priceCents)}</span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}

function MiniStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border p-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 truncate font-medium tabular-nums">{value}</p>
    </div>
  );
}
