# QueryState

Decide o que a tela de uma busca mostra: o esqueleto, o vazio com a ação que resolve, o erro com Tentar de novo, o sem acesso ou o conteúdo.

```tsx
import { QueryState, EmptyState } from "@geminexus/reactify";
```

## API

### QueryState

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `query` (obrigatória) | `DataStateInput<T>` | — | Estado da busca (`DataStateInput`): o resultado do TanStack Query serve direto. Só `status` é obrigatório; sem `refetch`, o erro não oferece "Tentar de novo". |
| `isEmpty` | `(data: T) => boolean` | — | Diz se o dado, já carregado, conta como vazio. Padrão: lista vazia, `null` ou `undefined`. |
| `empty` | `EmptyConfig` | — | O que o vazio mostra. Padrão: o `emptyTitle` das mensagens. |
| `filtered` | `boolean` | `false` | Há busca ou filtro em vigor: o vazio passa a dizer que nada foi encontrado (o `emptyFiltered`), e não que a coleção está vazia (o `empty`). Padrão: `false`. |
| `emptyFiltered` | `EmptyConfig` | — | O que o vazio mostra com `filtered`. Padrão: o `filteredEmptyTitle` e o `filteredEmptyDescription` das mensagens. |
| `refreshing` | `"mark" \| "fade" \| "none"` | `"mark"` | Como a nova busca aparece com o dado em tela (`isFetching`): `mark`, a marca "Atualizando" no canto; `fade`, o conteúdo esmaece até a resposta chegar, sem marca (filtro e busca que trocam a lista inteira); `none`, nada (o app mostra por conta própria). O anúncio ao leitor de tela sai nos três. Padrão: `"mark"`. |
| `error` | `ErrorStateConfig \| ((info: ErrorInfo) => ErrorStateConfig \| undefined)` | — | O que o erro mostra, por cima do padrão do tipo da falha (título, dica, ícone e ação por `ErrorKind`). Objeto vale para todo erro; função decide por tipo e devolve `undefined` para ficar no padrão: `error={({ kind }) => kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined}`. |
| `errorMessage` | `string` | — | Texto do erro genérico (rede, servidor e desconhecido); sem ele, o `loadError` das mensagens do kit. @deprecated Use `error.title`. Continua valendo até a 1.0. |
| `frame` | `EmptyFrame` | — | Moldura do vazio e do erro (`EmptyFrame`; ver `EmptyState.frame`). |
| `headingLevel` | `HeadingLevel` | — | Nível do título do vazio e do erro (`h1`…`h6`); sem ele, o título é um `div`. |
| `skeleton` | `ReactNode \| SkeletonPreset` | — | Esqueleto: um nó (fica numa região "Carregando") ou o objeto de um preset (`{ preset: "list" }`), que já anuncia. O nó `<Skeleton preset>` também já anuncia e entra sem a região de fora. Sem ele (`undefined`), um bloco genérico; `null` ou `false`, nenhum esqueleto (nada é desenhado). |
| `slots` | `QueryStateSlots` | — | Conteúdo de cada estado (`QueryStateSlots`). |
| `children` (obrigatória) | `(data: T) => ReactNode` | — | Desenha o conteúdo com o dado carregado (e não vazio). |
| `className` | `string` | — | Classes extras na raiz do estado que está em tela (o vazio, o erro, o esqueleto ou o envoltório do conteúdo): layout, como margem e posição na grade. Estilo só do quadro vai em `classNames.state`; só do conteúdo, em `classNames.content`. |
| `classNames` | `ClassNames<QueryStatePart>` | — | Classes por parte (`queryStateParts`): `state` é o quadro do vazio, do erro e do sem acesso (o aviso, no erro com o dado antigo em tela); `content`, o envoltório do conteúdo carregado; `icon`, `title`, `description` e `action`, as partes do quadro (no aviso, `description` é a dica e `action` o botão). `refreshing` é a marca "Atualizando" sobre o conteúdo, durante uma nova busca. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onClearFilters` | `() => void` | Limpa a busca e os filtros do app. Com ela, o vazio de `filtered` oferece "Limpar filtros" (no lugar da ação do `emptyFiltered`, como na `DataTable`). |

#### Slots

- `slots.loading`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<Record<string, never>>`
- `slots.empty`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ config: EmptyConfig; filtered: boolean; }>`
- `slots.error`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| (SlotRender<{ error: unknown; detail?: string \| undefined; refetch?: (() => unknown) \| undefined; kind: ErrorKind; }>)`
- `slots.forbidden`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<{ error: unknown; }>`

#### Partes

- `className`
  - `data-status` (`"pending" | "error" | "forbidden" | "empty" | "success"`): O estado em tela: carregando, erro, sem acesso (403), vazio ou o conteúdo. Com `skeleton` de preset, o carregando é o `Skeleton` (com o `data-preset` dele), sem este atributo.
  - `data-fetching`: Nova busca em andamento com o conteúdo em tela (`isFetching`).
  - `data-refreshing` (`"mark" | "fade" | "none"`): Como a nova busca aparece (`refreshing`), no envoltório do conteúdo, junto do `data-fetching`.
  - `data-filtered`: O vazio é o de busca ou filtro sem resultado (`filtered`), na raiz do vazio.
  - `data-placeholder`: O conteúdo em tela é o dado de antes, à espera do novo (`isPlaceholderData`).
  - `data-error-kind` (`"offline" | "network" | "server" | "unauthorized" | "forbidden" | "notFound" | "unknown"`): O tipo da falha (`errorKind`), na raiz do erro e do sem acesso: o quadro, o invólucro do erro com o dado antigo em tela e o do estado desenhado por slot.
- `classNames.state`
  - `data-frame` (`"none" | "solid" | "dashed"`): A moldura em vigor do quadro do vazio e do erro (ver `EmptyState.frame`). Não sai no erro com o dado antigo em tela (o aviso não é quadro) nem no invólucro do estado desenhado por slot.
  - `data-layout` (`"block" | "inline"`): A forma do vazio e do erro (`EmptyConfig.layout`; ver `EmptyState.layout`).
- `classNames.content`
- `classNames.refreshing`
- `classNames.icon`
- `classNames.title`
- `classNames.description`
- `classNames.action`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [EmptyFrame](https://geminexus.github.io/Reactify/api/tipos/EmptyFrame.md), [ErrorInfo](https://geminexus.github.io/Reactify/api/tipos/ErrorInfo.md), [ErrorKind](https://geminexus.github.io/Reactify/api/tipos/ErrorKind.md), [ErrorStateConfig](https://geminexus.github.io/Reactify/api/tipos/ErrorStateConfig.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [QueryStatePart](https://geminexus.github.io/Reactify/api/tipos/QueryStatePart.md), [QueryStateSlots](https://geminexus.github.io/Reactify/api/tipos/QueryStateSlots.md), [SkeletonPreset](https://geminexus.github.io/Reactify/api/tipos/SkeletonPreset.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md).

### EmptyState

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | — | Ícone ou ilustração acima do título. Decorativo. |
| `title` (obrigatória) | `ReactNode` | — | O que falta ("Nenhum pedido hoje"). `null` não desenha o título. |
| `description` | `ReactNode` | — | Por quê e o que fazer. Vai num `div`: aceita bloco (lista, link). |
| `action` | `EmptyAction` | — | A ação que resolve (uma `ActionConfig` sem `id`): botão, ou link com `href`. |
| `layout` | `EmptyLayout` | — | A forma (`EmptyLayout`): `block` (padrão), o quadro centralizado; `inline`, uma linha apagada no lugar da lista, com o título e a descrição em sequência, o ícone pequeno antes e a ação como link de texto. No `inline`, a moldura e o `headingLevel` não valem. @example <EmptyState layout="inline" title="Nenhuma música neste álbum." /> |
| `frame` | `EmptyFrame` | — | Moldura (`EmptyFrame`). Padrão: `none` dentro de um `Card` (quadro dentro de quadro não), `solid` fora; `dashed` só quando pedida (área de soltar). |
| `headingLevel` | `HeadingLevel` | — | Nível do título (`h1`…`h6`), para ele entrar na navegação por títulos; a página 404 do app usa `1`. Sem ele, o título é um `div`. |
| `classNames` | `ClassNames<EmptyStatePart>` | — | Classes por parte (`emptyStateParts`); `content` é a faixa da ação e do conteúdo extra. |
| `slotProps` | `SlotProps<EmptyStateSlotProps>` | — | Props das subpeças (`EmptyStateSlotProps`), somadas às do kit: o botão da ação (`action`: `variant`, `color`, `rounded`, `className`, `classNames`). Numa instância ou em todas, pela chave `EmptyState` do `KitDefaults`. @example <EmptyState title="Nenhum pedido" action={novo} slotProps={{ action: { variant: "tonal" } }} /> |
| `children` | `ReactNode` | — | Conteúdo extra abaixo da ação (um link de ajuda, um segundo botão). |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

Repassa também as props nativas do elemento.

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-frame` (`"none" | "solid" | "dashed"`): A moldura em vigor: a prop, o padrão ou a do contexto (sem moldura dentro de um `Card`).
  - `data-layout` (`"block" | "inline"`): A forma do vazio (`layout`).
- `classNames.icon`
- `classNames.title`
- `classNames.description`
- `classNames.action`
- `classNames.content`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [EmptyAction](https://geminexus.github.io/Reactify/api/tipos/EmptyAction.md), [EmptyFrame](https://geminexus.github.io/Reactify/api/tipos/EmptyFrame.md), [EmptyLayout](https://geminexus.github.io/Reactify/api/tipos/EmptyLayout.md), [EmptyStatePart](https://geminexus.github.io/Reactify/api/tipos/EmptyStatePart.md), [EmptyStateSlotProps](https://geminexus.github.io/Reactify/api/tipos/EmptyStateSlotProps.md), [HeadingLevel](https://geminexus.github.io/Reactify/api/tipos/HeadingLevel.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md).

## Anatomia

- `className`: Raiz
- `classNames.state`: Quadro
- `classNames.content`: Conteúdo
- `classNames.refreshing`: Atualizando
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

#### Busca sem resultado

Vazio porque a busca ou o filtro não achou nada é outro caso: a saída é limpar, não criar. Com `filtered`, o vazio passa a ser o `emptyFiltered` (sem ele, o texto do idioma), e o `onClearFilters` põe o Limpar filtros. Apague a busca para ver o vazio da coleção.

```tsx title="busca-sem-resultado.tsx"
import { Card, QueryState, SearchField, toast } from "@geminexus/reactify";
import { FileTextIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import { invoices } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

function InvoiceSearch() {
  const [search, setSearch] = useState("Farmácia");
  const term = search.trim().toLowerCase();
  const found = invoices.filter((invoice) => invoice.customer.toLowerCase().includes(term));
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <div className="flex flex-col gap-4">
        <SearchField
          label="Buscar faturas"
          labelPlacement="hidden"
          placeholder="Nome do cliente"
          value={search}
          onChange={(next) => setSearch(next ?? "")}
        />
        <QueryState
          query={{ status: "success", data: found }}
          // Com busca em vigor, o vazio é o de "nada encontrado", com a saída.
          filtered={term !== ""}
          onClearFilters={() => setSearch("")}
          emptyFiltered={{
            title: `Nenhuma fatura de “${search.trim()}”`,
            description: "Confira o nome ou limpe a busca para ver todas.",
          }}
          // Sem busca, a coleção está vazia mesmo: a ação cria a primeira.
          empty={{
            icon: <FileTextIcon aria-hidden />,
            title: "Nenhuma fatura em aberto",
            action: {
              label: "Emitir fatura",
              icon: <PlusIcon aria-hidden />,
              onSelect: () => toast("Abrindo a emissão de fatura"),
            },
          }}
        >
          {(data) => <InvoiceList invoices={data} />}
        </QueryState>
      </div>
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

O erro com status 403 (em `error.status` ou `error.problem.status`) vira o sem acesso, sem Tentar de novo: buscar de novo não muda a resposta. Dentro de um **Card**, o quadro fica sem moldura; fora, com fio (`frame`).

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

#### Erro por tipo

O erro é dito pelo tipo da falha (`errorKind`, de `helpers`): sem conexão, rede, servidor, sessão expirada (401), sem acesso (403), não encontrado (404) ou desconhecido, cada um com título, dica e ícone do kit. Tentar de novo só aparece onde buscar de novo pode mudar a resposta. `error` troca o padrão: em objeto, para todo erro; em função, por tipo, devolvendo `undefined` para ficar no padrão. Aqui, o 401 ganha “Entrar”.

```tsx title="erro-por-tipo.tsx"
import { Card, QueryState, toast, type DataStateInput } from "@geminexus/reactify";

import type { Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const sessionExpired: DataStateInput<Invoice[]> = {
  status: "error",
  error: { status: 401 },
  refetch: () => toast("Buscando de novo"),
};
const serverDown: DataStateInput<Invoice[]> = {
  status: "error",
  error: { status: 503 },
  refetch: () => toast("Buscando de novo"),
};

function ErrorByKind() {
  return (
    <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(min(100%,18rem),1fr))] gap-4">
      {[sessionExpired, serverDown].map((query, index) => (
        <Card key={index} title="Faturas em aberto">
          <QueryState
            query={query}
            // Só o 401 muda: "Entrar" no lugar do padrão; os outros tipos ficam no do kit.
            error={({ kind }) =>
              kind === "unauthorized" ? { action: { label: "Entrar", href: "/entrar" } } : undefined
            }
          >
            {(data) => <InvoiceList invoices={data} />}
          </QueryState>
        </Card>
      ))}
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

#### Vazio sem busca

O quadro do vazio é o **EmptyState**, que serve também sem `query`: a página 404 do app, uma seleção vazia. `headingLevel` põe o título na navegação por títulos (`1` numa página); o mesmo vale no `QueryState`.

```tsx title="vazio-sem-busca.tsx"
import { EmptyState } from "@geminexus/reactify";
import { MapPinOffIcon } from "lucide-react";

// Sem busca nenhuma: a página 404 do app, com o título em `h1`.
function NotFoundPage() {
  return (
    <EmptyState
      className="w-full max-w-md"
      headingLevel={1}
      icon={<MapPinOffIcon aria-hidden />}
      title="Página não encontrada"
      description="O endereço pode ter mudado ou a fatura foi cancelada."
      action={{ label: "Voltar às faturas", href: "/faturas" }}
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

#### Atualizando com o conteúdo esmaecido

`refreshing="fade"` troca a marca pelo conteúdo esmaecido até a resposta chegar: serve ao filtro e à busca, que trocam a lista inteira (com o `placeholderData` do TanStack Query, a lista de antes fica no lugar). `"none"` não mostra nada. Troque o vencimento.

```tsx title="atualizando-esmaecido.tsx"
import { Card, ChipGroup, QueryState, type DataStateInput } from "@geminexus/reactify";
import { useRef, useState } from "react";

import { invoices, type Invoice } from "./faturas";
import { InvoiceList } from "./lista-de-faturas";

const periods = [
  { value: "all", label: "Todas" },
  { value: "week", label: "Vencem esta semana" },
  { value: "later", label: "Depois" },
];

function invoicesOf(period: string): Invoice[] {
  if (period === "week") return invoices.filter((invoice) => invoice.dueDate <= "2026-12-12");
  if (period === "later") return invoices.filter((invoice) => invoice.dueDate > "2026-12-12");
  return invoices;
}

function FadeWhileRefreshing() {
  const [period, setPeriod] = useState(["all"]);
  const [query, setQuery] = useState<DataStateInput<Invoice[]>>({
    status: "success",
    data: invoices,
  });
  const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
  const changePeriod = (next: string[]) => {
    setPeriod(next);
    // A lista de antes fica na tela, esmaecida, até a resposta do novo filtro.
    setQuery((current) => ({ ...current, isFetching: true, isPlaceholderData: true }));
    clearTimeout(timer.current);
    timer.current = setTimeout(
      () => setQuery({ status: "success", data: invoicesOf(next[0]) }),
      900,
    );
  };
  return (
    <Card title="Faturas em aberto" className="w-full max-w-md">
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Vencimento"
          items={periods}
          value={period}
          onValueChange={changePeriod}
          mandatory
        />
        <QueryState query={query} refreshing="fade">
          {(data) => <InvoiceList invoices={data} />}
        </QueryState>
      </div>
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
- A marca “Atualizando” é anunciada por uma região que já existe antes da nova busca, e por isso o leitor de tela a lê. O anúncio sai também com `refreshing="fade"` e `"none"`, e o conteúdo fica com `aria-busy` durante a busca.

## Quando usar e quando não usar

Use em toda lista ou página que lê dados do servidor: a tela não repete a mesma árvore de `if` para carregando, vazio e erro.

- Numa ação que a pessoa dispara (salvar, excluir), use o `loading` do **Button** e o `toast()`.
- A `List` e a `DataTable` já leem a busca pela `query` delas; a `DataTable` já troca o vazio pelo de filtro sozinha.

## Veja também

- [Skeleton](https://geminexus.github.io/Reactify/componentes/skeleton.md)
- [Alert](https://geminexus.github.io/Reactify/componentes/alert.md)
