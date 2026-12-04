import { zodResolver } from "@hookform/resolvers/zod";
import { createFileRoute, Link } from "@tanstack/react-router";
import { addMonths, startOfDay } from "date-fns";
import { ArrowLeft, ArrowRight, CalendarDays, Check, Clock, MessageCircle, Scissors } from "lucide-react";
import { useMemo, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { SiteLayout } from "@/components/site/SiteLayout";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import { Input, Label } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { SALON } from "@/data/salon";
import { fmt, ptBR } from "@/lib/dates";
import { getAvailableSlots, isOpenDay } from "@/lib/demo/scheduling";
import { useDemoState } from "@/lib/demo/store";
import type { Service } from "@/lib/demo/types";
import { formatBRL, formatDuration, formatServiceDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/agendar")({
  head: () => ({
    meta: [
      { title: "Agendar horário — Fernando Werner Cabeleireiro" },
      {
        name: "description",
        content: "Escolha os serviços, o dia e o horário de preferência e envie sua solicitação ao Fernando pelo WhatsApp.",
      },
      { property: "og:title", content: "Agendar horário — Fernando Werner Cabeleireiro" },
      { property: "og:description", content: "Monte seu atendimento e envie o pedido de horário pelo WhatsApp." },
    ],
  }),
  component: BookingPage,
});

const STEPS = ["Serviços", "Data", "Horário", "Enviar"];

/** Totais de uma seleção de serviços: duração mínima/máxima e preço. */
function totals(services: Service[]) {
  return services.reduce(
    (acc, s) => ({
      minMin: acc.minMin + (s.durationFromMin ?? s.durationMin),
      maxMin: acc.maxMin + s.durationMin,
      priceCents: acc.priceCents + s.priceCents,
      priceFrom: acc.priceFrom || !!s.priceFrom,
    }),
    { minMin: 0, maxMin: 0, priceCents: 0, priceFrom: false },
  );
}

function durationLabel(minMin: number, maxMin: number) {
  if (!maxMin) return "—";
  return minMin < maxMin ? `${formatDuration(minMin)} a ${formatDuration(maxMin)}` : formatDuration(maxMin);
}

/** Monta a mensagem enviada ao Fernando pelo WhatsApp. */
function buildMessage(args: { name: string; services: Service[]; date: Date; time: string; notes?: string }) {
  const { name, services, date, time, notes } = args;
  const t = totals(services);
  const lines = [
    `Olá, Fernando! Gostaria de agendar um horário.`,
    ``,
    `*Nome:* ${name}`,
    `*Serviço${services.length > 1 ? "s" : ""}:* ${services.map((s) => s.name).join(", ")}`,
    `*Data:* ${fmt(date, "EEEE, d 'de' MMMM")}`,
    `*Horário de preferência:* ${time}`,
    `*Duração estimada:* ${durationLabel(t.minMin, t.maxMin)}`,
    `*Valor estimado:* ${t.priceFrom ? "a partir de " : ""}${formatBRL(t.priceCents)}`,
  ];
  if (notes?.trim()) lines.push(`*Observações:* ${notes.trim()}`);
  lines.push(``, `Esse horário está disponível?`);
  return lines.join("\n");
}

const whatsappUrl = (text: string) => `${SALON.whatsappHref}?text=${encodeURIComponent(text)}`;

const contactSchema = z.object({
  name: z.string().trim().min(2, "Informe seu nome").max(80),
  notes: z.string().max(400).optional(),
});
type ContactForm = z.infer<typeof contactSchema>;

function Summary({ services, date, time }: { services: Service[]; date?: Date; time?: string }) {
  const t = totals(services);
  return (
    <div className="border border-border bg-card p-6 shadow-soft md:p-8">
      <p className="eyebrow mb-5">Resumo</p>
      {services.length === 0 ? (
        <p className="text-sm text-muted-foreground">Selecione ao menos um serviço.</p>
      ) : (
        <ul className="space-y-3">
          {services.map((s) => (
            <li key={s.id} className="flex justify-between gap-4 text-sm">
              <span className="flex gap-2">
                <Scissors className="mt-0.5 size-3.5 shrink-0 text-gold" />
                {s.name}
              </span>
              <span className="shrink-0 text-muted-foreground">{formatServiceDuration(s)}</span>
            </li>
          ))}
        </ul>
      )}
      <div className="hairline my-6" />
      <dl className="space-y-3 text-sm">
        <div className="flex justify-between gap-4">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <Clock className="size-3.5" /> Duração estimada
          </dt>
          <dd className="font-medium">{durationLabel(t.minMin, t.maxMin)}</dd>
        </div>
        <div className="flex justify-between gap-4">
          <dt className="flex items-center gap-2 text-muted-foreground">
            <CalendarDays className="size-3.5" /> Data e hora
          </dt>
          <dd className="text-right font-medium first-letter:uppercase">
            {date ? `${fmt(date, "EEE, d MMM")}${time ? ` · ${time}` : ""}` : "—"}
          </dd>
        </div>
      </dl>
      <div className="mt-6 flex items-baseline justify-between border-t border-border pt-5">
        <span className="text-xs tracking-[0.18em] uppercase">{t.priceFrom ? "A partir de" : "Total"}</span>
        <span className="font-display text-3xl">{formatBRL(t.priceCents)}</span>
      </div>
      <p className="mt-2 text-xs text-muted-foreground">
        Todos os serviços incluem finalização. O valor final é confirmado na consultoria.
      </p>
    </div>
  );
}

function Stepper({ step, onGo }: { step: number; onGo: (s: number) => void }) {
  return (
    <ol className="flex items-center gap-2 md:gap-4">
      {STEPS.map((label, i) => {
        const done = i < step;
        const current = i === step;
        return (
          <li key={label} className="flex flex-1 items-center gap-2 md:gap-4">
            <button
              disabled={!done}
              onClick={() => onGo(i)}
              className={cn("flex items-center gap-2.5 text-left", done && "cursor-pointer")}
              aria-current={current ? "step" : undefined}
            >
              <span
                className={cn(
                  "flex size-8 shrink-0 items-center justify-center rounded-full border text-xs transition-colors",
                  current && "border-espresso bg-espresso text-espresso-foreground",
                  done && "border-gold bg-gold text-espresso-foreground",
                  !current && !done && "border-border text-muted-foreground",
                )}
              >
                {done ? <Check className="size-3.5" /> : i + 1}
              </span>
              <span
                className={cn(
                  "hidden text-[0.7rem] tracking-[0.18em] uppercase lg:inline",
                  current ? "text-foreground" : "text-muted-foreground",
                )}
              >
                {label}
              </span>
            </button>
            {i < STEPS.length - 1 && <span className={cn("h-px flex-1", done ? "bg-gold" : "bg-border")} />}
          </li>
        );
      })}
    </ol>
  );
}

function BookingPage() {
  const allServices = useDemoState((s) => s.services);
  const hours = useDemoState((s) => s.hours);
  const daysOff = useDemoState((s) => s.daysOff);

  const [step, setStep] = useState(0);
  const [selectedIds, setSelectedIds] = useState<string[]>([]);
  const [date, setDate] = useState<Date>();
  const [time, setTime] = useState<string>();
  const [sentUrl, setSentUrl] = useState<string | null>(null);

  const active = allServices.filter((s) => s.active);
  const selected = useMemo(() => active.filter((s) => selectedIds.includes(s.id)), [active, selectedIds]);
  const t = totals(selected);

  const toggle = (id: string) => {
    setSelectedIds((ids) => (ids.includes(id) ? ids.filter((x) => x !== id) : [...ids, id]));
    setTime(undefined);
  };

  const canContinue = [selected.length > 0, !!date, !!time, true][step];

  if (sentUrl) return <Sent url={sentUrl} services={selected} date={date!} time={time!} />;

  return (
    <SiteLayout>
      <div className="mx-auto max-w-7xl px-5 py-10 md:px-10 md:py-16">
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between">
          <div>
            <p className="eyebrow mb-3">Agendamento</p>
            <h1 className="text-5xl md:text-6xl">{STEPS[step]}</h1>
          </div>
          <div className="md:w-[28rem]">
            <Stepper step={step} onGo={setStep} />
          </div>
        </div>

        <div className="mt-10 grid gap-10 pb-28 lg:grid-cols-[1fr_380px] lg:pb-0">
          <div className="min-w-0">
            {step === 0 && <ServicePicker services={active} selected={selectedIds} onToggle={toggle} />}
            {step === 1 && (
              <DatePicker
                date={date}
                onSelect={(d) => {
                  setDate(d);
                  setTime(undefined);
                }}
                isDisabled={(d) => d < startOfDay(new Date()) || !isOpenDay(d, hours, daysOff)}
              />
            )}
            {step === 2 && date && (
              <TimePicker
                date={date}
                durationLabelText={durationLabel(t.minMin, t.maxMin)}
                time={time}
                onSelect={setTime}
                // A agenda do Fernando não é pública: oferecemos todos os horários dentro do
                // expediente que comportam o atendimento, e ele confirma a disponibilidade.
                slots={getAvailableSlots({ date, durationMin: t.maxMin, hours, daysOff, appointments: [], now: new Date() })}
                onChangeDate={() => setStep(1)}
              />
            )}
            {step === 3 && date && time && (
              <SendStep
                onSend={(contact) => {
                  const url = whatsappUrl(buildMessage({ ...contact, services: selected, date, time }));
                  window.open(url, "_blank", "noopener");
                  setSentUrl(url);
                  window.scrollTo({ top: 0 });
                }}
              />
            )}
          </div>

          <aside className="hidden lg:block">
            <div className="sticky top-30">
              <Summary services={selected} date={date} time={time} />
              {step < 3 && (
                <div className="mt-4 flex gap-3">
                  {step > 0 && (
                    <Button variant="gold" size="lg" onClick={() => setStep(step - 1)}>
                      <ArrowLeft /> Voltar
                    </Button>
                  )}
                  <Button variant="hero" size="lg" className="flex-1" disabled={!canContinue} onClick={() => setStep(step + 1)}>
                    Continuar <ArrowRight />
                  </Button>
                </div>
              )}
            </div>
          </aside>
        </div>
      </div>

      {step < 3 && (
        <div className="fixed inset-x-0 bottom-0 z-40 border-t border-border bg-background/95 px-5 py-3 backdrop-blur-md lg:hidden">
          <div className="flex items-center justify-between gap-4">
            <div className="text-sm">
              <p className="font-medium">
                {selected.length} {selected.length === 1 ? "serviço" : "serviços"} · {durationLabel(t.minMin, t.maxMin)}
              </p>
              <p className="text-muted-foreground">
                {t.priceFrom && "a partir de "}
                {formatBRL(t.priceCents)}
                {date && ` · ${fmt(date, "d MMM")}`}
                {time && ` ${time}`}
              </p>
            </div>
            <div className="flex gap-2">
              {step > 0 && (
                <Button variant="gold" size="icon" className="size-12" aria-label="Voltar" onClick={() => setStep(step - 1)}>
                  <ArrowLeft />
                </Button>
              )}
              <Button variant="hero" size="lg" disabled={!canContinue} onClick={() => setStep(step + 1)}>
                Continuar
              </Button>
            </div>
          </div>
        </div>
      )}
    </SiteLayout>
  );
}

function ServicePicker({
  services,
  selected,
  onToggle,
}: {
  services: Service[];
  selected: string[];
  onToggle: (id: string) => void;
}) {
  const categories = useDemoState((s) => s.categories);
  return (
    <div className="space-y-12">
      <p className="text-muted-foreground">
        Selecione um ou mais serviços. Todos incluem finalização, e a duração estimada é calculada automaticamente.
      </p>
      {categories.map((c) => {
        const list = services.filter((s) => s.categoryId === c.id);
        if (!list.length) return null;
        return (
          <section key={c.id}>
            <h2 className="mb-4 text-3xl">{c.name}</h2>
            <div className="grid gap-3 sm:grid-cols-2">
              {list.map((s) => {
                const on = selected.includes(s.id);
                return (
                  <button
                    key={s.id}
                    onClick={() => onToggle(s.id)}
                    aria-pressed={on}
                    className={cn(
                      "group flex items-center gap-4 border bg-card p-3 text-left transition-all",
                      on ? "border-gold shadow-soft ring-1 ring-gold" : "border-border hover:border-gold/60",
                    )}
                  >
                    <img src={s.image} alt="" loading="lazy" width={64} height={64} className="size-16 shrink-0 object-cover" />
                    <div className="min-w-0 flex-1">
                      <p className="truncate font-medium">{s.name}</p>
                      <p className="mt-0.5 text-xs text-muted-foreground">
                        {formatServiceDuration(s)} · {s.priceFrom ? "a partir de " : ""}
                        {formatBRL(s.priceCents)}
                      </p>
                    </div>
                    <span
                      className={cn(
                        "flex size-6 shrink-0 items-center justify-center rounded-full border transition-colors",
                        on ? "border-gold bg-gold text-espresso-foreground" : "border-border",
                      )}
                    >
                      {on && <Check className="size-3.5" />}
                    </span>
                  </button>
                );
              })}
            </div>
          </section>
        );
      })}
    </div>
  );
}

function DatePicker({
  date,
  onSelect,
  isDisabled,
}: {
  date?: Date;
  onSelect: (d: Date | undefined) => void;
  isDisabled: (d: Date) => boolean;
}) {
  const today = startOfDay(new Date());
  return (
    <div>
      <p className="text-muted-foreground">
        Escolha o dia de sua preferência. O salão abre de terça a sábado; os dias fechados aparecem desabilitados.
      </p>
      <div className="mt-8 inline-block border border-border bg-card p-2 shadow-soft md:p-5">
        <Calendar
          mode="single"
          locale={ptBR}
          selected={date}
          onSelect={onSelect}
          disabled={isDisabled}
          startMonth={today}
          endMonth={addMonths(today, 3)}
          defaultMonth={date ?? today}
          className="[--cell-size:2.6rem] sm:[--cell-size:3.2rem]"
        />
      </div>
    </div>
  );
}

function TimePicker({
  date,
  durationLabelText,
  time,
  onSelect,
  slots,
  onChangeDate,
}: {
  date: Date;
  durationLabelText: string;
  time?: string;
  onSelect: (t: string) => void;
  slots: string[];
  onChangeDate: () => void;
}) {
  const groups = [
    { label: "Manhã", list: slots.filter((s) => s < "12:00") },
    { label: "Tarde", list: slots.filter((s) => s >= "12:00") },
  ];

  return (
    <div>
      <p className="text-muted-foreground">
        <span className="inline-block first-letter:uppercase text-foreground">{fmt(date, "EEEE, d 'de' MMMM")}</span> ·
        escolha o horário de preferência para um atendimento de{" "}
        <span className="text-foreground">{durationLabelText}</span>. O Fernando confirma a disponibilidade pelo WhatsApp.
      </p>
      {slots.length === 0 ? (
        <div className="mt-8 border border-dashed border-border p-10 text-center">
          <Clock className="mx-auto size-6 text-gold" />
          <p className="mt-4">Não há horários neste dia que comportem essa duração.</p>
          <Button variant="gold" className="mt-6" onClick={onChangeDate}>
            Escolher outra data
          </Button>
        </div>
      ) : (
        <div className="mt-8 space-y-8">
          {groups
            .filter((g) => g.list.length)
            .map((g) => (
              <div key={g.label}>
                <p className="eyebrow mb-3">{g.label}</p>
                <div className="grid grid-cols-3 gap-3 sm:grid-cols-5">
                  {g.list.map((s) => (
                    <button
                      key={s}
                      onClick={() => onSelect(s)}
                      aria-pressed={time === s}
                      className={cn(
                        "h-12 border text-sm transition-all",
                        time === s
                          ? "border-espresso bg-espresso text-espresso-foreground"
                          : "border-border bg-card hover:border-gold",
                      )}
                    >
                      {s}
                    </button>
                  ))}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}

function SendStep({ onSend }: { onSend: (contact: ContactForm) => void }) {
  const form = useForm<ContactForm>({ resolver: zodResolver(contactSchema) });
  const errors = form.formState.errors;

  return (
    <div className="max-w-xl space-y-8">
      <p className="text-muted-foreground">
        Ao enviar, abrimos o WhatsApp do Fernando com uma mensagem pronta contendo os serviços, o dia e o horário
        escolhidos. Ele responde confirmando a disponibilidade.
      </p>
      <form onSubmit={form.handleSubmit(onSend)} className="space-y-5" noValidate>
        <div className="space-y-2">
          <Label htmlFor="g-name" className="text-xs tracking-[0.12em] uppercase text-foreground/70">
            Seu nome
          </Label>
          <Input
            id="g-name"
            autoComplete="name"
            aria-invalid={!!errors.name}
            className="h-12 rounded-none bg-card"
            {...form.register("name")}
          />
          {errors.name && <p className="text-xs text-destructive">{errors.name.message}</p>}
        </div>
        <div className="space-y-2">
          <Label htmlFor="g-notes" className="text-xs tracking-[0.12em] uppercase text-foreground/70">
            Observações (opcional)
          </Label>
          <Textarea
            id="g-notes"
            rows={3}
            className="rounded-none bg-card"
            placeholder="Ex.: comprimento do cabelo, se já fez química, foto de referência…"
            {...form.register("notes")}
          />
        </div>
        <Button type="submit" variant="hero" size="xl" className="w-full">
          <MessageCircle /> Enviar pelo WhatsApp
        </Button>
      </form>
    </div>
  );
}

function Sent({ url, services, date, time }: { url: string; services: Service[]; date: Date; time: string }) {
  return (
    <SiteLayout>
      <div className="mx-auto max-w-2xl px-5 py-20 text-center md:py-28">
        <MessageCircle className="mx-auto size-12 animate-fade-up text-gold" strokeWidth={1.2} />
        <p className="eyebrow mt-8">Pedido de horário</p>
        <h1 className="mt-4 text-5xl md:text-6xl">Quase lá!</h1>
        <p className="mt-4 text-lg text-muted-foreground">
          Abrimos o WhatsApp com sua mensagem pronta. É só tocar em <strong className="text-foreground">enviar</strong> por
          lá — o Fernando responde confirmando a disponibilidade.
        </p>
        <div className="mx-auto mt-10 max-w-md text-left">
          <Summary services={services} date={date} time={time} />
        </div>
        <div className="mt-10 flex flex-col justify-center gap-3 sm:flex-row">
          <Button asChild variant="hero" size="lg">
            <a href={url} target="_blank" rel="noreferrer">
              <MessageCircle /> Abrir o WhatsApp novamente
            </a>
          </Button>
          <Button asChild variant="gold" size="lg">
            <Link to="/">Voltar ao início</Link>
          </Button>
        </div>
      </div>
    </SiteLayout>
  );
}
