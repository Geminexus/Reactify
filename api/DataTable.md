# DataTable

Tabela de dados sobre `@tanstack/react-table`, por configuração de colunas.

Sem `state`, a tabela guarda página, ordem e filtros (`defaultState` dá o
início); com `state` + `onStateChange`, o app controla (para ligar à URL).
`loading` e `query` (o resultado do TanStack Query serve) dão a carga e o erro.

Cobre a primeira carga (a mesma tabela, com o cabeçalho real e a ordenação
sobre linhas de esqueleto; com `width` em toda coluna, sem salto quando as
linhas chegam), o "atualizando" (barra sob o cabeçalho, com as linhas à
vista e sem pular), o vazio, o vazio por filtro, o erro e a página fora do
intervalo.
Abaixo de `@2xl` do contêiner (672px), cada linha vira cartão (ver
`row-card.tsx`), e o esqueleto também.

`density` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
`DataTable`, ou a `global`). Sem prop nem padrão, segue a densidade da subárvore
(`data-density` do ancestral, ou o `data-kit-density` do `<html>`; `default` sem
nenhum). Na mesma chave, `className` e
`classNames` somam às da instância.

Partes (`dataTableParts`), com a raiz no `className`:
- `summary`: a faixa do topo, com o resumo (o slot `summary`) à esquerda e o
  menu "Colunas" à direita;
- `bulkBar`: a faixa das ações em lote (com linhas marcadas), presa
  embaixo, 12px acima do rodapé fixo;
- `table`: o `<table>`;
- `headerCell`: cada célula do cabeçalho, inclusive a da seleção e a do
  expandir;
- `row`: cada linha de dados (o `<tr>`), na tabela e no cartão. A linha
  marcada se customiza com `data-selected:` (que vence a do kit na
  tabela larga); no cartão, o kit pinta a marcada com
  `@max-2xl:data-selected:`, e a instância usa a mesma variante
  (`data-selected:bg-accent

```tsx
import { DataTable } from "@geminexus/reactify";
```

## Props

| Nome | Tipo | Padrão | Descrição |
| --- | --- | --- | --- |
| `items` (obrigatória) | `readonly R[]` | — | Itens: a lista inteira no modo `client`, só a página no modo `server`. |
| `columns` (obrigatória) | `readonly ColumnConfig<R>[]` | — | Colunas por configuração (`text`, `status`, `date`, `number`, `actions` ou `custom`), com `priority` para o cartão do celular: 1 é o título, 2 aparece com rótulo e 3 some. |
| `selection` | `DataTableSelection<R>` | — | Liga a seleção, única (`mode: "single"`) ou múltipla (o padrão, com `bulkActions`). Persiste entre páginas e ordens; trocar o filtro poda (ver `DataTableSelection`). |
| `rowClassName` | `(item: R) => string` | — | Classe por linha, a partir do item (destacar a fatura vencida, apagar o pedido cancelado). Vale no `<tr>` da tabela e no cartão, junto da parte `row`; no cartão, o fundo vai com `@max-2xl:` para vencer o do cartão. @example rowClassName={(invoice) => (invoice.overdue ? "bg-state-danger/50" : undefined)} |
| `query` | `Partial<Omit<DataStateInput<unknown>, "data">>` | — | Estado da busca dos itens (`DataStateInput` sem `data`): o resultado do TanStack Query serve direto. Padrão: `status` `"success"`. O `status` `"error"` vence o `loading`. |
| `loading` | `boolean` | — | Carregando, sem montar uma `query`: sem itens, o esqueleto; com itens, a barra de "atualizando" sob o cabeçalho. |
| `empty` | `EmptyConfig` | — | Lista vazia sem filtro: o que falta e a ação que resolve. Padrão: o `emptyTitle` das mensagens. |
| `emptyFiltered` | `EmptyConfig` | — | Lista vazia por causa dos filtros; ganha sempre "Limpar filtros". |
| `errorMessage` | `string` | — | Texto do erro; sem ele, o `loadError` das mensagens do kit. |
| `filterFields` | `readonly DataTableFilterField<R>[]` | — | Campos de filtro, num cartão próprio acima da tabela (com a tabela dentro de um `Card`, uma faixa com fio embaixo, sem outro quadro); o `name` de cada campo é a chave em `state.filters`. |
| `search` | `DataTableSearch` | — | Campo de busca na faixa dos filtros (com a lupa, à vista também no modo painel). O texto vai a `state.search`, com a mesma pausa do filtro de texto; conta como filtro no resumo, ganha a pílula "Buscar: termo" e sai com "Limpar filtros". No `client`, a tabela busca nas colunas de texto (ver `DataTableSearch`); no `server`, a busca só vai ao estado. |
| `filterOptions` | `Pick<TableFiltersProps<FieldValues>, "collapse" \| "fieldColumns" \| "slots">` | — | Painel e grade dos filtros (`collapse`, `fieldColumns`, `slots` do `TableFilters`). As classes dos filtros seguem a chave `TableFilters` dos padrões. |
| `density` (aceita breakpoint) | `Responsive<KitDensity>` | — | Respiro vertical das linhas na tabela larga. `compact` é o mais justo; `default`, o padrão, tem mais ar. No cartão do celular não muda nada. Aceita valor por breakpoint (`{ base: "compact", xl: "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular volta ao padrão. |
| `pageSizeOptions` | `readonly number[]` | — | Opções do seletor de itens por página. O `state.pageSize` precisa ser uma delas: fora da lista, a tabela lança erro (o seletor ficaria sem valor). Quem liga o estado à URL troca um tamanho fora da lista pelo inicial antes de chegar aqui. No modo `server`, cada opção vira o tamanho de página pedido ao backend: todas precisam ser tamanhos que ele aceita. O padrão vai até 100; opção maior pede um backend que pagine além disso. |
| `stickyHeader` | `boolean` | — | Cabeçalho fixo: a tabela rola por dentro até `--data-table-max-height` (padrão `70dvh`; troque pelo `className`, como `[--data-table-max-height:32rem]`) e o cabeçalho fica no topo, com o fundo do contêiner. No cartão do celular não muda nada. |
| `columnVisibility` | `boolean` | — | Menu "Colunas" para mostrar e esconder colunas de dados (as de ações e a seleção ficam sempre). A escolha fica na tabela (`defaultHiddenColumns` dá o começo) ou no app (`hiddenColumns` + `onHiddenColumnsChange`, para guardar a escolha), fora do `state` e da URL. Coluna escondida sai do seletor de ordenação do cartão, mas a ordenação ativa por ela continua valendo (e segue no seletor enquanto for a ativa): esconder uma coluna muda o que se vê, não a ordem das linhas. O filtro por ela também continua. Com `onItemClick` ou `itemHref`, a coluna do nome não se esconde: fica marcada e desabilitada, com o motivo. |
| `hiddenColumns` | `readonly string[]` | — | Ids das colunas escondidas, controlados pelo app: o menu "Colunas" só chama `onHiddenColumnsChange` com os próximos ids, e sem o app atualizar nada muda na tela. Vale também sem `columnVisibility` (a tabela esconde, sem menu). Com `itemHref` ou `onItemClick`, a coluna do nome não se esconde: avisa em dev e fica à vista. |
| `defaultHiddenColumns` | `readonly string[]` | — | Ids das colunas escondidas de início, sem controlar (ignorado com `hiddenColumns`). Sem `columnVisibility`, só esconde (não há menu). @example <DataTable items={invoices} columns={invoiceColumns} columnVisibility defaultHiddenColumns={["issuedAt"]} /> |
| `renderExpanded` | `(row: R) => ReactNode` | — | Conteúdo da linha expandida. Liga o botão de expandir em cada linha (`aria-expanded`); o conteúdo abre logo abaixo da linha, na largura da tabela, ou no pé do cartão no celular. |
| `itemHref` | `(item: R) => string` | — | Destino do item: o nome da linha (a coluna de prioridade 1 ou, sem ela, a primeira de texto, sem `cell`) vira link pelo `linkRenderer`, e o clique fora de controle e o Enter na linha seguem esse link. O link continua real: mostra o destino e abre em nova aba com Ctrl ou ⌘. O item sem destino (`undefined`) não abre. Com `href` na coluna do nome, o link dela vence. O link do nome fica fora do Tab (a linha é a parada), salvo quando o nome está cortado: aí ele volta a ser parada, para o tooltip com o texto inteiro abrir pelo teclado. Com `columnVisibility`, a coluna do nome não se esconde (marcada e desabilitada no menu, com o motivo). Junto com `onItemClick` é uso inválido: avisa em dev e o `itemHref` vence. Para o `selectOnRowClick`, conta como linha que abre. @example <DataTable items={orders} columns={orderColumns} itemHref={(order) => `/pedidos/${order.id}`} /> |
| `className` | `string` | — | Classes da raiz (margem, largura, `--data-table-max-height`). |
| `classNames` | `ClassNames<DataTablePart>` | — | Classes por parte (`dataTableParts`; ver a documentação da `DataTable`). A parte que não aparece não recebe classe. |
| `slots` | `Slots<{ summary: TableTextVars; pageInfo: TableTextVars; }>` | — | Textos do topo e do rodapé (`TableTextVars`): `summary` troca o resumo do topo ("40 itens · 2 filtros") e `pageInfo`, o intervalo do rodapé ("1–10 de 40"). Nó ou função (`SlotRender`); o slot `summary` é o texto, e a parte `summary` de `classNames`, a faixa que o contém com o menu "Colunas". A variante da paginação do rodapé vem só dos padrões (`KitDefaults.Pagination`), não de uma prop da tabela. |
| `hide` (aceita breakpoint) | `HideValue` | — | Quando esconder a peça, só por CSS (segura na pré-renderização): `true` sempre; um breakpoint (`"md"`, o mesmo que `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular do `KitProvider`; ou um objeto por breakpoint (`{ base: true, lg: false }`). Fora da faixa escondida, a peça fica com o display dela. Num cartão ou diálogo com `breakpointsOf="container"`, painel ou drawer, os breakpoints são os do contêiner (ver `breakpointsOf`); o `"mobile"` segue sempre a tela. Valor inválido gera `console.error` em dev e não esconde. É só visual: o campo escondido segue validando no formulário; para tirá-lo, não o renderize. |
| `getItemId` | `(item: R) => string` | — | Id estável do item: chave do React e valor da seleção. Padrão: `String(item.id)`. |
| `mode` | `"client" \| "server"` | — | `client`: a tabela ordena, filtra e pagina em memória (o padrão). |
| `state` | `TableState` | — | Página, tamanho da página, ordenação e filtros, controlados pelo app (o que ele liga à URL). Sem ele, a tabela guarda o estado. |
| `defaultState` | `Partial<TableState>` | — | Estado inicial sem controlar: o que falta vem de `{ page: 1, pageSize: pageSizeOptions[0], filters: {} }`. |
| `total` | `number` | — | Total de itens no servidor. |

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onHiddenColumnsChange` | `(ids: string[]) => void` | Recebe os ids escondidos a cada troca pelo menu "Colunas", na ordem das colunas. |
| `onItemClick` | `(item: R) => void` | Clique na linha (no celular, no cartão inteiro). Não dispara em botão, link, caixa de seleção ou outro controle dentro dela, nem quando há linha marcada (o clique marca; ver `DataTableSelection`). Pelo teclado, as linhas são uma parada de Tab só (as setas, Home e End andam entre elas) e a focada abre com Enter. Para levar a outra página, prefira `itemHref`. |
| `onStateChange` | `(state: TableState) => void` | Recebe o estado novo a cada troca de página, tamanho, ordem ou filtro. |

## Slots

- `slots.summary`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableTextVars>`
- `slots.pageInfo`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableTextVars>`

## Partes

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

Tipos do kit citados: [ClassNames](https://geminexus.github.io/Reactify/api/tipos/ClassNames.md), [ColumnConfig](https://geminexus.github.io/Reactify/api/tipos/ColumnConfig.md), [DataStateInput](https://geminexus.github.io/Reactify/api/tipos/DataStateInput.md), [DataTableFilterField](https://geminexus.github.io/Reactify/api/tipos/DataTableFilterField.md), [DataTablePart](https://geminexus.github.io/Reactify/api/tipos/DataTablePart.md), [DataTableSearch](https://geminexus.github.io/Reactify/api/tipos/DataTableSearch.md), [DataTableSelection](https://geminexus.github.io/Reactify/api/tipos/DataTableSelection.md), [EmptyConfig](https://geminexus.github.io/Reactify/api/tipos/EmptyConfig.md), [HideValue](https://geminexus.github.io/Reactify/api/tipos/HideValue.md), [KitDensity](https://geminexus.github.io/Reactify/api/tipos/KitDensity.md), [Responsive](https://geminexus.github.io/Reactify/api/tipos/Responsive.md), [SlotRender](https://geminexus.github.io/Reactify/api/tipos/SlotRender.md), [Slots](https://geminexus.github.io/Reactify/api/tipos/Slots.md), [TableFiltersProps](https://geminexus.github.io/Reactify/api/tipos/TableFiltersProps.md), [TableState](https://geminexus.github.io/Reactify/api/tipos/TableState.md), [TableTextVars](https://geminexus.github.io/Reactify/api/tipos/TableTextVars.md).

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/DataTable.json](https://geminexus.github.io/Reactify/api/DataTable.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
