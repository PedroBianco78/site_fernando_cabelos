import { createFileRoute } from "@tanstack/react-router";
import { ImagePlus, Pencil, Star, Trash2 } from "lucide-react";
import { useState } from "react";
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
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { toast } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import { Textarea } from "@/components/ui/textarea";
import { demoActions, useDemoState } from "@/lib/demo/store";
import type { Category, PortfolioItem } from "@/lib/demo/types";
import { cn } from "@/lib/utils";

export const Route = createFileRoute("/admin/portfolio")({
  head: () => ({
    meta: [
      { title: "Portfólio — Painel do Salão" },
      { name: "description", content: "Gerenciamento das fotos e categorias da galeria." },
    ],
  }),
  component: AdminPortfolioPage,
});

const DEMO_NOTE = "Alteração apenas nesta demonstração.";
const HOME_FEATURED = 4;

function AdminPortfolioPage() {
  const items = useDemoState((s) => s.portfolio);
  const categories = useDemoState((s) => s.categories);
  const [filter, setFilter] = useState("todos");
  const [editing, setEditing] = useState<PortfolioItem | null>(null);
  const [removing, setRemoving] = useState<PortfolioItem | null>(null);

  const visible = filter === "todos" ? items : items.filter((i) => i.categoryId === filter);
  const featuredCount = items.filter((i) => i.featured).length;
  const categoryName = (id: string) => categories.find((c) => c.id === id)?.name ?? "—";

  return (
    <>
      <PageHeader
        title="Portfólio"
        description={`${items.length} fotos · ${featuredCount} em destaque (a página inicial mostra as ${HOME_FEATURED} primeiras).`}
        actions={
          <Button size="sm" variant="outline" disabled title="Disponível quando o sistema for conectado">
            <ImagePlus className="size-4" /> Enviar fotos
          </Button>
        }
      />
      <p className="-mt-3 mb-5 text-xs text-muted-foreground">
        O envio de novas fotos fica disponível quando o sistema for conectado. Por enquanto, edite, destaque ou remova as
        fotos existentes.
      </p>

      <div className="grid gap-6 xl:grid-cols-[1fr_320px]">
        <div>
          <div className="mb-4">
            <FilterTabs
              value={filter}
              onChange={setFilter}
              options={[
                { id: "todos", label: "Todas", count: items.length },
                ...categories.map((c) => ({
                  id: c.id,
                  label: c.name,
                  count: items.filter((i) => i.categoryId === c.id).length,
                })),
              ]}
            />
          </div>
          {visible.length === 0 ? (
            <Panel>
              <p className="px-6 py-16 text-center text-sm text-muted-foreground">Nenhuma foto nesta categoria.</p>
            </Panel>
          ) : (
            <ul className="grid grid-cols-2 gap-3 md:grid-cols-3 2xl:grid-cols-4">
              {visible.map((item) => (
                <li key={item.id} className="group overflow-hidden rounded-lg border border-border bg-card">
                  <div className="relative">
                    <img
                      src={item.image}
                      alt={item.title}
                      width={400}
                      height={500}
                      loading="lazy"
                      className="aspect-[4/5] w-full object-cover"
                    />
                    <button
                      onClick={() => {
                        demoActions.updatePortfolio(item.id, { featured: !item.featured });
                        toast.success(item.featured ? "Removida dos destaques" : "Adicionada aos destaques", {
                          description: DEMO_NOTE,
                        });
                      }}
                      aria-pressed={item.featured}
                      aria-label={item.featured ? `Tirar ${item.title} dos destaques` : `Destacar ${item.title}`}
                      className={cn(
                        "absolute top-2 right-2 flex size-8 items-center justify-center rounded-full backdrop-blur transition-colors",
                        item.featured ? "bg-gold text-primary-foreground" : "bg-card/80 text-muted-foreground hover:text-foreground",
                      )}
                    >
                      <Star className={cn("size-4", item.featured && "fill-current")} />
                    </button>
                  </div>
                  <div className="flex items-start justify-between gap-2 p-3">
                    <div className="min-w-0">
                      <p className="truncate text-sm font-medium">{item.title}</p>
                      <p className="text-xs text-muted-foreground">{categoryName(item.categoryId)}</p>
                    </div>
                    <div className="flex shrink-0">
                      <Button variant="ghost" size="icon" className="size-7" onClick={() => setEditing(item)} aria-label={`Editar ${item.title}`}>
                        <Pencil className="size-3.5" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="size-7 text-destructive hover:text-destructive"
                        onClick={() => setRemoving(item)}
                        aria-label={`Remover ${item.title}`}
                      >
                        <Trash2 className="size-3.5" />
                      </Button>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Panel title="Categorias" className="self-start">
          <ul className="divide-y divide-border">
            {categories.map((c) => (
              <CategoryRow
                key={`${c.id}-${c.name}-${c.tagline}`}
                category={c}
                count={items.filter((i) => i.categoryId === c.id).length}
              />
            ))}
          </ul>
          <p className="border-t border-border px-5 py-3 text-xs text-muted-foreground">
            Os nomes valem para o site, os serviços e o agendamento.
          </p>
        </Panel>
      </div>

      <Dialog open={!!editing} onOpenChange={(o) => !o && setEditing(null)}>
        <DialogContent className="theme-admin font-sans sm:max-w-lg">
          {editing && <EditForm key={editing.id} item={editing} categories={categories} onDone={() => setEditing(null)} />}
        </DialogContent>
      </Dialog>

      <AlertDialog open={!!removing} onOpenChange={(o) => !o && setRemoving(null)}>
        <AlertDialogContent className="theme-admin font-sans">
          <AlertDialogHeader>
            <AlertDialogTitle>Remover “{removing?.title}” da galeria?</AlertDialogTitle>
            <AlertDialogDescription>A foto deixa de aparecer no portfólio e na página inicial.</AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Voltar</AlertDialogCancel>
            <AlertDialogAction
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
              onClick={() => {
                if (removing) demoActions.removePortfolio(removing.id);
                toast.success("Foto removida", { description: DEMO_NOTE });
                setRemoving(null);
              }}
            >
              Remover
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
}

function CategoryRow({ category, count }: { category: Category; count: number }) {
  const [name, setName] = useState(category.name);
  const [tagline, setTagline] = useState(category.tagline);
  const dirty = name !== category.name || tagline !== category.tagline;
  const valid = name.trim().length >= 2;

  return (
    <li className="space-y-2 px-5 py-4">
      <div className="flex items-center justify-between text-xs text-muted-foreground">
        <span>
          {count} foto{count === 1 ? "" : "s"}
        </span>
      </div>
      <Input value={name} onChange={(e) => setName(e.target.value)} aria-label="Nome da categoria" className="h-8 font-medium" maxLength={30} />
      <Input value={tagline} onChange={(e) => setTagline(e.target.value)} aria-label="Descrição da categoria" className="h-8 text-xs" maxLength={200} />
      {dirty && (
        <div className="flex justify-end gap-2">
          <Button
            size="sm"
            variant="ghost"
            className="h-7"
            onClick={() => {
              setName(category.name);
              setTagline(category.tagline);
            }}
          >
            Desfazer
          </Button>
          <Button
            size="sm"
            className="h-7"
            disabled={!valid}
            onClick={() => {
              demoActions.updateCategory(category.id, { name: name.trim(), tagline: tagline.trim() });
              toast.success("Categoria atualizada", { description: DEMO_NOTE });
            }}
          >
            Salvar
          </Button>
        </div>
      )}
    </li>
  );
}

function EditForm({ item, categories, onDone }: { item: PortfolioItem; categories: Category[]; onDone: () => void }) {
  const [title, setTitle] = useState(item.title);
  const [description, setDescription] = useState(item.description);
  const [categoryId, setCategoryId] = useState(item.categoryId);
  const [featured, setFeatured] = useState(item.featured);
  const [error, setError] = useState<string>();

  return (
    <form
      noValidate
      onSubmit={(e) => {
        e.preventDefault();
        if (title.trim().length < 3) return setError("Informe um título com pelo menos 3 letras.");
        demoActions.updatePortfolio(item.id, { title: title.trim(), description: description.trim(), categoryId, featured });
        toast.success("Foto atualizada", { description: DEMO_NOTE });
        onDone();
      }}
    >
      <DialogHeader>
        <DialogTitle className="font-medium">Editar foto</DialogTitle>
        <DialogDescription>Título e descrição aparecem na visualização ampliada da galeria.</DialogDescription>
      </DialogHeader>
      <div className="mt-5 grid gap-5 text-sm sm:grid-cols-[140px_1fr]">
        <img src={item.image} alt="" width={140} height={175} className="hidden aspect-[4/5] w-full rounded-md object-cover sm:block" />
        <div className="space-y-4">
          <Field label="Título" error={error} htmlFor="pf-title">
            <Input id="pf-title" value={title} onChange={(e) => setTitle(e.target.value)} maxLength={50} />
          </Field>
          <Field label="Categoria">
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger aria-label="Categoria">
                <SelectValue />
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
          <Field label="Descrição" htmlFor="pf-desc">
            <Textarea id="pf-desc" rows={3} value={description} onChange={(e) => setDescription(e.target.value)} maxLength={160} />
          </Field>
          <label className="flex items-center justify-between rounded-md border border-border px-3 py-2.5">
            <span className="font-medium">Destaque na página inicial</span>
            <Switch checked={featured} onCheckedChange={setFeatured} />
          </label>
        </div>
      </div>
      <DialogFooter className="mt-6">
        <Button type="button" variant="ghost" onClick={onDone}>
          Cancelar
        </Button>
        <Button type="submit">Salvar</Button>
      </DialogFooter>
    </form>
  );
}
