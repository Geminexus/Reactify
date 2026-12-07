# QueryState

Decide o que a tela de uma busca mostra: o esqueleto, o vazio com a ação que resolve, o erro com Tentar de novo, o sem acesso ou o conteúdo.

```tsx
import { QueryState } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `query` (obrigatória) | `DataStateInput<T>` | — | Estado da busca (`DataStateInput`): o resultado do TanStack Query serve direto. Só `status` é obrigatório; sem `refetch`, o erro não oferece "Tentar de novo". |
| `isEmpty` | `(data: T) => boolean` | — | Diz se o dado, já carregado, conta como vazio. Padrão: lista vazia, `null` ou `undefined`. |
| `empty` | `EmptyConfig` | — | O que o vazio mostra. Padrão: o `emptyTitle` das mensagens. |
| `errorMessage` | `string` | — | Texto do erro; sem ele, o `loadError` das mensagens do kit. |
| `skeleton` | `ReactNode \| SkeletonPreset` | — | Esqueleto: um nó (fica numa região "Carregando") ou o objeto de um preset (`{ preset: "list" }`), que já anuncia. O nó `<Skeleton preset>` também já anuncia e entra sem a região de fora. Sem ele (`undefined`), um bloco genérico; `null` ou `false`, nenhum esqueleto (nada é desenhado). |
| `slots` | `QueryStateSlots` | — | Conteúdo de cada estado (`QueryStateSlots`). |
| `children` (obrigatória) | `(data: T) => ReactNode` | — | Desenha o conteúdo com o dado carregado (e não vazio). |
| `className` | `string` | — | Classes extras na raiz do estado que está em tela (o vazio, o erro, o esqueleto ou o envoltório do conteúdo). |
| `classNames` | `ClassNames<QueryStatePart>` | — | Classes por parte (`queryStateParts`) dos estados de vazio e de erro: `icon`, `title`, `description` e `action`. No erro com o dado antigo em tela, `title` e `action` vão ao aviso e ao botão de tentar de novo, e `description` ao detalhe. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

### Eventos

Sem eventos próprios.

### Slots

- `slots.loading`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<Record<string, never>>`
- `slots.empty`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ config: EmptyConfig; }>`
- `slots.error`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ error: unknown; detail?: string \| undefined; refetch?: (() => unknown) \| undefined; }>)`
- `slots.forbidden`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ error: unknown; }>`

### Partes

- `classNames.icon`
- `classNames.title`
- `classNames.description`
- `classNames.action`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [QueryStatePart](https://geminexus.github.io/Reactify/api/tipos/QueryStatePart.md), [QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md), [SkeletonPreset](https://geminexus.github.io/Reactify/api/tipos/SkeletonPreset.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md).

## Anatomia

- `className`: Raiz
- `classNames.icon`: Ícone
- `classNames.title`: Título
- `classNames.description`: Descrição
- `classNames.action`: Ação

## Guia

### Props

#### Vazio

`empty` diz o que falta, por quê e a ação que resolve (uma `ActionConfig`). Sem ele, o vazio é o título do idioma (“Nenhum item”). O que conta como vazio é o `isEmpty`; o padrão é lista vazia, `null` ou `undefined`.

```tsx title="vazio.tsx"
import { Card, QueryState, toast } from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";

import type { Invoice } from "./faturas";

function EmptyInvoices() {
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState
        query={{ status: "success", data: [] as Invoice[] }}
        empty={{
          icon: <FileTextIcon aria-hidden />,
          title: "Nenhuma fatura em aberto",
          description: "As faturas emitidas aparecem aqui até o pagamento.",
          action: {
            label: "Emitir fatura",
            icon: <PlusIcon aria-hidden />,
            onSelect: () => toast("Abrindo a emissão de fatura"),
          },
        }}
      >
        {(data) => <p className="text-ui">{data.length} faturas</p>}
      </QueryState>
    </Card>
  );
}
```

```ts title="faturas.ts"
export interface Invoice {
  id: string;
  customer: string;
  dueDate: string;
  total: number;
}

export const invoices: Invoice[] = [
  { id: "1093", customer: "Mercado Bom Preço", dueDate: "2026-12-10", total: 1249.9 },
  { id: "1092", customer: "Padaria Trigo Fino", dueDate: "2026-12-12", total: 386 },
  { id: "1090", customer: "Café Serra Azul", dueDate: "2026-12-15", total: 2180.5 },
];
```

#### Esqueleto

Na primeira busca (`status: "pending"`), o `skeleton` toma o lugar do conteúdo: o objeto de um preset do **Skeleton** (`{ preset: "list" }`) ou um nó. Sem ele, um bloco genérico; com `null`, nada.

```tsx title="esqueleto.tsx"
import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";

import type { Invoice } from "./faturas";

// A primeira busca, ainda sem resposta.
const query: DataStateInput<Invoice[]> = { status: "pending" };

function SkeletonWhileLoading() {
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState query={query} skeleton={{ preset: "list", rows: 3 }}>
        {(data) => <p className="text-ui">{data.length} faturas</p>}
      </QueryState>
    </Card>
  );
}
```

```ts title="faturas.ts"
export interface Invoice {
  id: string;
  customer: string;
  dueDate: string;
  total: number;
}

export const invoices: Invoice[] = [
  { id: "1093", customer: "Mercado Bom Preço", dueDate: "2026-12-10", total: 1249.9 },
  { id: "1092", customer: "Padaria Trigo Fino", dueDate: "2026-12-12", total: 386 },
  { id: "1090", customer: "Café Serra Azul", dueDate: "2026-12-15", total: 2180.5 },
];
```

#### Erro e Tentar de novo

O erro mostra o `detail` do servidor (de `error.detail` ou `error.problem.detail`), nunca a `message` crua, e o Tentar de novo chama o `refetch`. Sem `refetch`, o botão não aparece. Clique para buscar de novo.

```tsx title="erro.tsx"
import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

function ErrorAndRetry() {
  const [query, setQuery] = useState<DataStateInput<Invoice[]>>(() => failed());

  // A busca falha; "Tentar de novo" carrega e volta com as faturas.
  function failed(): DataStateInput<Invoice[]> {
    return {
      status: "error",
      // O kit lê do erro só o `status` e o `detail`; a `message` crua nunca aparece.
      error: { status: 503, detail: "O servidor de faturas não respondeu. Tente em instantes." },
      refetch: () => {
        setQuery({ status: "pending" });
        setTimeout(() => setQuery({ status: "success", data: invoices }), 1200);
      },
    };
  }

  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState query={query} skeleton={{ preset: "list", rows: 3 }}>
        {(data) => <InvoiceList invoices={data} />}
      </QueryState>
    </Card>
  );
}
```

```ts title="faturas.ts"
export interface Invoice {
  id: string;
  customer: string;
  dueDate: string;
  total: number;
}

export const invoices: Invoice[] = [
  { id: "1093", customer: "Mercado Bom Preço", dueDate: "2026-12-10", total: 1249.9 },
  { id: "1092", customer: "Padaria Trigo Fino", dueDate: "2026-12-12", total: 386 },
  { id: "1090", customer: "Café Serra Azul", dueDate: "2026-12-15", total: 2180.5 },
];
```

```tsx title="lista-de-faturas.tsx"
import { List, useFormat } from "@geminexus/reactify";

import type { Invoice } from "./faturas";

/** A lista que a tela desenha quando as faturas chegam. */
export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <List
      label="Faturas em aberto"
      divider="line"
      items={invoices}
      render={(invoice) => ({
        id: invoice.id,
        title: invoice.customer,
        description: `#${invoice.id} · vence em ${formatDate(invoice.dueDate, "date")}`,
        details: <span className="tabular-nums">{formatNumber("currency", invoice.total)}</span>,
      })}
    />
  );
}
```

#### Sem acesso

O erro com status 403 (em `error.status` ou `error.problem.status`) vira o sem acesso, sem Tentar de novo: buscar de novo não muda a resposta.

```tsx title="sem-acesso.tsx"
import { Card, QueryState, type DataStateInput } from "@geminexus/reactify";

import type { Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

// O 403 vem em `error.status` (ou em `error.problem.status`).
const query: DataStateInput<Invoice[]> = { status: "error", error: { status: 403 } };

function Forbidden() {
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState query={query}>{(data) => <InvoiceList invoices={data} />}</QueryState>
    </Card>
  );
}
```

```ts title="faturas.ts"
export interface Invoice {
  id: string;
  customer: string;
  dueDate: string;
  total: number;
}

export const invoices: Invoice[] = [
  { id: "1093", customer: "Mercado Bom Preço", dueDate: "2026-12-10", total: 1249.9 },
  { id: "1092", customer: "Padaria Trigo Fino", dueDate: "2026-12-12", total: 386 },
  { id: "1090", customer: "Café Serra Azul", dueDate: "2026-12-15", total: 2180.5 },
];
```

```tsx title="lista-de-faturas.tsx"
import { List, useFormat } from "@geminexus/reactify";

import type { Invoice } from "./faturas";

/** A lista que a tela desenha quando as faturas chegam. */
export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <List
      label="Faturas em aberto"
      divider="line"
      items={invoices}
      render={(invoice) => ({
        id: invoice.id,
        title: invoice.customer,
        description: `#${invoice.id} · vence em ${formatDate(invoice.dueDate, "date")}`,
        details: <span className="tabular-nums">{formatNumber("currency", invoice.total)}</span>,
      })}
    />
  );
}
```

#### Atualizando e erro com dado em tela

Com as faturas na tela, a nova busca (`isFetching`) não as tira: aparece a marca “Atualizando”. Se ela falha, o dado fica e o aviso com Tentar de novo entra acima dele.

```tsx title="atualizando.tsx"
import { Button, Card, QueryState, type DataStateInput } from "@geminexus/reactify";
import { RefreshCwIcon, WifiOffIcon } from "lucide-react";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const loaded: DataStateInput<Invoice[]> = { status: "success", data: invoices };

function RefreshWithData() {
  const [query, setQuery] = useState(loaded);
  const refetch = (fail: boolean) => {
    setQuery({ ...loaded, isFetching: true });
    setTimeout(
      () =>
        setQuery(
          fail
            ? {
                status: "error",
                data: invoices,
                error: { status: 503, detail: "A conexão caiu no meio da busca." },
                refetch: () => refetch(false),
              }
            : loaded,
        ),
      1200,
    );
  };
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <div className="flex flex-wrap gap-2">
        <Button prependIcon={<RefreshCwIcon aria-hidden />} onClick={() => refetch(false)}>
          Atualizar
        </Button>
        <Button prependIcon={<WifiOffIcon aria-hidden />} onClick={() => refetch(true)}>
          Atualizar com falha
        </Button>
      </div>
      <Card title="Faturas em aberto">
        <QueryState query={query}>{(data) => <InvoiceList invoices={data} />}</QueryState>
      </Card>
    </div>
  );
}
```

```ts title="faturas.ts"
export interface Invoice {
  id: string;
  customer: string;
  dueDate: string;
  total: number;
}

export const invoices: Invoice[] = [
  { id: "1093", customer: "Mercado Bom Preço", dueDate: "2026-12-10", total: 1249.9 },
  { id: "1092", customer: "Padaria Trigo Fino", dueDate: "2026-12-12", total: 386 },
  { id: "1090", customer: "Café Serra Azul", dueDate: "2026-12-15", total: 2180.5 },
];
```

```tsx title="lista-de-faturas.tsx"
import { List, useFormat } from "@geminexus/reactify";

import type { Invoice } from "./faturas";

/** A lista que a tela desenha quando as faturas chegam. */
export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <List
      label="Faturas em aberto"
      divider="line"
      items={invoices}
      render={(invoice) => ({
        id: invoice.id,
        title: invoice.customer,
        description: `#${invoice.id} · vence em ${formatDate(invoice.dueDate, "date")}`,
        details: <span className="tabular-nums">{formatNumber("currency", invoice.total)}</span>,
      })}
    />
  );
}
```

### Slots

#### Erro por slot

`slots` troca o conteúdo de um estado: `loading`, `empty`, `error` ou `forbidden`. Em função, `error` recebe o erro, o `detail` já lido e o `refetch`; aqui, o erro vira um **Alert** com a ação.

```tsx title="erro-por-slot.tsx"
import { Alert, Button, Card, QueryState, type DataStateInput } from "@geminexus/reactify";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

function ErrorSlot() {
  const [loaded, setLoaded] = useState(false);
  const query: DataStateInput<Invoice[]> = loaded
    ? { status: "success", data: invoices }
    : {
        status: "error",
        error: { status: 504, detail: "A consulta ao banco passou de 30 segundos." },
        refetch: () => setLoaded(true),
      };
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <QueryState
        query={query}
        slots={{
          // O slot recebe o erro, o `detail` já lido e o `refetch`.
          error: ({ detail, refetch }) => (
            <Alert
              tone="danger"
              title="As faturas não carregaram"
              actions={
                refetch && (
                  <Button
                    size="sm"
                    variant="outlined"
                    color="currentColor"
                    onClick={() => refetch()}
                  >
                    Carregar de novo
                  </Button>
                )
              }
            >
              {detail}
            </Alert>
          ),
        }}
      >
        {(data) => <InvoiceList invoices={data} />}
      </QueryState>
    </Card>
  );
}
```

```ts title="faturas.ts"
export interface Invoice {
  id: string;
  customer: string;
  dueDate: string;
  total: number;
}

export const invoices: Invoice[] = [
  { id: "1093", customer: "Mercado Bom Preço", dueDate: "2026-12-10", total: 1249.9 },
  { id: "1092", customer: "Padaria Trigo Fino", dueDate: "2026-12-12", total: 386 },
  { id: "1090", customer: "Café Serra Azul", dueDate: "2026-12-15", total: 2180.5 },
];
```

```tsx title="lista-de-faturas.tsx"
import { List, useFormat } from "@geminexus/reactify";

import type { Invoice } from "./faturas";

/** A lista que a tela desenha quando as faturas chegam. */
export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <List
      label="Faturas em aberto"
      divider="line"
      items={invoices}
      render={(invoice) => ({
        id: invoice.id,
        title: invoice.customer,
        description: `#${invoice.id} · vence em ${formatDate(invoice.dueDate, "date")}`,
        details: <span className="tabular-nums">{formatNumber("currency", invoice.total)}</span>,
      })}
    />
  );
}
```

### Exemplos

#### Faturas do cliente

Uma peça para os cinco estados da mesma busca. Troque a resposta: o resultado do TanStack Query entra direto em `query`; de outra biblioteca, mapeie `status`, `data`, `error` e `refetch`.

```tsx title="faturas-do-cliente.tsx"
import { Card, ChipGroup, QueryState, toast, type DataStateInput } from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const scenarios = [
  { value: "success", label: "Com faturas" },
  { value: "pending", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
  { value: "forbidden", label: "Sem acesso" },
];

// O que a busca devolveria em cada cenário.
function queryOf(scenario: string, refetch: () => void): DataStateInput<Invoice[]> {
  switch (scenario) {
    case "pending":
      return { status: "pending" };
    case "empty":
      return { status: "success", data: [] };
    case "error":
      return {
        status: "error",
        error: { status: 503, detail: "O servidor de faturas não respondeu." },
        refetch,
      };
    case "forbidden":
      return { status: "error", error: { status: 403 } };
    default:
      return { status: "success", data: invoices };
  }
}

function CustomerInvoices() {
  const [scenario, setScenario] = useState(["success"]);
  const refetch = () => {
    setScenario(["pending"]);
    setTimeout(() => setScenario(["success"]), 1200);
  };
  return (
    <div className="flex w-full flex-col gap-4">
      <ChipGroup
        label="Resposta da busca"
        items={scenarios}
        value={scenario}
        onValueChange={setScenario}
        mandatory
      />
      <Card title="Faturas em aberto" subtitle="Mercado Bom Preço" className="w-full">
        <QueryState
          query={queryOf(scenario[0], refetch)}
          skeleton={{ preset: "list", rows: 3 }}
          empty={{
            icon: <FileTextIcon aria-hidden />,
            title: "Nenhuma fatura em aberto",
            description: "As faturas do cliente aparecem aqui até o pagamento.",
            action: {
              label: "Emitir fatura",
              icon: <PlusIcon aria-hidden />,
              onSelect: () => toast("Abrindo a emissão de fatura"),
            },
          }}
        >
          {(data) => <InvoiceList invoices={data} />}
        </QueryState>
      </Card>
    </div>
  );
}
```

```ts title="faturas.ts"
export interface Invoice {
  id: string;
  customer: string;
  dueDate: string;
  total: number;
}

export const invoices: Invoice[] = [
  { id: "1093", customer: "Mercado Bom Preço", dueDate: "2026-12-10", total: 1249.9 },
  { id: "1092", customer: "Padaria Trigo Fino", dueDate: "2026-12-12", total: 386 },
  { id: "1090", customer: "Café Serra Azul", dueDate: "2026-12-15", total: 2180.5 },
];
```

```tsx title="lista-de-faturas.tsx"
import { List, useFormat } from "@geminexus/reactify";

import type { Invoice } from "./faturas";

/** A lista que a tela desenha quando as faturas chegam. */
export function InvoiceList({ invoices }: { invoices: Invoice[] }) {
  const { formatDate, formatNumber } = useFormat();
  return (
    <List
      label="Faturas em aberto"
      divider="line"
      items={invoices}
      render={(invoice) => ({
        id: invoice.id,
        title: invoice.customer,
        description: `#${invoice.id} · vence em ${formatDate(invoice.dueDate, "date")}`,
        details: <span className="tabular-nums">{formatNumber("currency", invoice.total)}</span>,
      })}
    />
  );
}
```

## Acessibilidade

- O esqueleto fica numa região que anuncia “Carregando”.
- O erro e o sem acesso são anunciados na hora (`role="alert"`).
- A marca “Atualizando” é anunciada por uma região que já existe antes da nova busca, e por isso o leitor de tela a lê.

## Quando usar e quando não usar

Use em toda lista ou página que lê dados do servidor: a tela não repete a mesma árvore de `if` para carregando, vazio e erro.

- Numa ação que a pessoa dispara (salvar, excluir), use o `loading` do **Button** e o `toast()`.
- A `List` e a `DataTable` já leem a busca pela `query` delas.

## Veja também

- [Skeleton](https://geminexus.github.io/Reactify/componentes/skeleton.md)
- [Alert](https://geminexus.github.io/Reactify/componentes/alert.md)
