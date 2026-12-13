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
Abaixo do `cardBelow` (largura da própria tabela; padrão `md`, 768px), cada linha vira cartão (ver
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
  `table-card:data-selected:`, e a instância usa a mesma variante
  (`data-selected:bg-accent table-card:data-selected:bg-accent`);
- `cell`: cada célula das linhas de dados;
- `card`: o mesmo `<tr>` de `row`, no modo cartão (abaixo do
  `cardBelow`). As classes do kit ali têm o prefixo `table-card:`; a classe
  que deve valer só no cartão leva o mesmo prefixo, e o merge só resolve o
  conflito dentro da mesma variante (`table-card:bg-muted` vence o
  `table-card:bg-card` do kit; `bg-muted` sem prefixo, não). Vale também
  para a linha marcada: `table-card:data-selected:`;
- `expanded`: o painel da linha expandida;
- `totals`: a linha de total (o `<tr>` do `<tfoot>`, com o `footer` das
  colunas) e, abaixo do `cardBelow`, o cartão "Totais" que ela vira (as classes
  do kit no cartão têm o prefixo `table-card:`, como em `card`);
- `bottom`: o grupo preso à base da tela com a faixa de lote e o rodapé
  (`sticky`, o vão de 12px entre os dois e o `z-10`). Para não prender o
  rodapé, `bottom: "static"`; no cartão (abaixo do `cardBelow`) o grupo é
  `contents` e quem prende é a própria faixa;
- `footer`: o rodapé, numa linha: itens por página, o intervalo (slot
  `pageInfo`) e a paginação à direita (abaixo do `cardBelow` pode quebrar).
- `bulkCount`: a contagem dos marcados, na faixa de lote;
- `hint`: o "?" da ajuda da coluna (`hint`), no cabeçalho e no cartão;
- `cardSort`: o `<thead>`, que no cartão (abaixo do `cardBelow`) vira a barra
  acima da lista, com o "marcar a página" e os botões de ordenar; a classe
  só do cartão leva o prefixo `table-card:`, como em `card`;
- `cardSelectAll`: o `<label>` do "Selecionar todas desta página" (a caixa
  do cabeçalho; o texto aparece só no cartão).

O rótulo da coluna no cartão (prioridade 2) não tem nó: é o `::before` da
célula, com o texto do `header` (o `textValue`, em nó). Estilo dele por
`table-card:before:` no `classNames.cell` (todas) ou no `cellClassName` da
coluna (uma).

Por coluna, `headerClassName` e `cellClassName` somam a `headerCell` e
`cell`; o slot `headerCell` troca o desenho de todo cabeçalho (o botão de
ordenar segue do kit). Subpeças por `slotProps` (`DataTableSlotProps`) e
eventos por linha por `rowProps`; as props nativas vão à raiz.

As linhas de esqueleto da primeira carga não recebem `row` nem `cell`. Os
filtros seguem a chave `TableFilters` dos padrões, não uma parte daqui.

```tsx
import { DataTable } from "@geminexus/reactify";
```

## Props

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

## Eventos

| Nome | Tipo | Descrição |
| --- | --- | --- |
| `onHiddenColumnsChange` | `(ids: string[]) => void` | Recebe os ids escondidos a cada troca pelo menu "Colunas", na ordem das colunas. |
| `onItemClick` | `(item: R) => void` | Clique na linha (no celular, no cartão inteiro). Não dispara em botão, link, caixa de seleção ou outro controle dentro dela, nem quando há linha marcada (o clique marca; ver `DataTableSelection`). Pelo teclado, as linhas são uma parada de Tab só (as setas, Home e End andam entre elas) e a focada abre com Enter. Para levar a outra página, prefira `itemHref`. |
| `onEndReached` | `() => void \| PromiseLike<unknown>` | Chamada quando o fim da lista chega a `loadAhead` do rolador da área visível, com `hasMore` e sem carga em voo (de nenhuma das bordas) nem `loadMoreError`. É chamada no máximo uma vez por estado: de novo só quando algo muda (o fim sai e volta à vista, uma carga termina, o erro some, `items` cresce). O "Tentar de novo" do erro também a chama. Uma página por vez: devolvendo uma promessa (o `fetchNextPage` do TanStack Query, direto), o kit a guarda como carga em voo até ela terminar, mesmo sem `loadingMore`, e nenhuma borda pede outra no meio (sem rajada na rolagem rápida, sem cancelar a página em voo). @example <List label="Pedidos" items={pages.items} render={toItem} hasMore={pages.hasMore} onEndReached={pages.loadMore} loadingMore={pages.loading} loadMoreError={pages.error} /> |
| `onStartReached` | `() => void \| PromiseLike<unknown>` | Chamada quando o começo da lista chega a `loadAhead` acima da área visível, com `hasPrevious` e sem carga em voo. Mesmas regras do `onEndReached` (uma vez por estado; promessa = carga em voo). Com ela, o item do topo fica parado quando os anteriores entram acima (âncora de rolagem do kit, que também vale no Safari) e a animação padrão passa a ser só a entrada (`animate="enter"`). @example <List label="Clientes" items={items} render={toItem} hasPrevious={query.hasPreviousPage} onStartReached={() => query.fetchPreviousPage()} hasMore={query.hasNextPage} onEndReached={() => query.fetchNextPage()} /> |
| `onStateChange` | `(state: TableState) => void` | Recebe o estado novo a cada troca de página, tamanho, ordem ou filtro. |

## Slots

- `slots.summary`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableTextVars>`
- `slots.pageInfo`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<TableTextVars>`
- `slots.headerCell`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<DataTableHeaderCellVars>`
- `slots.end`: `string \| number \| bigint \| boolean \| ReactElement<unknown, string \| JSXElementConstructor<any>> \| Iterable<ReactNode> \| ReactPortal \| Promise<AwaitedReactNode> \| SlotRender<ListEndSlotVars>`

## Partes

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

A mesma API em JSON: [https://geminexus.github.io/Reactify/api/DataTable.json](https://geminexus.github.io/Reactify/api/DataTable.json).

Cada tipo do kit citado tem a definição em JSON em `https://geminexus.github.io/Reactify/api/types/<chave>.json`, com a chave tirada de `types` (no JSON da peça e no do tipo); não use o nome escrito no tipo, que pode ter homônimo. A prop que cita um tipo do kit traz também `resolvedType`, com os valores.
