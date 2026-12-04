import { useRef, useSyncExternalStore } from "react";
import { CATEGORIES, DEFAULT_DAYS_OFF, DEFAULT_HOURS, PORTFOLIO, SERVICES } from "@/data/salon";
import { SEED_CLIENTS, seedAppointments } from "./seed";
import type {
  Appointment,
  BusinessHours,
  Category,
  Client,
  DayOff,
  DemoState,
  PortfolioItem,
  Service,
} from "./types";

/**
 * Store de demonstração: tudo vive em memória e é espelhado no sessionStorage
 * (some ao fechar a aba). Será substituído por um backend real depois.
 */
const STORAGE_KEY = "fw-demo-state-v28";

function createInitialState(): DemoState {
  return {
    categories: CATEGORIES,
    services: SERVICES,
    portfolio: PORTFOLIO,
    clients: SEED_CLIENTS,
    appointments: seedAppointments(new Date()),
    hours: DEFAULT_HOURS,
    daysOff: DEFAULT_DAYS_OFF,
    sessionClientId: null,
  };
}

let state: DemoState | null = null;
const listeners = new Set<() => void>();

function getState() {
  state ||= createInitialState();
  return state;
}

function emit() {
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem(STORAGE_KEY, JSON.stringify(state));
    } catch {
      /* armazenamento indisponível */
    }
  }
  listeners.forEach((l) => l());
}

export function setDemoState(updater: (s: DemoState) => DemoState) {
  state = updater(getState());
  emit();
}

/** Restaura o estado salvo nesta aba (chamado uma vez ao montar o app). */
export function hydrateDemoState() {
  if (typeof window === "undefined") return;
  try {
    const raw = window.sessionStorage.getItem(STORAGE_KEY);
    if (!raw) return;
    state = { ...getState(), ...JSON.parse(raw) };
    listeners.forEach((l) => l());
  } catch {
    /* ignora estado corrompido */
  }
}

export function resetDemoState() {
  state = createInitialState();
  if (typeof window !== "undefined") window.sessionStorage.removeItem(STORAGE_KEY);
  listeners.forEach((l) => l());
}

function subscribe(listener: () => void) {
  listeners.add(listener);
  return () => {
    listeners.delete(listener);
  };
}

/** Lê uma fatia do estado, com memoização por referência do estado. */
export function useDemoState<T>(selector: (s: DemoState) => T): T {
  const cache = useRef<{ state: DemoState; selector: (s: DemoState) => T; value: T } | null>(null);
  const getSnapshot = () => {
    const s = getState();
    const c = cache.current;
    if (c && c.state === s && c.selector === selector) return c.value;
    const value = selector(s);
    cache.current = { state: s, selector, value };
    return value;
  };
  return useSyncExternalStore(subscribe, getSnapshot, getSnapshot);
}

export const demoActions = {
  signIn(clientId: string) {
    setDemoState((s) => ({ ...s, sessionClientId: clientId }));
  },
  signOut() {
    setDemoState((s) => ({ ...s, sessionClientId: null }));
  },
  registerClient(data: Pick<Client, "name" | "email" | "phone">): Client {
    const client: Client = { ...data, id: `c-${Date.now()}`, since: new Date().toISOString().slice(0, 10) };
    setDemoState((s) => ({ ...s, clients: [...s.clients, client], sessionClientId: client.id }));
    return client;
  },
  addAppointment(data: Omit<Appointment, "id">): Appointment {
    const appt: Appointment = { ...data, id: `a-${Date.now()}` };
    setDemoState((s) => ({
      ...s,
      appointments: [...s.appointments, appt].sort((a, b) => a.start.localeCompare(b.start)),
    }));
    return appt;
  },
  updateAppointment(id: string, patch: Partial<Appointment>) {
    setDemoState((s) => ({
      ...s,
      appointments: s.appointments.map((a) => (a.id === id ? { ...a, ...patch } : a)),
    }));
  },
  upsertService(service: Service) {
    setDemoState((s) => ({
      ...s,
      services: s.services.some((x) => x.id === service.id)
        ? s.services.map((x) => (x.id === service.id ? service : x))
        : [...s.services, service],
    }));
  },
  removeService(id: string) {
    setDemoState((s) => ({ ...s, services: s.services.filter((x) => x.id !== id) }));
  },
  updatePortfolio(id: string, patch: Partial<PortfolioItem>) {
    setDemoState((s) => ({ ...s, portfolio: s.portfolio.map((p) => (p.id === id ? { ...p, ...patch } : p)) }));
  },
  updateCategory(id: string, patch: Partial<Category>) {
    setDemoState((s) => ({ ...s, categories: s.categories.map((c) => (c.id === id ? { ...c, ...patch } : c)) }));
  },
  removePortfolio(id: string) {
    setDemoState((s) => ({ ...s, portfolio: s.portfolio.filter((p) => p.id !== id) }));
  },
  updateClientNotes(id: string, notes: string) {
    setDemoState((s) => ({ ...s, clients: s.clients.map((c) => (c.id === id ? { ...c, notes } : c)) }));
  },
  setHours(hours: BusinessHours[], daysOff: DayOff[]) {
    setDemoState((s) => ({ ...s, hours, daysOff }));
  },
};
