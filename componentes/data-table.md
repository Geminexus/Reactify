# DataTable

Tabela por configuração de colunas: ordena, filtra, busca e pagina sozinha ou pelo servidor, marca linhas para ações em lote e vira cartões no celular.

```tsx
import { DataTable } from "@geminexus/reactify";
```

## API

### Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `readonly R[]` | — | Itens: a lista inteira no modo `client`, só a página no modo `server`. |
| `columns` (obrigatória) | `readonly ColumnConfig<R>[]` | — | Colunas por configuração (`text`, `status`, `date`, `number`, `actions` ou `custom`), com `priority` para o cartão do celular: 1 é o título, 2 aparece com rótulo e 3 some. |
| `selection` | `DataTableSelection<R>` | — | Liga a seleção, única (`mode: "single"`) ou múltipla (o padrão, com `bulkActions`). Persiste entre páginas e ordens; trocar o filtro poda (ver `DataTableSelection`). |
| `rowClassName` | `(item: R) => string` | — | Classe por linha, a partir do item (destacar a fatura vencida, apagar o pedido cancelado). Vale no `<tr>` da tabela e no cartão, junto da parte `row`; no cartão, o fundo vai com `table-card:` para vencer o do cartão. @example rowClassName={(invoice) => (invoice.overdue ? "bg-state-danger/50" : undefined)} |
| `query` | `Partial<Omit<DataStateInput<unknown>, "data">>` | — | Estado da busca dos itens (`DataStateInput` sem `data`): o resultado do TanStack Query serve direto. Padrão: `status` `"success"`. O `status` `"error"` vence o `loading`. |
| `loading` | `boolean` | — | Carregando, sem montar uma `query`: sem itens, o esqueleto; com itens, a barra de "atualizando" sob o cabeçalho. |
| `empty` | `EmptyConfig` | — | Lista vazia sem filtro: o que falta e a ação que resolve. Padrão: o `emptyTitle` das mensagens. |
| `emptyFiltered` | `EmptyConfig` | — | Lista vazia por causa dos filtros; ganha sempre "Limpar filtros". |
| `errorMessage` | `string` | — | Texto do erro; sem ele, o `loadError` das mensagens do kit. |
| `filterFields` | `readonly DataTableFilterField<R>[]` | — | Campos de filtro, num cartão próprio acima da tabela (com a tabela dentro de um `Card`, uma faixa com fio embaixo, sem outro quadro); o `name` de cada campo é a chave em `state.filters`. |
| `search` | `DataTableSearch` | — | Campo de busca na faixa dos filtros (com a lupa, à vista também no modo painel). O texto vai a `state.search`, com a mesma pausa do filtro de texto; conta como filtro no resumo, ganha a pílula "Buscar: termo" e sai com "Limpar filtros". No `client`, a tabela busca nas colunas de texto (ver `DataTableSearch`); no `server`, a busca só vai ao estado. |
| `filterOptions` | `Pick<TableFiltersProps<FieldValues>, "collapse" \| "fieldColumns" \| "slots" \| "slotProps">` | — | Painel e grade dos filtros (`collapse`, `fieldColumns`, `slots` e `slotProps` do `TableFilters`: o `card` e o `dialog` do painel). As classes dos filtros seguem a chave `TableFilters` dos padrões. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro vertical das linhas na tabela larga. `compact` é o mais justo; `default`, o padrão, tem mais ar. No cartão do celular não muda nada. Aceita valor por breakpoint (`{ base: "compact", xl: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `cardBelow` | `KitBreakpoint \| false` | `"md"` | Abaixo de qual largura da própria tabela (contêiner, `--container-kit-<bp>`) as linhas viram cartões; `false` nunca vira (a tabela larga rola na horizontal). Padrão `"md"` (48rem). Classe só do cartão: `table-card:`. |
| `skeletonRows` | `number` | — | Linhas do esqueleto da primeira carga. Padrão: o tamanho da página, até 8. |
| `divider` | `DataTableDivider` | — | Fio entre as linhas na tabela larga: `"line"` (padrão) ou `"none"` (o hover marca a linha). No cartão, cada um tem a própria borda. |
| `pageSizeOptions` | `readonly number[]` | — | Opções do seletor de itens por página. O `state.pageSize` precisa ser uma delas: fora da lista, a tabela lança erro (o seletor ficaria sem valor). Quem liga o estado à URL troca um tamanho fora da lista pelo inicial antes de chegar aqui. No modo `server`, cada opção vira o tamanho de página pedido ao backend: todas precisam ser tamanhos que ele aceita. O padrão vai até 100; opção maior pede um backend que pagine além disso. |
| `pagination` | `boolean` | `true` | `false`: sem paginação nem rodapé; todas as linhas na tela (a lista que cresce por "Carregar mais" ou por rolagem). Com `onEndReached` (a rolagem infinita, as mesmas props da `List`), a paginação já sai. Padrão: `true`. |
| `scrollToTopOnPageChange` | `boolean` | `false` | Ao trocar de página, leva o topo da tabela de volta à vista, se ele ficou acima da área visível (a página longa que se lia até o fim). Padrão: `false` (a rolagem fica onde está). |
| `stickyHeader` | `boolean` | — | Cabeçalho fixo: a tabela rola por dentro até `--data-table-max-height` (padrão: 70% da área visível do `main` da casca, `70dvh` fora dela e num `Dialog`; troque pelo `className`, como `[--data-table-max-height:32rem]`) e o cabeçalho fica no topo, com o fundo do contêiner. No cartão do celular não muda nada. |
| `columnVisibility` | `boolean` | — | Menu "Colunas" para mostrar e esconder colunas de dados (as de ações e a seleção ficam sempre). A escolha fica na tabela (`defaultHiddenColumns` dá o começo) ou no app (`hiddenColumns` + `onHiddenColumnsChange`, para guardar a escolha), fora do `state` e da URL. Coluna escondida sai do cabeçalho (e da barra do cartão), mas a ordenação ativa por ela continua valendo: esconder uma coluna muda o que se vê, não a ordem das linhas. O filtro por ela também continua. Com `onItemClick` ou `itemHref`, a coluna do nome não se esconde: fica marcada e desabilitada, com o motivo. |
| `hiddenColumns` | `readonly string[]` | — | Ids das colunas escondidas, controlados pelo app: o menu "Colunas" só chama `onHiddenColumnsChange` com os próximos ids, e sem o app atualizar nada muda na tela. Vale também sem `columnVisibility` (a tabela esconde, sem menu). Com `itemHref` ou `onItemClick`, a coluna do nome não se esconde: avisa em dev e fica à vista. |
| `defaultHiddenColumns` | `readonly string[]` | — | Ids das colunas escondidas de início, sem controlar (ignorado com `hiddenColumns`). Sem `columnVisibility`, só esconde (não há menu). @example <DataTable items={invoices} columns={invoiceColumns} columnVisibility defaultHiddenColumns={["issuedAt"]} /> |
| `renderExpanded` | `(row: R) => ReactNode` | — | Conteúdo da linha expandida. Liga o botão de expandir em cada linha (`aria-expanded`); o conteúdo abre logo abaixo da linha, na largura da tabela, ou no pé do cartão no celular. |
| `itemHref` | `(item: R) => string` | — | Destino do item: o nome da linha (a coluna de prioridade 1 ou, sem ela, a primeira de texto, sem `cell`) vira link pelo `linkRenderer`, e o clique fora de controle e o Enter na linha seguem esse link. O link continua real: mostra o destino e abre em nova aba com Ctrl ou ⌘. O item sem destino (`undefined`) não abre. Com `href` na coluna do nome, o link dela vence. O link do nome fica fora do Tab (a linha é a parada), salvo quando o nome está cortado: aí ele volta a ser parada, para o tooltip com o texto inteiro abrir pelo teclado. Com `columnVisibility`, a coluna do nome não se esconde (marcada e desabilitada no menu, com o motivo). Junto com `onItemClick` é uso inválido: avisa em dev e o `itemHref` vence. Para o `selectOnRowClick`, conta como linha que abre. @example <DataTable items={orders} columns={orderColumns} itemHref={(order) => `/pedidos/${order.id}`} /> |
| `className` | `string` | — | Classes da raiz (margem, largura, `--data-table-max-height`). |
| `classNames` | `ClassNames<DataTablePart>` | — | Classes por parte (`dataTableParts`; ver a documentação da `DataTable`). A parte que não aparece não recebe classe. |
| `slots` | `DataTableSlots` | — | Textos do topo e do rodapé (`TableTextVars`): `summary` troca o resumo do topo ("40 itens · 2 filtros") e `pageInfo`, o intervalo do rodapé ("1–10 de 40"). Nó ou função (`SlotRender`); o slot `summary` é o texto, e a parte `summary` de `classNames`, a faixa que o contém com o menu "Colunas". A variante da paginação do rodapé vem só dos padrões (`KitDefaults.Pagination`), não de uma prop da tabela. |
| `rowProps` | `(item: R, state: DataTableRowState) => ItemDomProps` | — | Eventos e atributos de cada linha (o `<tr>` na tabela e o cartão abaixo do `cardBelow`): preload, `data-*`, `aria-*`. O kit vence nos atributos que põe (a base de `ItemDomProps`: `role`, `tabIndex`, `aria-disabled`, `aria-describedby`, `data-slot`, `data-variant`, `data-disabled`; e `aria-selected`, `data-selected`, `data-expanded`); `className` e `style` somam (com o `rowClassName`); os eventos encadeiam, o do kit primeiro. @example rowProps={(order) => ({ onPointerEnter: () => prefetchOrder(order.id) })} |
| `slotProps` | `SlotProps<DataTableSlotProps>` | — | Props das subpeças do kit que a tabela desenha (`DataTableSlotProps`): `pagination`, `actionMenu`, `bulkBar`, `statusChip`, `truncatedText`, `tableFilters`, `progress` e `queryState`. Somam ao padrão da tabela (a instância vence) e aceitam padrão pelo `KitDefaults.DataTable`. @example slotProps={{ pagination: { layout: "compact" }, statusChip: { variant: "tonal" } }} |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `scrollRoot` | `Element \| null` | — | O rolador da lista quando não é o `main` da casca nem a tela (painel com rolagem, corpo de um `Dialog`): com ele, a carga antecipa pelo rolador certo. Sem ele, num rolador próprio a lista carrega quando a borda aparece. @example const [panel, setPanel] = useState<HTMLDivElement \| null>(null); <div ref={setPanel} className="overflow-auto"><List scrollRoot={panel} … /></div> |
| `hasMore` | `boolean` | — | Há mais itens para carregar no fim (rolagem infinita). Use com `onEndReached`. |
| `loadingMore` | `boolean` | — | Carregando a próxima parte: esqueleto no fim e `aria-busy` na lista. |
| `loadMoreError` | `unknown` | — | Falha ao carregar a próxima parte: o aviso no fim, com o texto do `errorDetail` e o botão "Tentar de novo" (`messages.retry`), que chama `onEndReached`. `null` e `undefined` são "sem erro". |
| `endLabel` | `ReactNode \| false` | — | O que aparece no fim quando `hasMore` é `false` (só com `onEndReached` e algum item). Padrão: `messages.listEnd`. `false` não mostra nada. |
| `hasPrevious` | `boolean` | — | Há itens antes do primeiro (a lista começou no meio, depois de um salto do `ScrollIndex`). Use com `onStartReached`. |
| `loadingPrevious` | `boolean` | — | Carregando a parte de antes: esqueleto no começo e `aria-busy` na lista. |
| `loadAhead` | `number \| string` | `0.5` | Quanto antes da borda a carga começa. Número: fração da altura do rolador (`2` = duas telas antes). Texto: um comprimento do CSS (`"800px"`). Padrão: `0.5` (meia tela). |
| `loadMoreSkeleton` | `boolean` | `true` | O esqueleto na borda enquanto a parte carrega. `false`: a carga fica invisível (o anúncio ao leitor de tela e o `aria-busy` seguem), para quem carrega bem antes da borda com `loadAhead`. Padrão: `true`. |
| `getItemId` | `(item: R) => string` | — | Id estável do item: chave do React e valor da seleção. Padrão: `String(item.id)`. |
| `mode` | `"client" \| "server"` | — | `client`: a tabela ordena, filtra e pagina em memória (o padrão). |
| `state` | `TableState` | — | Página, tamanho da página, ordenação e filtros, controlados pelo app (o que ele liga à URL). Sem ele, a tabela guarda o estado. |
| `defaultState` | `Partial<TableState>` | — | Estado inicial sem controlar: o que falta vem de `{ page: 1, pageSize: pageSizeOptions[0], filters: {} }`. |
| `total` | `number` | — | Total de itens no servidor. |

Repassa também as props nativas do elemento.

### Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onHiddenColumnsChange` | `(ids: string[]) => void` | Recebe os ids escondidos a cada troca pelo menu "Colunas", na ordem das colunas. |
| `onItemClick` | `(item: R) => void` | Clique na linha (no celular, no cartão inteiro). Não dispara em botão, link, caixa de seleção ou outro controle dentro dela, nem quando há linha marcada (o clique marca; ver `DataTableSelection`). Pelo teclado, as linhas são uma parada de Tab só (as setas, Home e End andam entre elas) e a focada abre com Enter. Para levar a outra página, prefira `itemHref`. |
| `onEndReached` | `() => void \| PromiseLike<unknown>` | Chamada quando o fim da lista chega a `loadAhead` do rolador da área visível, com `hasMore` e sem carga em voo (de nenhuma das bordas) nem `loadMoreError`. É chamada no máximo uma vez por estado: de novo só quando algo muda (o fim sai e volta à vista, uma carga termina, o erro some, `items` cresce). O "Tentar de novo" do erro também a chama. Uma página por vez: devolvendo uma promessa (o `fetchNextPage` do TanStack Query, direto), o kit a guarda como carga em voo até ela terminar, mesmo sem `loadingMore`, e nenhuma borda pede outra no meio (sem rajada na rolagem rápida, sem cancelar a página em voo). @example <List label="Pedidos" items={pages.items} render={toItem} hasMore={pages.hasMore} onEndReached={pages.loadMore} loadingMore={pages.loading} loadMoreError={pages.error} /> |
| `onStartReached` | `() => void \| PromiseLike<unknown>` | Chamada quando o começo da lista chega a `loadAhead` acima da área visível, com `hasPrevious` e sem carga em voo. Mesmas regras do `onEndReached` (uma vez por estado; promessa = carga em voo). Com ela, o item do topo fica parado quando os anteriores entram acima (âncora de rolagem do kit, que também vale no Safari) e a animação padrão passa a ser só a entrada (`animate="enter"`). @example <List label="Clientes" items={items} render={toItem} hasPrevious={query.hasPreviousPage} onStartReached={() => query.fetchPreviousPage()} hasMore={query.hasNextPage} onEndReached={() => query.fetchNextPage()} /> |
| `onStateChange` | `(state: TableState) => void` | Recebe o estado novo a cada troca de página, tamanho, ordem ou filtro. |

### Slots

- `slots.summary`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableTextVars>`
- `slots.pageInfo`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableTextVars>`
- `slots.headerCell`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DataTableHeaderCellVars>`
- `slots.end`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ListEndSlotVars>`

### Partes

- `className`
  - `data-card-below` (`"sm" | "md" | "lg" | "xl" | "none"`): O corte do modo cartão (`cardBelow`; `none` com `false`), que a variante `table-card:` lê.
- `classNames.summary`
- `classNames.bulkBar`
- `classNames.table`
- `classNames.headerCell`
- `classNames.row`
  - `data-selected`: Linha marcada (seleção ou a linha atual).
  - `data-expanded`: Linha com o detalhe aberto (`expanded`).
- `classNames.cell`
- `classNames.card`
- `classNames.expanded`
- `classNames.totals`
- `classNames.bottom`
- `classNames.footer`
- `classNames.end`
- `classNames.bulkCount`
- `classNames.hint`
- `classNames.cardSort`
- `classNames.cardSelectAll`

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ColumnConfig](https://geminexus.github.io/Reactify/api/tipos/ColumnConfig.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [DataTableDivider](https://geminexus.github.io/Reactify/api/tipos/DataTableDivider.md), [DataTableFilterField](https://geminexus.github.io/Reactify/api/tipos/DataTableFilterField.md), [DataTableHeaderCellVars](https://geminexus.github.io/Reactify/api/tipos/DataTableHeaderCellVars.md), [DataTablePart](https://geminexus.github.io/Reactify/api/tipos/DataTablePart.md), [DataTableRowState](https://geminexus.github.io/Reactify/api/tipos/DataTableRowState.md), [DataTableSearch](https://geminexus.github.io/Reactify/api/tipos/DataTableSearch.md), [DataTableSelection](https://geminexus.github.io/Reactify/api/tipos/DataTableSelection.md), [DataTableSlotProps](https://geminexus.github.io/Reactify/api/tipos/DataTableSlotProps.md), [DataTableSlots](https://geminexus.github.io/Reactify/api/tipos/DataTableSlots.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [ItemDomProps](https://geminexus.github.io/Reactify/api/tipos/ItemDomProps.md), [KitBreakpoint](https://geminexus.github.io/Reactify/api/tipos/KitBreakpoint.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [ListEndSlotVars](https://geminexus.github.io/Reactify/api/tipos/ListEndSlotVars.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotProps](https://geminexus.github.io/Reactify/api/tipos/SlotProps.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TableState](https://geminexus.github.io/Reactify/api/tipos/TableState.md), [TableTextVars](https://geminexus.github.io/Reactify/api/tipos/TableTextVars.md).

## Anatomia

- `className`: Raiz
- `classNames.summary`: Faixa do resumo e do menu Colunas
- `classNames.bulkBar`: Faixa das ações em lote
- `classNames.table`: A tabela
- `classNames.headerCell`: Célula do cabeçalho
- `classNames.row`: Linha de dados
- `classNames.cell`: Célula
- `classNames.card`: Linha no modo cartão
- `classNames.expanded`: Painel da linha expandida
- `classNames.totals`: Linha de total
- `classNames.bottom`: Grupo preso à base (lote e rodapé)
- `classNames.footer`: Rodapé com a paginação
- `classNames.end`
- `classNames.bulkCount`: Contagem dos marcados
- `classNames.hint`: Ajuda da coluna (?)
- `classNames.cardSort`: Cabeçalho, que no cartão vira a barra de ordem
- `classNames.cardSelectAll`: Rótulo do marcar a página

## Guia

### Props

#### Colunas e cartão no celular

Cada coluna tem um `type` (`text`, `status`, `date`, `number`, `actions` ou `custom`), que dá o desenho e a regra de ordem e filtro. Abaixo do `cardBelow` (padrão `md`, 768px medidos na própria tabela; `false` nunca), cada linha vira cartão, e a classe só do cartão leva o prefixo `table-card:`: a coluna de `priority` 1 é o título, as de 2 aparecem com rótulo e as de 3 (o padrão) somem. O `footer` da coluna vira a linha de total, e no cartão, o cartão Totais.

```tsx title="faturas-no-celular.tsx"
import { DataTable, toast, type ColumnConfig } from "@geminexus/reactify";
import { CircleAlertIcon, CircleCheckIcon, ClockIcon, DownloadIcon, SendIcon } from "lucide-react";

import { invoices, type Invoice } from "./faturas";

const columns: ColumnConfig<Invoice>[] = [
  // O título do cartão.
  { id: "customer", header: "Cliente", priority: 1 },
  // Com rótulo, no corpo do cartão.
  { id: "dueDate", header: "Vencimento", type: "date", format: "date", priority: 2 },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      overdue: { label: "Vencida", color: "danger", icon: <CircleAlertIcon /> },
      open: { label: "Em aberto", color: "warning", icon: <ClockIcon /> },
      paid: { label: "Paga", color: "success", icon: <CircleCheckIcon /> },
    },
  },
  {
    id: "amount",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    footer: (rows) => rows.reduce((sum, invoice) => sum + invoice.amount, 0),
  },
  // Só na tabela larga.
  { id: "number", header: "Fatura" },
  {
    id: "actions",
    header: "Ações",
    type: "actions",
    actions: (invoice) => [
      {
        id: "cobrar",
        label: "Enviar cobrança",
        icon: <SendIcon aria-hidden />,
        disabled: invoice.status === "paid" ? "A fatura já está paga." : false,
        onSelect: () => toast.success(`Cobrança enviada a ${invoice.customer}`),
      },
      {
        id: "baixar",
        label: "Baixar PDF",
        icon: <DownloadIcon aria-hidden />,
        onSelect: () => toast(`Fatura ${invoice.number} baixada`),
      },
    ],
  },
];

function InvoicesOnMobile() {
  return <DataTable className="w-full" items={invoices} columns={columns} />;
}
```

```ts title="faturas.ts"
export type InvoiceStatus = "overdue" | "open" | "paid";

export interface Invoice {
  id: string;
  number: string;
  customer: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
}

// Faturas de dezembro de 2026; hoje é dia 6, e as vencidas antes disso
// ficam em atraso.
export const invoices: Invoice[] = [
  ["0410", "Mercado Bom Preço", "2026-12-02", 1284.9, "overdue"],
  ["0411", "Padaria Trigo Fino", "2026-12-04", 312, "paid"],
  ["0412", "Farmácia Vida Nova e Drogaria Popular do Centro", "2026-12-05", 2075.4, "overdue"],
  ["0413", "Café Serra Azul", "2026-12-08", 486.5, "open"],
  ["0414", "Empório Vila Rica", "2026-12-10", 1920, "open"],
  ["0415", "Papelaria Ponto Final", "2026-12-12", 158.75, "paid"],
  ["0416", "Restaurante Maré Alta", "2026-12-15", 3420, "open"],
  ["0417", "Hortifruti Boa Safra", "2026-12-18", 642.3, "open"],
].map(([number, customer, dueDate, amount, status]) => ({
  id: `inv_${number}`,
  number: `2026-${number}`,
  customer: customer as string,
  dueDate: dueDate as string,
  amount: amount as number,
  status: status as InvoiceStatus,
}));
```

#### Cabeçalho, células e linhas

O `header` aceita nó (ícone, selo) com `textValue`, que dá o nome acessível. `hint` põe um ? com a explicação num tooltip; `headerClassName` e `cellClassName` (função da linha) estilizam uma coluna. Para todas, `classNames.headerCell` e `classNames.cell`; para trocar o desenho de todo cabeçalho, `slots.headerCell`. `rowProps` leva eventos e atributos a cada linha, e `slotProps` alcança as subpeças (`pagination`, `statusChip`, `actionMenu`, `bulkBar`…).

```tsx title="cabecalho-e-celulas.tsx"
import { DataTable, toast, type ColumnConfig } from "@geminexus/reactify";
import { CalendarIcon, CircleAlertIcon, CircleCheckIcon, ClockIcon } from "lucide-react";

import { invoices, type Invoice } from "./faturas";

const columns: ColumnConfig<Invoice>[] = [
  { id: "customer", header: "Cliente", priority: 1 },
  {
    id: "dueDate",
    // Cabeçalho em nó: o `textValue` dá o nome do botão de ordenar e do seletor do cartão.
    header: (
      <>
        <CalendarIcon aria-hidden className="size-3.5" />
        Vencimento
      </>
    ),
    textValue: "Vencimento",
    hint: "Último dia para pagar sem juros.",
    type: "date",
    format: "date",
    priority: 2,
  },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      overdue: { label: "Vencida", color: "danger", icon: <CircleAlertIcon /> },
      open: { label: "Em aberto", color: "warning", icon: <ClockIcon /> },
      paid: { label: "Paga", color: "success", icon: <CircleCheckIcon /> },
    },
  },
  {
    id: "amount",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    // O "?" ao lado do cabeçalho, com a explicação num tooltip.
    hint: "Valor da fatura com impostos, sem juros de atraso.",
    // A coluna em negrito; a fatura vencida, no tom de erro.
    cellClassName: (invoice) =>
      invoice.status === "overdue" ? "font-semibold text-destructive" : "font-semibold",
  },
];

// Busca a fatura antes do clique (aqui, só guarda quais já foram pedidas).
const prefetched = new Set<string>();
function prefetchInvoice(id: string) {
  if (prefetched.has(id)) return;
  prefetched.add(id);
}

function HeaderAndCells() {
  return (
    <DataTable
      className="w-full"
      items={invoices}
      columns={columns}
      // Eventos e atributos por linha: o kit mantém a seleção, o foco e o clique.
      rowProps={(invoice) => ({
        "data-invoice": invoice.number,
        onPointerEnter: () => prefetchInvoice(invoice.id),
      })}
      onItemClick={(invoice) => toast(`Fatura ${invoice.number}`)}
      slotProps={{ statusChip: { variant: "tonal" } }}
    />
  );
}
```

```ts title="faturas.ts"
export type InvoiceStatus = "overdue" | "open" | "paid";

export interface Invoice {
  id: string;
  number: string;
  customer: string;
  dueDate: string;
  amount: number;
  status: InvoiceStatus;
}

// Faturas de dezembro de 2026; hoje é dia 6, e as vencidas antes disso
// ficam em atraso.
export const invoices: Invoice[] = [
  ["0410", "Mercado Bom Preço", "2026-12-02", 1284.9, "overdue"],
  ["0411", "Padaria Trigo Fino", "2026-12-04", 312, "paid"],
  ["0412", "Farmácia Vida Nova e Drogaria Popular do Centro", "2026-12-05", 2075.4, "overdue"],
  ["0413", "Café Serra Azul", "2026-12-08", 486.5, "open"],
  ["0414", "Empório Vila Rica", "2026-12-10", 1920, "open"],
  ["0415", "Papelaria Ponto Final", "2026-12-12", 158.75, "paid"],
  ["0416", "Restaurante Maré Alta", "2026-12-15", 3420, "open"],
  ["0417", "Hortifruti Boa Safra", "2026-12-18", 642.3, "open"],
].map(([number, customer, dueDate, amount, status]) => ({
  id: `inv_${number}`,
  number: `2026-${number}`,
  customer: customer as string,
  dueDate: dueDate as string,
  amount: amount as number,
  status: status as InvoiceStatus,
}));
```

#### Linha expandida

`renderExpanded` liga o botão de expandir em cada linha e abre o conteúdo logo abaixo dela, na largura da tabela (no cartão, no pé). Aqui, o saldo de cada produto por depósito, em densidade `compact`.

```tsx title="estoque.tsx"
import { DataTable, type ColumnConfig } from "@geminexus/reactify";
import { CircleCheckIcon, HourglassIcon, OctagonXIcon, TruckIcon } from "lucide-react";

import { stock, type StockItem } from "./estoque";

const columns: ColumnConfig<StockItem>[] = [
  {
    id: "sku",
    header: "SKU",
    priority: 2,
    cell: (item) => <span className="font-mono text-meta whitespace-nowrap">{item.sku}</span>,
  },
  { id: "product", header: "Produto", priority: 1 },
  { id: "onHand", header: "Em estoque", type: "number", priority: 2 },
  { id: "minimum", header: "Mínimo", type: "number" },
  {
    id: "status",
    header: "Situação",
    type: "status",
    priority: 2,
    statuses: {
      out: { label: "Esgotado", color: "danger", icon: <OctagonXIcon /> },
      low: { label: "Abaixo do mínimo", color: "warning", icon: <HourglassIcon /> },
      incoming: { label: "A caminho", color: "progress", icon: <TruckIcon /> },
      ok: { label: "Normal", color: "success", icon: <CircleCheckIcon /> },
    },
  },
];

function StockByWarehouse() {
  return (
    <DataTable
      className="w-full"
      items={stock}
      columns={columns}
      density="compact"
      renderExpanded={(item) => (
        <dl className="grid grid-cols-[auto_1fr] gap-x-6 gap-y-1 text-meta">
          {item.warehouses.map((warehouse) => (
            <div key={warehouse.name} className="contents">
              <dt className="text-muted-foreground">{warehouse.name}</dt>
              <dd className="tabular-nums">{warehouse.quantity} un.</dd>
            </div>
          ))}
        </dl>
      )}
    />
  );
}
```

```ts title="estoque.ts"
export type StockStatus = "ok" | "low" | "out" | "incoming";

export interface StockItem {
  id: string;
  sku: string;
  product: string;
  onHand: number;
  minimum: number;
  status: StockStatus;
  /** Saldo por depósito, para a linha expandida. */
  warehouses: { name: string; quantity: number }[];
}

const products = [
  ["CAF-006", "Cafeteira italiana 6 xícaras", 148, 40],
  ["LUM-112", "Luminária de mesa articulada", 6, 20],
  ["VAS-030", "Vaso de cerâmica 30 cm", 73, 30],
  ["CAD-A5P", "Caderno pautado A5", 0, 50],
  ["GAR-500", "Garrafa térmica 500 ml", 12, 25],
  ["REG-020", "Regador de metal 2 L", 240, 60],
  ["ORG-004", "Organizador de mesa com 4 nichos", 9, 15],
  ["PAN-005", "Jogo de panelas 5 peças", 31, 10],
  ["FIT-LED", "Fita de LED 5 m", 55, 20],
  ["CAN-350", "Caneca de cerâmica 350 ml", 214, 80],
  ["TES-POD", "Tesoura de poda", 0, 15],
  ["GRA-026", "Grampeador de mesa 26/6", 64, 20],
] as const;

// A situação sai dos números: zerado é esgotado, abaixo do mínimo é alerta;
// a garrafa tem reposição a caminho.
export const stock: StockItem[] = products.map(([sku, product, onHand, minimum], index) => {
  const north = Math.round(onHand * 0.6);
  return {
    id: `sku_${index + 1}`,
    sku,
    product,
    onHand,
    minimum,
    status: onHand === 0 ? "out" : sku === "GAR-500" ? "incoming" : onHand < minimum ? "low" : "ok",
    warehouses: [
      { name: "Depósito Norte", quantity: north },
      { name: "Depósito Sul", quantity: onHand - north },
    ],
  };
});
```

#### Link do item

`itemHref` faz do nome da linha um link pelo `linkRenderer` do `KitProvider`; o clique fora de controle e o Enter na linha seguem o mesmo destino, e Ctrl ou ⌘ abre em nova aba.

```tsx title="link-do-item.tsx"
import { DataTable, KitProvider, Stack, type LinkRenderer } from "@geminexus/reactify";
import { useCallback, useState } from "react";

import { orderColumns } from "./colunas";
import { orders } from "./pedidos";

function ItemLink() {
  // No app, o `linkRenderer` é o `<Link>` do router; aqui, um estado
  // guarda o destino para mostrar aonde o clique iria.
  const [opened, setOpened] = useState<string>();
  const linkRenderer = useCallback<LinkRenderer>(
    (href, children, props) => (
      <a
        href={href}
        {...props}
        onClick={(event) => {
          props.onClick?.(event);
          event.preventDefault();
          setOpened(href);
        }}
      >
        {children}
      </a>
    ),
    [],
  );
  return (
    <KitProvider linkRenderer={linkRenderer}>
      <Stack gap="sm" className="w-full">
        <DataTable
          items={orders.slice(0, 8)}
          columns={orderColumns}
          itemHref={(order) => `/pedidos/${order.id}`}
          defaultState={{ pageSize: 10 }}
        />
        <p role="status" className="m-0 text-meta text-muted-foreground">
          {opened ? `Abriria ${opened}` : "Clique numa linha ou no nome do cliente."}
        </p>
      </Stack>
    </KitProvider>
  );
}
```

```tsx title="colunas.tsx"
import type { ChipAppearance, ColumnConfig } from "@geminexus/reactify";
import {
  CircleCheckIcon,
  CircleMinusIcon,
  HourglassIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";

import { statusLabels, type Order, type OrderStatus } from "./pedidos";

// A ordem das chaves é a ordem da coluna ao ordenar por situação.
export const orderStatuses = {
  awaitingPayment: {
    label: statusLabels.awaitingPayment,
    color: "warning",
    icon: <HourglassIcon />,
  },
  picking: { label: statusLabels.picking, color: "progress", icon: <PackageIcon /> },
  shipped: { label: statusLabels.shipped, color: "info", icon: <TruckIcon /> },
  delivered: { label: statusLabels.delivered, color: "success", icon: <CircleCheckIcon /> },
  cancelled: {
    label: statusLabels.cancelled,
    color: "var(--muted-foreground)",
    icon: <CircleMinusIcon />,
  },
} satisfies Record<OrderStatus, ChipAppearance>;

// `priority: 1` é o título do cartão abaixo de 768px (o `cardBelow` padrão); 2 aparece com rótulo;
// 3 (o padrão) só na tabela larga. A cidade não tem coluna: entra só na busca.
export const orderColumns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  { id: "customer", header: "Cliente", priority: 1 },
  { id: "createdAt", header: "Feito em", type: "date", format: "date", priority: 2 },
  { id: "status", header: "Situação", type: "status", priority: 2, statuses: orderStatuses },
  { id: "total", header: "Valor", type: "number", format: "currency", priority: 2 },
];
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  customer: string;
  city: string;
  createdAt: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const customers = [
  ["Mercado Bom Preço", "Belo Horizonte"],
  ["Padaria Trigo Fino", "Curitiba"],
  ["Café Serra Azul", "Recife"],
  ["Empório Vila Rica", "Ouro Preto"],
  ["Hortifruti Boa Safra", "Campinas"],
  ["Papelaria Ponto Final", "Salvador"],
  ["Restaurante Maré Alta", "Florianópolis"],
  ["Ana Souza", "Porto Alegre"],
  ["Bruno Lima", "Fortaleza"],
] as const;

const statuses: OrderStatus[] = [
  "awaitingPayment",
  "picking",
  "picking",
  "shipped",
  "delivered",
  "delivered",
  "awaitingPayment",
  "cancelled",
];
const totals = [1249.9, 386, 2180.5, 714.2, 96.4, 3420, 158.75, 642.3, 1890, 77.9, 512.6];
const itemCounts = [12, 3, 18, 6, 1, 24, 2, 5, 15, 1, 4];

// 36 pedidos de 13 a 30 de novembro, dois por dia, do mais novo ao mais antigo.
export const orders: Order[] = Array.from({ length: 36 }, (_, index) => {
  const [customer, city] = customers[index % customers.length];
  const day = 30 - Math.floor(index / 2);
  const hour = 9 + ((index * 5) % 10);
  return {
    id: String(4856 - index),
    customer,
    city,
    createdAt: `2026-11-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${index % 2 ? "40" : "05"}:00`,
    items: itemCounts[index % itemCounts.length],
    total: totals[index % totals.length],
    status: statuses[index % statuses.length],
  };
});
```

#### Vazio, erro e carregando

`empty` diz o que falta e a ação que resolve; `query` com `status: "error"` mostra o erro com Tentar de novo (pelo `refetch`); `loading` sem itens desenha o esqueleto com o cabeçalho real.

```tsx title="vazio-e-erro.tsx"
import { ButtonToggle, DataTable, Stack } from "@geminexus/reactify";
import { PackagePlusIcon, ShoppingBagIcon } from "lucide-react";
import { useState } from "react";

import { orderColumns } from "./colunas";
import type { Order } from "./pedidos";

const states = [
  { value: "empty", label: "Vazio" },
  { value: "error", label: "Erro" },
  { value: "loading", label: "Carregando" },
];

function EmptyAndError() {
  const [selected, setSelected] = useState(["empty"]);
  const state = selected[0];
  return (
    <Stack gap="md" className="w-full">
      <ButtonToggle
        label="Estado da tabela"
        items={states}
        value={selected}
        onValueChange={setSelected}
        mandatory
      />
      <DataTable
        items={[] as Order[]}
        columns={orderColumns}
        loading={state === "loading"}
        empty={{
          icon: <ShoppingBagIcon aria-hidden />,
          title: "Nenhum pedido ainda",
          description: "Os pedidos da loja aparecem aqui assim que o primeiro cliente comprar.",
          action: {
            label: "Criar pedido manual",
            icon: <PackagePlusIcon aria-hidden />,
            onSelect: () => setSelected(["loading"]),
          },
        }}
        query={
          state === "error"
            ? { status: "error", refetch: () => setSelected(["loading"]) }
            : undefined
        }
        errorMessage="Não deu para carregar os pedidos. Confira a conexão e tente de novo."
      />
    </Stack>
  );
}
```

```tsx title="colunas.tsx"
import type { ChipAppearance, ColumnConfig } from "@geminexus/reactify";
import {
  CircleCheckIcon,
  CircleMinusIcon,
  HourglassIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";

import { statusLabels, type Order, type OrderStatus } from "./pedidos";

// A ordem das chaves é a ordem da coluna ao ordenar por situação.
export const orderStatuses = {
  awaitingPayment: {
    label: statusLabels.awaitingPayment,
    color: "warning",
    icon: <HourglassIcon />,
  },
  picking: { label: statusLabels.picking, color: "progress", icon: <PackageIcon /> },
  shipped: { label: statusLabels.shipped, color: "info", icon: <TruckIcon /> },
  delivered: { label: statusLabels.delivered, color: "success", icon: <CircleCheckIcon /> },
  cancelled: {
    label: statusLabels.cancelled,
    color: "var(--muted-foreground)",
    icon: <CircleMinusIcon />,
  },
} satisfies Record<OrderStatus, ChipAppearance>;

// `priority: 1` é o título do cartão abaixo de 768px (o `cardBelow` padrão); 2 aparece com rótulo;
// 3 (o padrão) só na tabela larga. A cidade não tem coluna: entra só na busca.
export const orderColumns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  { id: "customer", header: "Cliente", priority: 1 },
  { id: "createdAt", header: "Feito em", type: "date", format: "date", priority: 2 },
  { id: "status", header: "Situação", type: "status", priority: 2, statuses: orderStatuses },
  { id: "total", header: "Valor", type: "number", format: "currency", priority: 2 },
];
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  customer: string;
  city: string;
  createdAt: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const customers = [
  ["Mercado Bom Preço", "Belo Horizonte"],
  ["Padaria Trigo Fino", "Curitiba"],
  ["Café Serra Azul", "Recife"],
  ["Empório Vila Rica", "Ouro Preto"],
  ["Hortifruti Boa Safra", "Campinas"],
  ["Papelaria Ponto Final", "Salvador"],
  ["Restaurante Maré Alta", "Florianópolis"],
  ["Ana Souza", "Porto Alegre"],
  ["Bruno Lima", "Fortaleza"],
] as const;

const statuses: OrderStatus[] = [
  "awaitingPayment",
  "picking",
  "picking",
  "shipped",
  "delivered",
  "delivered",
  "awaitingPayment",
  "cancelled",
];
const totals = [1249.9, 386, 2180.5, 714.2, 96.4, 3420, 158.75, 642.3, 1890, 77.9, 512.6];
const itemCounts = [12, 3, 18, 6, 1, 24, 2, 5, 15, 1, 4];

// 36 pedidos de 13 a 30 de novembro, dois por dia, do mais novo ao mais antigo.
export const orders: Order[] = Array.from({ length: 36 }, (_, index) => {
  const [customer, city] = customers[index % customers.length];
  const day = 30 - Math.floor(index / 2);
  const hour = 9 + ((index * 5) % 10);
  return {
    id: String(4856 - index),
    customer,
    city,
    createdAt: `2026-11-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${index % 2 ? "40" : "05"}:00`,
    items: itemCounts[index % itemCounts.length],
    total: totals[index % totals.length],
    status: statuses[index % statuses.length],
  };
});
```

### Eventos

#### onStateChange no servidor

Com `mode="server"`, `items` é só a página e `total` dá o número de páginas. A tabela chama `onStateChange` com a página, o tamanho, a ordem e a busca novos, e o app pede ao backend. Só ordena a coluna com `sortable: true`.

```tsx title="paginacao-no-servidor.tsx"
import { DataTable, type ColumnConfig, type TableState } from "@geminexus/reactify";
import { useEffect, useState } from "react";

import { orderStatuses } from "./colunas";
import type { Order } from "./pedidos";
import { fetchOrders } from "./servidor";

// No servidor, só ordena a coluna com `sortable: true`: a que o backend ordena.
const columns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  { id: "customer", header: "Cliente", priority: 1 },
  {
    id: "createdAt",
    header: "Feito em",
    type: "date",
    format: "date",
    priority: 2,
    sortable: true,
  },
  { id: "status", header: "Situação", type: "status", priority: 2, statuses: orderStatuses },
  {
    id: "total",
    header: "Valor",
    type: "number",
    format: "currency",
    priority: 2,
    sortable: true,
  },
];

function ServerPagination() {
  const [state, setState] = useState<TableState>({ page: 1, pageSize: 10, filters: {} });
  const [page, setPage] = useState<{ items: Order[]; total: number }>();
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let current = true;
    setLoading(true);
    fetchOrders(state).then((result) => {
      if (!current) return;
      setPage(result);
      setLoading(false);
    });
    return () => {
      current = false;
    };
  }, [state]);

  return (
    <DataTable
      className="w-full"
      mode="server"
      items={page?.items ?? []}
      total={page?.total ?? 0}
      state={state}
      onStateChange={setState}
      loading={loading}
      columns={columns}
      search={{ placeholder: "Nome do cliente" }}
      pageSizeOptions={[10, 25]}
    />
  );
}
```

```ts title="servidor.ts"
import type { TableState } from "@geminexus/reactify";

import { orders, type Order } from "./pedidos";

/**
 * O backend de mentira: filtra pela busca, ordena e devolve só a página
 * pedida, com o total, depois de uma pausa de rede. No app, é o `fetch` da
 * API (ou o `queryFn` do TanStack Query).
 */
export function fetchOrders(state: TableState): Promise<{ items: Order[]; total: number }> {
  const search = (state.search ?? "").trim().toLowerCase();
  const found = orders.filter((order) => order.customer.toLowerCase().includes(search));
  const sorted = state.sort
    ? [...found].sort((a, b) => {
        const key = state.sort!.id as "total" | "createdAt";
        const order = a[key] < b[key] ? -1 : a[key] > b[key] ? 1 : 0;
        return state.sort!.desc ? -order : order;
      })
    : found;
  const start = (state.page - 1) * state.pageSize;
  return new Promise((resolve) =>
    setTimeout(
      () => resolve({ items: sorted.slice(start, start + state.pageSize), total: found.length }),
      700,
    ),
  );
}
```

```tsx title="colunas.tsx"
import type { ChipAppearance, ColumnConfig } from "@geminexus/reactify";
import {
  CircleCheckIcon,
  CircleMinusIcon,
  HourglassIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";

import { statusLabels, type Order, type OrderStatus } from "./pedidos";

// A ordem das chaves é a ordem da coluna ao ordenar por situação.
export const orderStatuses = {
  awaitingPayment: {
    label: statusLabels.awaitingPayment,
    color: "warning",
    icon: <HourglassIcon />,
  },
  picking: { label: statusLabels.picking, color: "progress", icon: <PackageIcon /> },
  shipped: { label: statusLabels.shipped, color: "info", icon: <TruckIcon /> },
  delivered: { label: statusLabels.delivered, color: "success", icon: <CircleCheckIcon /> },
  cancelled: {
    label: statusLabels.cancelled,
    color: "var(--muted-foreground)",
    icon: <CircleMinusIcon />,
  },
} satisfies Record<OrderStatus, ChipAppearance>;

// `priority: 1` é o título do cartão abaixo de 768px (o `cardBelow` padrão); 2 aparece com rótulo;
// 3 (o padrão) só na tabela larga. A cidade não tem coluna: entra só na busca.
export const orderColumns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  { id: "customer", header: "Cliente", priority: 1 },
  { id: "createdAt", header: "Feito em", type: "date", format: "date", priority: 2 },
  { id: "status", header: "Situação", type: "status", priority: 2, statuses: orderStatuses },
  { id: "total", header: "Valor", type: "number", format: "currency", priority: 2 },
];
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  customer: string;
  city: string;
  createdAt: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const customers = [
  ["Mercado Bom Preço", "Belo Horizonte"],
  ["Padaria Trigo Fino", "Curitiba"],
  ["Café Serra Azul", "Recife"],
  ["Empório Vila Rica", "Ouro Preto"],
  ["Hortifruti Boa Safra", "Campinas"],
  ["Papelaria Ponto Final", "Salvador"],
  ["Restaurante Maré Alta", "Florianópolis"],
  ["Ana Souza", "Porto Alegre"],
  ["Bruno Lima", "Fortaleza"],
] as const;

const statuses: OrderStatus[] = [
  "awaitingPayment",
  "picking",
  "picking",
  "shipped",
  "delivered",
  "delivered",
  "awaitingPayment",
  "cancelled",
];
const totals = [1249.9, 386, 2180.5, 714.2, 96.4, 3420, 158.75, 642.3, 1890, 77.9, 512.6];
const itemCounts = [12, 3, 18, 6, 1, 24, 2, 5, 15, 1, 4];

// 36 pedidos de 13 a 30 de novembro, dois por dia, do mais novo ao mais antigo.
export const orders: Order[] = Array.from({ length: 36 }, (_, index) => {
  const [customer, city] = customers[index % customers.length];
  const day = 30 - Math.floor(index / 2);
  const hour = 9 + ((index * 5) % 10);
  return {
    id: String(4856 - index),
    customer,
    city,
    createdAt: `2026-11-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${index % 2 ? "40" : "05"}:00`,
    items: itemCounts[index % itemCounts.length],
    total: totals[index % totals.length],
    status: statuses[index % statuses.length],
  };
});
```

### Exemplos

#### Pedidos com filtros e ações em lote

Busca, filtros e seleção juntos. Marque pedidos: a faixa de lote aparece presa embaixo, com as ações para os marcados que passam nos filtros, de todas as páginas. A ação sem pedido que sirva diz o motivo, e o cancelamento confirma antes.

```tsx title="pedidos-com-lote.tsx"
import { DataTable, toast, type DataTableFilterField } from "@geminexus/reactify";
import { BanIcon, PrinterIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

import { orderColumns } from "./colunas";
import { orders as initialOrders, statusLabels, type Order, type OrderStatus } from "./pedidos";

const filterFields: DataTableFilterField<Order>[] = [
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "number",
    name: "minTotal",
    label: "Valor a partir de",
    // Sem coluna com esse `id`: o `filter` diz como a linha passa.
    filter: (order, value) => order.total >= Number(value),
  },
];

const shippable = (order: Order) => order.status === "picking";
const cancellable = (order: Order) =>
  order.status === "awaitingPayment" || order.status === "picking";
const count = (n: number) => (n === 1 ? "1 pedido" : `${n} pedidos`);

function OrdersWithBulkActions() {
  const [orders, setOrders] = useState(initialOrders);
  const setStatus = (ids: readonly string[], status: OrderStatus, when: (o: Order) => boolean) =>
    setOrders((current) =>
      current.map((order) =>
        ids.includes(order.id) && when(order) ? { ...order, status } : order,
      ),
    );

  return (
    <DataTable
      className="w-full"
      items={orders}
      columns={orderColumns}
      search={{ placeholder: "Cliente, cidade ou número", keys: ["customer", "city", "id"] }}
      filterFields={filterFields}
      emptyFiltered={{
        title: "Nenhum pedido com esses filtros",
        description: "Troque a situação ou o valor, ou limpe a busca.",
      }}
      selection={{
        // Os ids marcados que passam nos filtros, de todas as páginas.
        bulkActions: (ids, { clear }) => {
          const selected = orders.filter((order) => ids.includes(order.id));
          const toShip = selected.filter(shippable).length;
          const toCancel = selected.filter(cancellable).length;
          return [
            {
              id: "enviar",
              label: "Marcar como enviados",
              icon: <TruckIcon aria-hidden />,
              disabled: toShip > 0 ? false : "Nenhum pedido marcado está em separação.",
              onSelect: () => {
                setStatus(ids, "shipped", shippable);
                toast.success(`${count(toShip)} a caminho do cliente`);
                clear();
              },
            },
            {
              id: "etiquetas",
              label: "Imprimir etiquetas",
              icon: <PrinterIcon aria-hidden />,
              onSelect: () => toast(`Etiquetas de ${count(ids.length)} na fila da impressora`),
            },
            {
              id: "cancelar",
              label: "Cancelar",
              icon: <BanIcon aria-hidden />,
              destructive: true,
              disabled: toCancel > 0 ? false : "Os pedidos marcados já saíram para entrega.",
              confirm: {
                title: `Cancelar ${count(toCancel)}?`,
                description: "Os itens voltam ao estoque e cada cliente recebe um e-mail.",
              },
              onSelect: () => {
                setStatus(ids, "cancelled", cancellable);
                clear();
              },
            },
          ];
        },
      }}
    />
  );
}
```

```tsx title="colunas.tsx"
import type { ChipAppearance, ColumnConfig } from "@geminexus/reactify";
import {
  CircleCheckIcon,
  CircleMinusIcon,
  HourglassIcon,
  PackageIcon,
  TruckIcon,
} from "lucide-react";

import { statusLabels, type Order, type OrderStatus } from "./pedidos";

// A ordem das chaves é a ordem da coluna ao ordenar por situação.
export const orderStatuses = {
  awaitingPayment: {
    label: statusLabels.awaitingPayment,
    color: "warning",
    icon: <HourglassIcon />,
  },
  picking: { label: statusLabels.picking, color: "progress", icon: <PackageIcon /> },
  shipped: { label: statusLabels.shipped, color: "info", icon: <TruckIcon /> },
  delivered: { label: statusLabels.delivered, color: "success", icon: <CircleCheckIcon /> },
  cancelled: {
    label: statusLabels.cancelled,
    color: "var(--muted-foreground)",
    icon: <CircleMinusIcon />,
  },
} satisfies Record<OrderStatus, ChipAppearance>;

// `priority: 1` é o título do cartão abaixo de 768px (o `cardBelow` padrão); 2 aparece com rótulo;
// 3 (o padrão) só na tabela larga. A cidade não tem coluna: entra só na busca.
export const orderColumns: ColumnConfig<Order>[] = [
  {
    id: "id",
    header: "Pedido",
    priority: 2,
    cell: (order) => <span className="font-mono">#{order.id}</span>,
  },
  { id: "customer", header: "Cliente", priority: 1 },
  { id: "createdAt", header: "Feito em", type: "date", format: "date", priority: 2 },
  { id: "status", header: "Situação", type: "status", priority: 2, statuses: orderStatuses },
  { id: "total", header: "Valor", type: "number", format: "currency", priority: 2 },
];
```

```ts title="pedidos.ts"
export type OrderStatus = "awaitingPayment" | "picking" | "shipped" | "delivered" | "cancelled";

export interface Order {
  id: string;
  customer: string;
  city: string;
  createdAt: string;
  items: number;
  total: number;
  status: OrderStatus;
}

export const statusLabels: Record<OrderStatus, string> = {
  awaitingPayment: "Aguardando pagamento",
  picking: "Em separação",
  shipped: "Enviado",
  delivered: "Entregue",
  cancelled: "Cancelado",
};

const customers = [
  ["Mercado Bom Preço", "Belo Horizonte"],
  ["Padaria Trigo Fino", "Curitiba"],
  ["Café Serra Azul", "Recife"],
  ["Empório Vila Rica", "Ouro Preto"],
  ["Hortifruti Boa Safra", "Campinas"],
  ["Papelaria Ponto Final", "Salvador"],
  ["Restaurante Maré Alta", "Florianópolis"],
  ["Ana Souza", "Porto Alegre"],
  ["Bruno Lima", "Fortaleza"],
] as const;

const statuses: OrderStatus[] = [
  "awaitingPayment",
  "picking",
  "picking",
  "shipped",
  "delivered",
  "delivered",
  "awaitingPayment",
  "cancelled",
];
const totals = [1249.9, 386, 2180.5, 714.2, 96.4, 3420, 158.75, 642.3, 1890, 77.9, 512.6];
const itemCounts = [12, 3, 18, 6, 1, 24, 2, 5, 15, 1, 4];

// 36 pedidos de 13 a 30 de novembro, dois por dia, do mais novo ao mais antigo.
export const orders: Order[] = Array.from({ length: 36 }, (_, index) => {
  const [customer, city] = customers[index % customers.length];
  const day = 30 - Math.floor(index / 2);
  const hour = 9 + ((index * 5) % 10);
  return {
    id: String(4856 - index),
    customer,
    city,
    createdAt: `2026-11-${String(day).padStart(2, "0")}T${String(hour).padStart(2, "0")}:${index % 2 ? "40" : "05"}:00`,
    items: itemCounts[index % itemCounts.length],
    total: totals[index % totals.length],
    status: statuses[index % statuses.length],
  };
});
```

## Acessibilidade

| Teclas | O que faz |
| --- | --- |
| `Tab` | Leva às linhas da página: elas são uma parada só. Com linhas expansíveis, o botão de expandir de cada linha também é uma parada. |
| `↑` `↓` `Home` `End` | Andam entre as linhas. |
| `Espaço` | Marca ou desmarca a linha focada, com seleção. |
| `Enter` | Abre a linha focada (`itemHref` ou `onItemClick`). |
| `→` | Leva ao menu de ações da linha, que fica fora do Tab. |
| `←` `Esc` | Volta do menu de ações à linha (o Esc com o menu aberto só o fecha). |

- Cada linha tem `aria-selected`; a caixa e o radio da seleção ficam fora do Tab, e a linha é a parada.
- O botão de expandir marca `aria-expanded`.
- O texto cortado numa célula abre inteiro num tooltip, no mouse e no foco.
- A faixa de lote é a região Ações em lote, com a contagem dos marcados.

## Quando usar e quando não usar

Use para registros que se comparam por coluna: pedidos, faturas, estoque.

- Para poucos itens com mídia e texto, sem colunas, use a **List**.
- Para um número só, de resumo, use a **Metric**.
- Para os filtros de outra lista, sem a tabela, use o **TableFilters**.

## Veja também

- [TableFilters](https://geminexus.github.io/Reactify/componentes/table-filters.md)
- [List](https://geminexus.github.io/Reactify/componentes/list.md)
- [Metric](https://geminexus.github.io/Reactify/componentes/metric.md)
