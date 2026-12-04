export type CategoryId = string;

export interface Category {
  id: CategoryId;
  name: string;
  tagline: string;
}

export interface Service {
  id: string;
  categoryId: CategoryId;
  name: string;
  description: string;
  priceCents: number;
  durationMin: number;
  image: string;
  active: boolean;
  /** Preço "a partir de" — valor final definido na consultoria. */
  priceFrom?: boolean;
  /** Duração mínima, quando o tempo varia (ex.: 3h a 4h). `durationMin` é o máximo, usado para reservar a agenda. */
  durationFromMin?: number;
}

export interface PortfolioItem {
  id: string;
  categoryId: CategoryId;
  title: string;
  description: string;
  image: string;
  featured: boolean;
}

export interface Testimonial {
  id: string;
  name: string;
  service: string;
  quote: string;
}

/** weekday: 0 = domingo … 6 = sábado. Horários no formato "HH:mm". */
export interface BusinessHours {
  weekday: number;
  open: boolean;
  start: string;
  end: string;
  breakStart?: string;
  breakEnd?: string;
}

export interface DayOff {
  /** yyyy-MM-dd */
  date: string;
  reason: string;
}

export interface Client {
  id: string;
  name: string;
  email: string;
  phone: string;
  /** yyyy-MM-dd */
  since: string;
  notes?: string;
}

export type AppointmentStatus = "confirmado" | "pendente" | "concluido" | "cancelado";

export interface Appointment {
  id: string;
  clientId: string;
  serviceIds: string[];
  /** yyyy-MM-ddTHH:mm (horário local) */
  start: string;
  durationMin: number;
  priceCents: number;
  status: AppointmentStatus;
  notes?: string;
}

export interface DemoState {
  categories: Category[];
  services: Service[];
  portfolio: PortfolioItem[];
  clients: Client[];
  appointments: Appointment[];
  hours: BusinessHours[];
  daysOff: DayOff[];
  sessionClientId: string | null;
}
