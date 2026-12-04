# Painel do salão (guardado para o futuro)

Este é o painel administrativo que existia em `/admin` na primeira versão do site.
Ele foi **retirado do site** porque, sem login e sem uma agenda real, só mostrava dados
fictícios de demonstração. Os pedidos de horário hoje vão direto para o WhatsApp do Fernando.

Fica guardado aqui como referência para quando o site crescer (por exemplo, com agenda
online de verdade, cadastro de clientes e login).

> Esta pasta fica **fora de `src/`**, então não entra no build nem na checagem de tipos.

## O que tem aqui

### Telas (`routes/`)

| Arquivo | Endereço | O que fazia |
|---|---|---|
| `admin.tsx` | `/admin` | Estrutura do painel: menu lateral, cabeçalho no celular |
| `admin.index.tsx` | `/admin` | Visão geral: atendimentos do dia, faturamento do mês, ocupação da semana, gráfico por semana, serviços mais procurados |
| `admin.agenda.tsx` | `/admin/agenda` | Agenda em visão de dia, semana e mês, com status (confirmado, pendente, concluído, cancelado) |
| `admin.servicos.tsx` | `/admin/servicos` | Cadastro e edição de serviços: preço, duração, foto, "a partir de", visível no site |
| `admin.portfolio.tsx` | `/admin/portfolio` | Fotos da galeria (destaque, edição, remoção) e nomes/descrições das categorias |
| `admin.clientes.tsx` | `/admin/clientes` | Lista de clientes com busca, ficha, histórico e observações |
| `admin.horarios.tsx` | `/admin/horarios` | Horário de funcionamento, pausas, folgas e feriados, com aviso de conflito com agendamentos |

### Componentes (`components/`)

- `AdminShell.tsx` — layout do painel (menu, cabeçalho, cartões de indicadores, painéis).
- `AppointmentSheet.tsx` — painel lateral com os detalhes de um atendimento e os botões confirmar / concluir / cancelar.
- `StatusBadge.tsx` — etiqueta colorida de status do atendimento.
- `form-bits.tsx` — campo de formulário com rótulo e erro, e as abas de filtro.

## Como reativar

1. Mover os arquivos de volta:
   - `ideias/painel-admin/routes/*` → `src/routes/`
   - `ideias/painel-admin/components/*` → `src/components/admin/`
2. Rodar `npm run dev`: as rotas `/admin/...` são registradas automaticamente.
3. O painel ainda usa o armazenamento de demonstração (`src/lib/demo/store.ts`), que guarda
   os dados só no navegador. Para uso real, é preciso antes:
   - um **backend com banco de dados** (agenda, clientes, serviços);
   - **login** para o Fernando (o painel não pode ficar aberto ao público);
   - trocar as chamadas de `demoActions` / `useDemoState` por chamadas à API.

Dependências usadas só pelo painel e que continuam instaladas no projeto: `recharts`
(gráfico da visão geral), `@radix-ui/react-select` e `@radix-ui/react-switch`.

### Dados de exemplo

- `seed.ts` — clientes e agenda fictícios que o painel usava na demonstração. Ficam só aqui, fora do site publicado.
