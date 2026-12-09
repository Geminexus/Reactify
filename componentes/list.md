# List

Registros em linhas ou em grade de cartões, com mídia, carimbo, ações e destino, e os estados de carregando, vazio e erro.

```tsx
import { List, ListItem } from "@geminexus/reactify";
```

## API

### List

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `layout` (aceita breakpoint) | `Responsive<ListLayout>` | `"simple"` | `simple`: linhas de texto. `media`: linhas com ícone, avatar ou miniatura. `grid`: grade de cartões, com as colunas de `columns`. Padrão: `simple`. Aceita valor por breakpoint (`{ base: "media", lg: "grid" }`), pela tela ou pelo contêiner em volta (cartão, painel), não pela largura da própria lista como as `columns`. Resolvido por JS, porque troca a mídia, a forma dos itens e a densidade padrão: no servidor vale o da `base`, e a troca acontece na hidratação. |
| `items` (obrigatória) | `readonly R[]` | — | Registros a listar, na ordem em que aparecem. |
| `render` (obrigatória) | `(item: R) => ListItemContent` | — | Converte um registro no conteúdo do item (título, mídia, carimbo, ações). |
| `query` | `Partial<Omit<DataStateInput<unknown>, "data">>` | — | Estado da busca dos itens, parcial (`status`, `error`, `isFetching`, `refetch`). Sem ela, a lista mostra os `items` (ou o vazio). |
| `loading` | `boolean` | — | Carregando: sem itens, o esqueleto; com itens, eles ficam e aparece a marca “Atualizando”. O `status: "error"` da `query` vence. |
| `empty` | `EmptyConfig` | — | Lista vazia: o que falta e a ação que resolve. Padrão: `{ title: messages.emptyTitle }`. |
| `label` (obrigatória) | `string` | — | Nome acessível da lista ("Clientes", "Faturas do mês"). |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro vertical dos itens. Sem a prop nem padrão (`KitDefaults`), segue a densidade da subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`); sem nenhuma, `comfortable` nas linhas e `default` na grade. Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `columns` (aceita breakpoint) | `Responsive<ListColumns>` | `{ base: 1, sm: 2, md: 3 }` | Colunas da grade (`layout="grid"`), pela largura da própria lista (o contêiner), não da tela. Padrão: `{ base: 1, sm: 2, md: 3 }` (duas a partir de 640px de contêiner, três a partir de 768px). Fora da grade é ignorada, com aviso em dev. Aceita valor por breakpoint, sempre da largura da lista, em qualquer escopo. `{ mobile: v }` é o aparelho: vale com a tela abaixo do breakpoint de celular do provider (`max-md:`); fora dele, o padrão em vigor pela largura da lista, com os degraus presos à tela (`md:@kit-sm:`). Para trocar por `className`, use a mesma variante (`max-md:grid-cols-2`, `md:@kit-sm:grid-cols-3`). |
| `divider` | `ListDivider` | `"none"` | Separação entre as linhas; a grade a ignora. Padrão: `none`. |
| `className` | `string` | — | Classes extras na lista (`ul`) e no esqueleto do carregamento. Para trocar as colunas da grade, prefira `columns`. |
| `classNames` | `ClassNames<ListPart>` | — | Classes por parte (`listParts`): `item` (cada `li`, a linha ou o cartão), `media` (a placa da mídia), `actions` (a casa do menu de ações, na ponta) e `details` (a linha de dados secundários). A parte que não aparece não recebe classe. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

#### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onItemClick` | `(item: R) => void` | Abre o item na mesma tela (o título vira um botão esticado). Vale para o item sem `href` nem `onClick` próprios, e nunca para o desabilitado. |

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `classNames.item`
  - `data-selected`: O item atual (`selected`).
  - `data-disabled`: Item indisponível (`disabled`).
- `classNames.media`
- `classNames.actions`
- `classNames.details`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [ListColumns](https://geminexus.github.io/Reactify/api/tipos/ListColumns.md), [ListDivider](https://geminexus.github.io/Reactify/api/tipos/ListDivider.md), [ListItemContent](https://geminexus.github.io/Reactify/api/tipos/ListItemContent.md), [ListLayout](https://geminexus.github.io/Reactify/api/tipos/ListLayout.md), [ListPart](https://geminexus.github.io/Reactify/api/tipos/ListPart.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

### ListItem

#### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `icon` | `ReactNode` | — | Ícone antes do texto, alinhado à primeira linha do título. Decorativo. |
| `media` | `ReactNode` | — | Mídia antes do texto (avatar, miniatura, placa com ícone), no topo do item. Não é escondida do leitor de tela: um texto `sr-only` dentro dela é lido. Com `media`, o `icon` não aparece. |
| `title` (obrigatória) | `ReactNode` | — | Título do item, em UI; quebra linha inteiro, sem corte. |
| `description` | `ReactNode` | — | Texto de apoio na linha de baixo: começa na coluna do título e vai até a borda direita, por baixo do `meta` e das ações. Quebra inteiro: nunca é cortado. |
| `meta` | `ReactNode` | — | Dado curto à direita do título (data, contagem, indicador), antes das ações. |
| `actions` | `ReactNode` | — | Botões do item, na ponta direita. |
| `children` | `ReactNode` | — | Conteúdo extra sob a descrição, na mesma largura dela (linha de dados, carimbo). |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro vertical, na escala de linha. Sem a prop nem padrão (`KitDefaults`), segue o `data-density` do ancestral (`default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `selected` | `boolean` | `false` | Item escolhido: o título vai ao peso 600 e o ícone, à cor do texto. Só isso não basta como sinal: o pai soma um segundo (o fundo e o fio da linha da List, o visto à direita da opção do Autocomplete). O item só marca o estado (`data-selected`) para o estilo; quem diz a escolha ao leitor de tela é o pai (a opção do Autocomplete, a linha da List), dono do papel. |
| `disabled` | `boolean` | `false` | Item indisponível: esmaece a mídia, o título e as ações, e as ações ficam inertes (fora do Tab e do ponteiro). A descrição, o `meta` e o conteúdo extra (onde vai o motivo) ficam com o contraste normal, legíveis. O bloqueio do resto da interação (link, clique, opção) é do pai. |
| `className` | `string` | — | Classes extras na raiz do item. |
| `classNames` | `ClassNames<ListItemPart, ListItemClassState>` | — | Classes por parte (`listItemParts`): `media` (a casa da mídia ou do ícone), `title`, `description`, `meta` e `actions`. A parte que não aparece não recebe classe. Cada parte aceita texto ou função do estado (`ListItemClassState`): `{ title: ({ selected }) => (selected ? "text-primary" : undefined) }`. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |

#### Eventos

Sem eventos próprios.

#### Slots

Sem slots: o conteúdo entra por children e pelas props.

#### Partes

- `className`
  - `data-selected`: Item escolhido (`selected`).
  - `data-disabled`: Item indisponível (`disabled`).
- `classNames.media`
- `classNames.title`
- `classNames.description`
- `classNames.meta`
- `classNames.actions`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [ListItemClassState](https://geminexus.github.io/Reactify/api/tipos/ListItemClassState.md), [ListItemPart](https://geminexus.github.io/Reactify/api/tipos/ListItemPart.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md).

## Anatomia

- `className`: Raiz
- `classNames.item`: Cada item (linha ou cartão)
- `classNames.media`: Placa da mídia
- `classNames.actions`: Menu de ações
- `classNames.details`: Linha de dados secundários

## Peças

### ListItem

O desenho de um item (ícone ou mídia, título, descrição, `meta` e ações), sem papel ARIA: a peça que o usa dá a lista e o comportamento. É o mesmo da linha da `List`, para montar uma lista própria.

```tsx title="list-item.tsx"
import { Button, ListItem } from "@geminexus/reactify";
import { DownloadIcon, FileTextIcon } from "lucide-react";

const invoices = [
  {
    id: "0042",
    customer: "Papelaria Ponto Final",
    note: "Vence em 10 de dezembro; boleto enviado ao cliente.",
    when: "há 2 dias",
  },
  {
    id: "0043",
    customer: "Restaurante Maré Alta",
    note: "Paga com cartão em 3 vezes; a primeira parcela já caiu.",
    when: "ontem",
  },
  {
    id: "0044",
    customer: "Empório Vila Rica",
    note: "Aguardando o pedido de compra do cliente para emitir a nota.",
    when: "hoje",
  },
];

function RecentInvoices() {
  return (
    // O ListItem é só o desenho: a lista (`ul`) e o papel ficam com quem o usa.
    <ul aria-label="Faturas recentes" className="m-0 flex w-full list-none flex-col p-0">
      {invoices.map((invoice) => (
        <li key={invoice.id}>
          <ListItem
            icon={<FileTextIcon aria-hidden />}
            title={`Fatura ${invoice.id} · ${invoice.customer}`}
            description={invoice.note}
            meta={invoice.when}
            actions={
              <Button size="icon" variant="text" aria-label={`Baixar a fatura ${invoice.id}`}>
                <DownloadIcon aria-hidden />
              </Button>
            }
          />
        </li>
      ))}
    </ul>
  );
}
```

[API do ListItem](https://geminexus.github.io/Reactify/api/ListItem.md)

## Guia

### Props

#### Linhas com ações e carimbo

`render` converte cada registro no conteúdo do item: título, descrição, `details`, o carimbo em `status` e as `actions` (com o motivo do desabilitado). Abaixo de 640px de lista (`sm`), o carimbo desce para baixo do texto.

```tsx title="tarefas-da-equipe.tsx"
import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
import {
  CheckIcon,
  CircleCheckIcon,
  CircleDotIcon,
  ClipboardListIcon,
  LoaderCircleIcon,
  OctagonXIcon,
  UserPlusIcon,
} from "lucide-react";
import { useState } from "react";

import { tasks as initialTasks, type TaskStatus } from "./tarefas";

const statuses = {
  todo: { label: "A fazer", color: "neutral", icon: <CircleDotIcon /> },
  doing: { label: "Em andamento", color: "progress", icon: <LoaderCircleIcon /> },
  blocked: { label: "Bloqueada", color: "danger", icon: <OctagonXIcon /> },
  done: { label: "Concluída", color: "success", icon: <CircleCheckIcon /> },
} satisfies Record<TaskStatus, ChipAppearance>;

function TeamTasks() {
  const [tasks, setTasks] = useState(initialTasks);
  const finish = (id: string) =>
    setTasks((current) =>
      current.map((task) => (task.id === id ? { ...task, status: "done" } : task)),
    );
  return (
    <List
      className="w-full"
      label="Tarefas da equipe"
      divider="line"
      items={tasks}
      empty={{ icon: <ClipboardListIcon aria-hidden />, title: "Nenhuma tarefa por aqui" }}
      render={(task) => ({
        id: task.id,
        title: task.title,
        description: task.notes,
        details: (
          <>
            <span>{task.assignee ?? "Sem responsável"}</span>
            <span>Prazo: {task.due}</span>
          </>
        ),
        status: (
          <Chip
            variant="stamp"
            density="compact"
            color={statuses[task.status].color}
            prependIcon={statuses[task.status].icon}
          >
            {statuses[task.status].label}
          </Chip>
        ),
        actions: [
          {
            id: "concluir",
            label: "Concluir",
            icon: <CheckIcon aria-hidden />,
            disabled: task.status === "done" ? "A tarefa já está concluída." : false,
            onSelect: () => finish(task.id),
          },
          {
            id: "atribuir",
            label: "Atribuir",
            icon: <UserPlusIcon aria-hidden />,
            onSelect: () => toast(`Escolha quem assume "${task.title}"`),
          },
        ],
      })}
    />
  );
}
```

```ts title="tarefas.ts"
export type TaskStatus = "todo" | "doing" | "blocked" | "done";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  assignee?: string;
  due: string;
  status: TaskStatus;
}

export const tasks: Task[] = [
  {
    id: "t1",
    title: "Conferir o inventário do Depósito Sul",
    notes: "Contar as prateleiras A a F e anotar as divergências na planilha do mês.",
    assignee: "Carla Mendonça",
    due: "hoje",
    status: "doing",
  },
  {
    id: "t2",
    title: "Renovar o contrato com a transportadora",
    notes: "Aguardando a proposta nova da Via Norte, com o frete por região.",
    assignee: "Bruno Takahashi",
    due: "amanhã",
    status: "blocked",
  },
  {
    id: "t3",
    title: "Atualizar as fotos da coleção de verão",
    due: "sex., 11 dez",
    status: "todo",
  },
  {
    id: "t4",
    title: "Enviar o fechamento de novembro ao financeiro",
    assignee: "Ana Lúcia Ferreira",
    due: "ontem",
    status: "done",
  },
];
```

#### Mídia e fio recuado

`layout="media"` põe um ícone, avatar ou miniatura antes do texto, e `divider="inset"` recua o fio até o texto. `accent` tinge a placa com a cor da situação, como reforço do carimbo.

```tsx title="entregas-do-dia.tsx"
import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
import { CircleCheckIcon, MapPinIcon, OctagonXIcon, RotateCcwIcon, TruckIcon } from "lucide-react";

type DeliveryStatus = "route" | "delivered" | "failed";

const deliveries = [
  {
    id: "d1",
    recipient: "Mercado Bom Preço",
    address: "Rua das Flores, 120 · Centro",
    window: "8h–10h",
    status: "delivered",
  },
  {
    id: "d2",
    recipient: "Padaria Pão Quente",
    address: "Av. Brasil, 2.045 · Jardim América",
    window: "10h–12h",
    status: "route",
  },
  {
    id: "d3",
    recipient: "Farmácia Vida Plena",
    address: "Rua Sete de Setembro, 88, sala 4 · Vila Nova",
    window: "13h–15h",
    status: "failed",
  },
] satisfies { status: DeliveryStatus; [key: string]: string }[];

const statuses = {
  route: { label: "Em rota", color: "progress", icon: <TruckIcon /> },
  delivered: { label: "Entregue", color: "success", icon: <CircleCheckIcon /> },
  failed: { label: "Ausente", color: "danger", icon: <OctagonXIcon /> },
} satisfies Record<DeliveryStatus, ChipAppearance>;

// A placa do ícone ganha a cor da situação: reforço do carimbo, não o sinal.
const accents = { route: "progress", delivered: "success", failed: "danger" } as const;

function DeliveriesOfTheDay() {
  return (
    <List
      className="w-full"
      label="Entregas de hoje"
      layout="media"
      divider="inset"
      items={deliveries}
      render={(delivery) => ({
        id: delivery.id,
        title: delivery.recipient,
        description: delivery.address,
        media: <MapPinIcon aria-hidden />,
        accent: accents[delivery.status],
        details: <span>Janela {delivery.window}</span>,
        status: (
          <Chip
            variant="stamp"
            density="compact"
            color={statuses[delivery.status].color}
            prependIcon={statuses[delivery.status].icon}
          >
            {statuses[delivery.status].label}
          </Chip>
        ),
        actions:
          delivery.status === "failed"
            ? [
                {
                  id: "reagendar",
                  label: "Reagendar",
                  icon: <RotateCcwIcon aria-hidden />,
                  onSelect: () => toast.success(`Entrega de ${delivery.recipient} reagendada`),
                },
              ]
            : undefined,
      })}
    />
  );
}
```

#### Grade com colunas por breakpoint

`layout="grid"` desenha cartões, e `columns` dá as colunas pela largura da própria lista, não da tela: aqui uma, duas a partir de 640px (`sm`) e três a partir de 1024px (`lg`). Clicar escolhe o produto (`onItemClick` e `selected`). Troque a largura do quadro.

```tsx title="produtos-em-grade.tsx"
import { List, useFormat } from "@geminexus/reactify";
import { useState } from "react";
import { CoffeeIcon, CupSodaIcon, LampDeskIcon, NotebookIcon, SproutIcon } from "lucide-react";

const products = [
  {
    sku: "CAF-006",
    name: "Cafeteira italiana 6 xícaras",
    price: 189.9,
    stock: 148,
    icon: CoffeeIcon,
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    price: 239,
    stock: 6,
    icon: LampDeskIcon,
  },
  { sku: "CAD-A5P", name: "Caderno pautado A5", price: 32.5, stock: 0, icon: NotebookIcon },
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", price: 89, stock: 12, icon: CupSodaIcon },
  { sku: "VAS-030", name: "Vaso de cerâmica 30 cm", price: 74.9, stock: 73, icon: SproutIcon },
];

function ProductGrid() {
  const { formatNumber, formatCount } = useFormat();
  const [chosen, setChosen] = useState("LUM-112");
  return (
    <List
      className="w-full"
      label="Produtos"
      layout="grid"
      columns={{ base: 1, sm: 2, lg: 3 }}
      items={products}
      onItemClick={(product) => setChosen(product.sku)}
      render={(product) => ({
        id: product.sku,
        title: product.name,
        description: product.sku,
        media: <product.icon aria-hidden />,
        details: (
          <>
            <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
            <span className="tabular-nums">
              {product.stock === 0 ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
            </span>
          </>
        ),
        selected: product.sku === chosen,
      })}
    />
  );
}
```

#### Carregando, vazio e erro

`loading` sem itens desenha o esqueleto; com itens, eles ficam e aparece a marca Atualizando. `empty` diz o que falta e a ação que resolve, e a `query` com erro oferece Tentar de novo.

```tsx title="estados.tsx"
import { ButtonToggle, List, Stack } from "@geminexus/reactify";
import { ClipboardListIcon, PlusIcon } from "lucide-react";
import { useState } from "react";

import type { Task } from "./tarefas";

const states = [
  { value: "loading", label: "Carregando" },
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
];

function ListStates() {
  const [selected, setSelected] = useState(["empty"]);
  const state = selected[0];
  const retry = () => setSelected(["loading"]);
  return (
    <Stack gap="md" className="w-full">
      <ButtonToggle
        label="Estado da lista"
        items={states}
        value={selected}
        onValueChange={setSelected}
        mandatory
      />
      <List
        label="Tarefas da equipe"
        divider="line"
        items={[] as Task[]}
        loading={state === "loading"}
        query={state === "error" ? { status: "error", refetch: retry } : undefined}
        empty={{
          icon: <ClipboardListIcon aria-hidden />,
          title: "Nenhuma tarefa por aqui",
          description: "As tarefas da equipe aparecem aqui quando alguém cria a primeira.",
          action: { label: "Criar tarefa", icon: <PlusIcon aria-hidden />, onSelect: retry },
        }}
        render={(task) => ({ id: task.id, title: task.title, description: task.notes })}
      />
    </Stack>
  );
}
```

```ts title="tarefas.ts"
export type TaskStatus = "todo" | "doing" | "blocked" | "done";

export interface Task {
  id: string;
  title: string;
  notes?: string;
  assignee?: string;
  due: string;
  status: TaskStatus;
}

export const tasks: Task[] = [
  {
    id: "t1",
    title: "Conferir o inventário do Depósito Sul",
    notes: "Contar as prateleiras A a F e anotar as divergências na planilha do mês.",
    assignee: "Carla Mendonça",
    due: "hoje",
    status: "doing",
  },
  {
    id: "t2",
    title: "Renovar o contrato com a transportadora",
    notes: "Aguardando a proposta nova da Via Norte, com o frete por região.",
    assignee: "Bruno Takahashi",
    due: "amanhã",
    status: "blocked",
  },
  {
    id: "t3",
    title: "Atualizar as fotos da coleção de verão",
    due: "sex., 11 dez",
    status: "todo",
  },
  {
    id: "t4",
    title: "Enviar o fechamento de novembro ao financeiro",
    assignee: "Ana Lúcia Ferreira",
    due: "ontem",
    status: "done",
  },
];
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Leva ao título de cada item com destino e ao menu de ações. |
| `Enter` | Abre o item (o link ou o `onItemClick`). |

- A lista tem o nome do `label`; cada item é um `li`.
- O item atual (`selected`) marca `aria-current="true"`.
- O item desabilitado não abre e o menu dele sai do Tab; diga o motivo na `description`.

## Quando usar e quando não usar

Use para registros que se leem um a um: tarefas, entregas, clientes, produtos.

- Para comparar por coluna, ordenar e marcar em lote, use a **DataTable**.
- Para escolher entre opções de um campo, use os campos de escolha.

## Veja também

- [DataTable](https://geminexus.github.io/Reactify/componentes/data-table.md)
- [TableFilters](https://geminexus.github.io/Reactify/componentes/table-filters.md)
