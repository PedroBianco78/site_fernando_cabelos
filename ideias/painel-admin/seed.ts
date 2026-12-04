import { addDays, format, startOfDay } from "date-fns";
import { DEFAULT_HOURS, SERVICES } from "@/data/salon";
import { getAvailableSlots, sumServices, timeToMin } from "./scheduling";
import type { Appointment, AppointmentStatus, Client } from "./types";

export const SEED_CLIENTS: Client[] = [
  { id: "c1", name: "Beatriz Lima", email: "beatriz.lima@email.com", phone: "(11) 99123-4567", since: "2023-03-12", notes: "Prefere horários pela manhã. Alergia a amônia — usar linha sem amônia." },
  { id: "c2", name: "Marina Albuquerque", email: "marina.alb@email.com", phone: "(11) 98234-5678", since: "2022-08-02" },
  { id: "c3", name: "Juliana Prado", email: "ju.prado@email.com", phone: "(11) 97345-6789", since: "2024-01-20", notes: "Casamento em março — teste agendado." },
  { id: "c4", name: "Camila Ferraz", email: "camila.f@email.com", phone: "(11) 96456-7890", since: "2021-11-05" },
  { id: "c5", name: "Renata Souza", email: "renata.souza@email.com", phone: "(11) 95567-8901", since: "2024-06-14" },
  { id: "c6", name: "Larissa Mendes", email: "larissa.m@email.com", phone: "(11) 94678-9012", since: "2023-09-30" },
  { id: "c7", name: "Fernanda Rocha", email: "fe.rocha@email.com", phone: "(11) 93789-0123", since: "2025-02-18" },
  { id: "c8", name: "Patrícia Nogueira", email: "pat.nogueira@email.com", phone: "(11) 92890-1234", since: "2022-04-09" },
  { id: "c9", name: "Gabriela Torres", email: "gabi.torres@email.com", phone: "(11) 91901-2345", since: "2025-07-01" },
  { id: "c10", name: "Isabela Martins", email: "isa.martins@email.com", phone: "(11) 99012-3456", since: "2024-10-22" },
  { id: "c11", name: "Tatiana Ribeiro", email: "tati.ribeiro@email.com", phone: "(11) 98111-2233", since: "2023-05-17" },
  { id: "c12", name: "Aline Carvalho", email: "aline.c@email.com", phone: "(11) 97222-3344", since: "2025-09-08" },
];

/** Padrões diários de agenda (horário desejado + serviços), repetidos em ciclo. */
const DAY_PATTERNS: [string, string[]][][] = [
  [["09:00", ["s-corte"]], ["10:30", ["s-raiz", "s-hidratacao"]], ["14:00", ["s-balayage"]]],
  [["09:30", ["s-raiz"]], ["11:00", ["s-corte"]], ["14:00", ["s-progressiva-morenas"]], ["15:30", ["s-reconstrucao"]]],
  [["10:00", ["s-balayage"]], ["14:30", ["s-corte"]], ["16:00", ["s-hidratacao"]]],
  [["09:00", ["s-hidratacao"]], ["10:00", ["s-raiz"]], ["14:00", ["s-morena"]]],
  [["11:00", ["s-corte"]], ["14:00", ["s-cronograma-comum"]], ["15:00", ["s-corte"]]],
];

function totals(serviceIds: string[]) {
  return sumServices(SERVICES.filter((s) => serviceIds.includes(s.id)));
}

const isOpen = (d: Date) => !!DEFAULT_HOURS.find((h) => h.weekday === d.getDay())?.open;

/** Gera ~80 dias de agenda fictícia em torno da data atual. */
export function seedAppointments(today: Date): Appointment[] {
  const base = startOfDay(today);
  const list: Appointment[] = [];
  const longAgo = new Date(2000, 0, 1);

  const add = (id: string, clientId: string, day: Date, wanted: string, serviceIds: string[], status: AppointmentStatus) => {
    const { durationMin, priceCents } = totals(serviceIds);
    const slots = getAvailableSlots({ date: day, durationMin, hours: DEFAULT_HOURS, daysOff: [], appointments: list, now: longAgo });
    const time = slots.find((s) => timeToMin(s) >= timeToMin(wanted)) ?? slots[0];
    if (!time) return;
    list.push({ id, clientId, serviceIds, start: `${format(day, "yyyy-MM-dd")}T${time}`, durationMin, priceCents, status });
  };

  let n = 0;
  for (let offset = -45; offset <= 35; offset++) {
    const day = addDays(base, offset);
    if (!isOpen(day)) continue;
    const pattern = DAY_PATTERNS[(offset + 45) % DAY_PATTERNS.length];
    // Agenda mais vazia quanto mais distante no futuro.
    const count = offset > 14 ? 1 : offset > 5 ? 2 : pattern.length;
    pattern.slice(0, count).forEach(([time, serviceIds], i) => {
      n++;
      const clientId = SEED_CLIENTS[1 + ((n * 7 + i) % (SEED_CLIENTS.length - 1))].id;
      let status: AppointmentStatus =
        offset < 0 ? "concluido" : offset === 0 ? "confirmado" : n % 4 === 0 ? "pendente" : "confirmado";
      if (offset < 0 && n % 11 === 0) status = "cancelado";
      add(`a${n}`, clientId, day, time, serviceIds, status);
    });
  }

  // Histórico da cliente de demonstração (Beatriz).
  const nearestOpen = (offset: number, dir: 1 | -1) => {
    let d = addDays(base, offset);
    while (!isOpen(d)) d = addDays(d, dir);
    return d;
  };
  add("ac1", "c1", nearestOpen(-30, -1), "15:00", ["s-corte"], "concluido");
  add("ac2", "c1", nearestOpen(-12, -1), "15:00", ["s-raiz"], "concluido");
  add("ac3", "c1", nearestOpen(6, 1), "15:00", ["s-hidratacao", "s-corte"], "confirmado");

  return list.sort((a, b) => a.start.localeCompare(b.start));
}
