import { createFileRoute } from "@tanstack/react-router";
import { Pencil, Plus, Search, Trash2 } from "lucide-react";
import { useMemo, useState } from "react";
import { PageHeader, Panel } from "@/components/admin/AdminShell";
import { Field, FilterTabs } from "@/components/admin/form-bits";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Sheet, SheetContent, SheetDescription, SheetFooter, SheetHeader, SheetTitle } from "@/components/ui/sheet";
import { toast } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { CATEGORY_IMAGE } from "@/data/salon";
import { demoActions, useDemoState } from "@/lib/demo/store";
import type { Service } from "@/lib/demo/types";
import { formatBRL, formatDuration, formatServiceDuration } from "@/lib/format";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/servicos")({
  head: () => ({
    meta: [
      { title: "Serviços — Painel do Salão" },
      { name: "description", content: "Cadastro e edição de serviços, preços, duração e fotos." },
    ],
  }),
  component: AdminServicesPage,
});

const DEMO_NOTE = "Alteração apenas nesta demonstração.";
const DURATIONS = [15, 20, 30, 40, 45, 50, 60, 75, 90, 105, 120, 150, 180, 210, 240, 300, 360, 420, 480];

/** "180,50" | "R$ 180" | "180.5" → centavos, ou null se inválido. */
function parsePrice(input: string): number | null {
  const v = input.trim().replace(/^R\$\s*/i, "");
  if (!v) return null;
  const normalized = v.includes(",") ? v.replace(/\./g, "").replace(",", ".") : v;
  return /^\d+(\.\d{1,2})?$/.test(normalized) ? Math.round(Number(normalized) * 100) : null;
}

function priceToInput(cents: number) {
  return (cents / 100).toFixed(2).replace(".", ",").replace(/,00$/, "");
}

interface FormState {
  name: string;
  categoryId: string;
  price: string;
  durationMin: number;
  description: string;
}

function validate(f: FormState) {
  const errors: Partial<Record<keyof FormState, string>> = {};
  if (f.name.trim().length < 3) errors.name = "Informe um nome com pelo menos 3 letras.";
  if (!f.categoryId) errors.categoryId = "Escolha uma categoria.";
  const price = parsePrice(f.price);
  if (price === null || price <= 0) errors.price = "Informe um valor válido, por exemplo 180 ou 180,50.";
  if (!Number.isInteger(f.durationMin) || f.durationMin < 15 || f.durationMin > 480 || f.durationMin % 5 !== 0)
    errors.durationMin = "A duração deve ficar entre 15 min e 8h, em passos de 5 min.";
  if (f.description.length > 160) errors.description = "Use no máximo 160 caracteres.";
  return errors;
}

function AdminServicesPage() {
  const services = useDemoState((s) => s.services);
  const categories = useDemoState((s) => s.categories);
  const appointments = useDemoState((s) => s.appointments);
  const [filter, setFilter] = useState("todos");
  const [query, setQuery] = useState("");
  const [editing, setEditing] = useState<Service | "new" | null>(null);
  const [removing, setRemoving] = useState<Service | null>(null);

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter((s) => (filter === "todos" || s.categoryId === filter) && (!q || s.name.toLowerCase().includes(q)));
  }, [services, filter, query]);

  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";
  const usage = (id: string) => appointments.filter((a) => a.serviceIds.includes(id) && a.status !== "cancelado").length;

  return (
    <>
      <PageHeader
        title="Serviços"
        description="O que estiver ativo aparece no site e no agendamento online."
        actions={
          <Button size="sm" onClick={() => setEditing("new")}>
            <Plus className="size-4" /> Novo serviço
          </Button>
        }
      />
      <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <FilterTabs
          value={filter}
          onChange={setFilter}
          options={[
            { id: "todos", label: "Todos", count: services.length },
            ...categories.map((c) => ({ id: c.id, label: c.name, count: services.filter((s) => s.categoryId === c.id).length })),
          ]}
        />
        <div className="relative md:w-64">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar serviço"
            className="pl-9"
            aria-label="Buscar serviço"
          />
        </div>
      </div>

      <Panel>
        {visible.length === 0 ? (
          <div className="px-6 py-16 text-center">
            <p className="text-sm font-medium">Nenhum serviço encontrado</p>
            <p className="mt-1 text-sm text-muted-foreground">Ajuste a busca ou cadastre um novo serviço.</p>
          </div>
        ) : (
          <div className="relative overflow-x-auto">
            <table className="w-full min-w-[720px] text-sm">
              <thead>
                <tr className="border-b border-border text-left text-xs text-muted-foreground">
                  <th className="px-5 py-3 font-normal">Serviço</th>
                  <th className="px-3 py-3 font-normal">Categoria</th>
                  <th className="px-3 py-3 font-normal">Duração</th>
                  <th className="px-3 py-3 font-normal">Preço</th>
                  <th className="px-3 py-3 font-normal">No site</th>
                  <th className="px-5 py-3 font-normal">
                    <span className="sr-only">Ações</span>
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-border">
                {visible.map((s) => (
                  <tr key={s.id} className={cn("hover:bg-muted/40", !s.active && "text-muted-foreground")}>
                    <td className="px-5 py-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={s.image}
                          alt=""
                          width={40}
                          height={40}
                          loading="lazy"
                          className={cn("size-10 shrink-0 rounded-md object-cover", !s.active && "opacity-50 grayscale")}
                        />
                        <div className="min-w-0">
                          <p className="truncate font-medium text-foreground">{s.name}</p>
                          <p className="truncate text-xs text-muted-foreground">{s.description}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-3 py-3">{categoryName(s.categoryId)}</td>
                    <td className="px-3 py-3 tabular-nums">{formatServiceDuration(s)}</td>
                    <td className="px-3 py-3 tabular-nums">
                      {s.priceFrom && <span className="text-xs text-muted-foreground">a partir de </span>}
                      {formatBRL(s.priceCents)}
                    </td>
                    <td className="px-3 py-3">
                      <Switch
                        checked={s.active}
                        aria-label={s.active ? `Ocultar ${s.name} do site` : `Mostrar ${s.name} no site`}
                        onCheckedChange={(active) => {
                          demoActions.upsertService({ ...s, active });
                          toast.success(active ? "Serviço visível no site" : "Serviço oculto do site", { description: DEMO_NOTE });
                        }}
                      />
                    </td>
                    <td className="px-5 py-3">
                      <div className="flex justify-end gap-1">
                        <Button variant="ghost" size="icon" className="size-8" onClick={() => setEditing(s)} aria-label={`Editar ${s.name}`}>
                          <Pencil className="size-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="size-8 text-destructive hover:text-destructive"
                          onClick={() => setRemoving(s)}
                          aria-label={`Excluir ${s.name}`}
                        >
                          <Trash2 className="size-4" />
                        </Button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Panel>

      <Sheet open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <SheetContent className="theme-admin w-full overflow-y-auto font-sans sm:max-w-lg">
          {editing && (
            <ServiceForm
              key={editing === "new" ? "new" : editing.id}
              service={editing === "new" ? null : editing}
              onDone={() => setEditing(null)}
            />
          )}
        </SheetContent>
      </Sheet>

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent className="theme-admin font-sans">
          <AlertDialogHeader>
            <AlertDialogTitle>Excluir “{removing?.name}”?</AlertDialogTitle>
            <AlertDialogDescription>
              {removing && usage(removing.id) > 0
                ? `Este serviço aparece em ${usage(removing.id)} agendamento(s). Eles continuam na agenda, mas o serviço deixa de ser oferecido. Para apenas escondê-lo do site, desative-o.`
                : "O serviço deixa de aparecer no site e no agendamento. Para apenas escondê-lo temporariamente, desative-o."}
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (!removing) return;
                demoActions.removeService(removing.id);
                toast.success("Serviço excluído", { description: DEMO_NOTE });
                setRemoving(null);
              }}
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function ServiceForm({ service, onDone }: { service: Service | null; onDone: () => void }) {
  const categories = useDemoState((s) => s.categories);
  const services = useDemoState((s) => s.services);
  const [form, setForm] = useState<FormState>({
    name: service?.name ?? "",
    categoryId: service?.categoryId ?? "",
    price: service ? priceToInput(service.priceCents) : "",
    durationMin: service?.durationMin ?? 60,
    description: service?.description ?? "",
  });
  const [priceFrom, setPriceFrom] = useState(service?.priceFrom ?? false);
  const [active, setActive] = useState(service?.active ?? true);
  const [image, setImage] = useState(service?.image ?? "");
  const [errors, setErrors] = useState<Partial<Record<keyof FormState, string>>>({});

  const images = useMemo(() => [...new Set([...Object.values(CATEGORY_IMAGE), ...services.map((s) => s.image)])], [services]);
  const set = <K extends keyof FormState>(key: K, value: FormState[K]) => setForm((f) => ({ ...f, [key]: value }));

  return (
    <form
      noValidate
      className="flex h-full flex-col"
      onSubmit={(e) => {
        e.preventDefault();
        const errs = validate(form);
        setErrors(errs);
        if (Object.keys(errs).length) return;
        demoActions.upsertService({
          id: service?.id ?? `s-${Date.now()}`,
          name: form.name.trim(),
          categoryId: form.categoryId,
          description: form.description.trim(),
          priceCents: parsePrice(form.price)!,
          durationMin: form.durationMin,
          image: image || CATEGORY_IMAGE[form.categoryId],
          active,
          priceFrom,
        });
        toast.success(service ? "Serviço atualizado" : "Serviço criado", { description: DEMO_NOTE });
        onDone();
      }}
    >
      <SheetHeader className="text-left">
        <SheetTitle className="text-xl font-medium">{service ? "Editar serviço" : "Novo serviço"}</SheetTitle>
        <SheetDescription>Preço e duração alimentam o agendamento online automaticamente.</SheetDescription>
      </SheetHeader>

      <div className="mt-6 flex-1 space-y-5 text-sm">
        <Field label="Nome" error={errors.name} htmlFor="sv-name">
          <Input id="sv-name" value={form.name} onChange={(e) => set("name", e.target.value)} maxLength={60} />
        </Field>
        <Field label="Categoria" error={errors.categoryId}>
          <Select value={form.categoryId} onValueChange={(v) => set("categoryId", v)}>
            <SelectTrigger aria-label="Categoria">
              <SelectValue placeholder="Escolha" />
            </SelectTrigger>
            <SelectContent className="theme-admin font-sans">
              {categories.map((c) => (
                <SelectItem key={c.id} value={c.id}>
                  {c.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </Field>
        <div className="grid grid-cols-2 gap-4">
          <Field label="Preço (R$)" error={errors.price} htmlFor="sv-price">
            <Input
              id="sv-price"
              inputMode="decimal"
              value={form.price}
              onChange={(e) => set("price", e.target.value)}
              placeholder="180,00"
            />
          </Field>
          <Field label="Duração" error={errors.durationMin}>
            <Select value={String(form.durationMin)} onValueChange={(v) => set("durationMin", Number(v))}>
              <SelectTrigger aria-label="Duração">
                <SelectValue />
              </SelectTrigger>
              <SelectContent className="theme-admin font-sans">
                {[...new Set([...DURATIONS, form.durationMin])]
                  .sort((a, b) => a - b)
                  .map((d) => (
                    <SelectItem key={d} value={String(d)}>
                      {formatDuration(d)}
                    </SelectItem>
                  ))}
              </SelectContent>
            </Select>
          </Field>
        </div>
        <label className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
          <span>
            <span className="block font-medium">Preço “a partir de”</span>
            <span className="text-xs text-muted-foreground">Valor final definido na consultoria.</span>
          </span>
          <Switch checked={priceFrom} onCheckedChange={setPriceFrom} />
        </label>
        <Field label="Descrição" error={errors.description} htmlFor="sv-desc" hint={`${form.description.length}/160`}>
          <Textarea id="sv-desc" rows={3} value={form.description} onChange={(e) => set("description", e.target.value)} />
        </Field>
        <div>
          <p className="mb-2 font-medium">Foto</p>
          <div className="grid grid-cols-5 gap-2">
            {images.map((src) => (
              <button
                key={src}
                type="button"
                onClick={() => setImage(src)}
                aria-pressed={image === src}
                className={cn(
                  "overflow-hidden rounded-md ring-offset-2 transition",
                  image === src ? "ring-2 ring-gold" : "opacity-70 hover:opacity-100",
                )}
              >
                <img src={src} alt="" width={80} height={80} loading="lazy" className="aspect-square w-full object-cover" />
              </button>
            ))}
          </div>
          <p className="mt-2 text-xs text-muted-foreground">
            Envio de novas fotos fica disponível quando o sistema for conectado. Sem escolha, usa a foto da categoria.
          </p>
        </div>
        <label className="flex items-center justify-between gap-4 rounded-md border border-border px-3 py-2.5">
          <span className="font-medium">Visível no site e no agendamento</span>
          <Switch checked={active} onCheckedChange={setActive} />
        </label>
      </div>

      <SheetFooter className="mt-8 gap-2 border-t border-border pt-4 sm:justify-between">
        <p className="self-center text-xs text-muted-foreground">Modo demonstração</p>
        <div className="flex gap-2">
          <Button type="button" variant="ghost" onClick={onDone}>
            Cancelar
          </Button>
          <Button type="submit">{service ? "Salvar alterações" : "Criar serviço"}</Button>
        </div>
      </SheetFooter>
    </form>
  );
}
