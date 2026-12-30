import { useId, useState, type KeyboardEvent, type MouseEvent, type ReactNode } from "react";
import type { RowData } from "@tanstack/react-table";

import { cellValue, type ColumnConfig } from "./columns";
import { visibleActions } from "../../actions/action-menu/action-config";
import { followItemLink } from "./row-expansion";
import { useRowFocus } from "./use-row-focus";
import type { DataTableModel, SelectFiltered } from "./use-data-table-model";
import type { RowSelection } from "./use-row-selection";
import {
  RowCard,
  TotalsRow,
  cardBodyClass,
  cardTableClass,
  hasTotals,
  useCardLayout,
} from "./row-card";
import type { CardBelow } from "./card-below";
import type { CellDensity } from "./cell-density";
import { StickyBottom } from "./table-parts";
import {
  RowClickHints,
  SummaryStrip,
  TableColumns,
  TableHead,
  type PageSelection,
} from "./table-view-parts";
import { LoadingRows } from "./loading-rows";
import { LazyProgress } from "./lazy-table-parts";
import { useAnnounceWhenSlow } from "../../../lib/announcer";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { useKit } from "../../../lib/kit-provider";
import { tableHeaderBottomClass } from "../../../lib/table-header";
import { cn } from "../../../lib/utils";
import {
  mergeSlotProps,
  type ClassNames,
  type ItemDomProps,
  type Slot,
  type SlotProps,
} from "../../../lib/customization";
import type {
  DataTableHeaderCellVars,
  DataTablePart,
  DataTableRowState,
  DataTableSlotProps,
} from "./data-table";

// A tabela com dado na tela: total e menu de colunas no topo, a barra da
// recarga, as linhas (ou cartões) e o rodapé. Uso interno da `DataTable`.

/**
 * Barra da recarga: 4px sobre o fio de baixo do cabeçalho, centrada nele (o
 * topo vem de `tableHeaderBottomClass`, a altura do cabeçalho). Fica fora da
 * rolagem: com o cabeçalho fixo, os dois ficam parados juntos no topo da
 * área que rola. No cartão (abaixo do `cardBelow`) o cabeçalho é a barra acima da
 * lista: ela fica no vão entre o total e essa barra.
 */
const refreshBarClass = cn(
  "absolute inset-x-0 z-20 -translate-y-1/2 [&_[data-slot=progress-track]]:h-1 table-card:-top-2 table-card:translate-y-0",
  tableHeaderBottomClass,
);

/**
 * Cabeçalho fixo: a área da tabela rola por dentro até
 * `--data-table-max-height` (padrão: 70% da área visível do `main` da casca;
 * fora dela, 70% da tela), e o cabeçalho fica no topo dela, com o fundo do contêiner (`bg-surface`, o do `Card` ou o
 * da página). O fio de baixo vira sombra por dentro: a borda de uma tabela
 * colapsada não acompanha a célula fixa. No cartão não há cabeçalho nem
 * altura máxima.
 */
const stickyScrollClass =
  "max-h-[var(--data-table-max-height,calc(var(--shell-main-height,100dvh)*0.7))] overflow-y-auto table-card:max-h-none table-card:overflow-y-visible";
/**
 * A coluna do nome da linha: a de prioridade 1, senão a primeira de texto. Dá
 * o nome para leitor de tela e leva o link do item (`itemHref`).
 */
export function nameColumnOf<R>(columns: readonly ColumnConfig<R>[]): ColumnConfig<R> | undefined {
  return (
    columns.find((c) => c.priority === 1) ?? columns.find((c) => (c.type ?? "text") === "text")
  );
}

/** Nome da linha para leitor de tela: o valor da coluna do nome, senão o id. */
function rowLabel<R>(columns: readonly ColumnConfig<R>[], id: string, item: R): string {
  const column = nameColumnOf(columns);
  const value = column ? cellValue(column, item) : undefined;
  return value === undefined || value === null || value === "" ? id : String(value);
}

/** O "marcar a página" do cabeçalho, a partir da página do TanStack. */
function pageSelectionOf<R extends RowData>(
  table: DataTableModel<R>["table"],
  selection: RowSelection,
): PageSelection {
  const allPageSelected = table.getIsAllPageRowsSelected();
  return {
    checked: allPageSelected,
    // O TanStack conta "alguma" com todas marcadas: o misto é só o meio-termo.
    indeterminate: !allPageSelected && table.getIsSomePageRowsSelected(),
    onCheckedChange: (checked) =>
      selection.setPage(
        // A linha travada (`isSelectable`) fica como está.
        table
          .getRowModel()
          .rows.filter((row) => row.getCanSelect())
          .map((row) => row.id),
        checked,
      ),
  };
}

/**
 * Como a linha abre: segue o link do item ou chama o `onItemClick`. O
 * destino é o que a célula do nome desenha: o `href` da coluna, se ela tem,
 * senão o `itemHref`; o item sem destino não abre. O evento é o do `<tr>`
 * (o `currentTarget`).
 */
function rowOpener<R>(
  item: R,
  itemHref: ((item: R) => string | undefined) | undefined,
  onItemClick: ((item: R) => void) | undefined,
  nameColumn: ColumnConfig<R> | undefined,
): ((event: MouseEvent | KeyboardEvent) => void) | undefined {
  if (itemHref) {
    const own = (nameColumn as { href?: (row: R) => string | undefined } | undefined)?.href;
    return (own ?? itemHref)(item) === undefined
      ? undefined
      : (event) => followItemLink(event.currentTarget as Element, event);
  }
  return onItemClick && (() => onItemClick(item));
}

/**
 * O layout com mínimo (`minWidth`): automático, com o conteúdo neutro. O
 * `max-width: 0` tira o conteúdo da conta das larguras (as colunas não mexem
 * quando as linhas chegam, e o texto trunca); no cartão, as células voltam ao
 * normal.
 */
const minLayoutClass =
  "table-auto [&_td]:max-w-0 [&_th]:max-w-0 table-card:[&_td]:max-w-none table-card:[&_th]:max-w-none";

/** Layout fixo só com largura declarada em toda coluna de dados (ver `width`). */
function isFixedLayout<R>(columns: readonly ColumnConfig<R>[]): boolean {
  return (
    columns.some((column) => column.width !== undefined) &&
    columns.every((column) => column.type === "actions" || column.width !== undefined)
  );
}

/**
 * A tabela larga que não cabe rola por dentro, com o esmaecimento na ponta
 * escondida e, se não há controle nas linhas, parada de Tab com o nome da
 * tabela (`region`; o `labelledBy` vence). No cartão não rola nem esmaece.
 */
function useTableScroll(
  content: string,
  card: boolean,
  region: { label?: string; labelledBy?: string } | undefined,
) {
  return useScrollRegion({
    content,
    fade: !card,
    label: region?.labelledBy ? undefined : region?.label,
    labelledBy: region?.labelledBy,
  });
}

export interface TableViewProps<R extends RowData> {
  table: DataTableModel<R>["table"];
  /** Todas as colunas: o nome da linha sai delas mesmo com a coluna escondida. */
  columns: readonly ColumnConfig<R>[];
  /** O resumo do topo (o slot `summary` da `DataTable`). */
  summary: ReactNode;
  refreshing: boolean;
  density: CellDensity;
  /** A seleção (`mode` nulo: sem coluna de seleção). */
  selection: RowSelection;
  /** `selection.selectOnRowClick` (padrão `true`). */
  selectOnRowClick: boolean;
  stickyHeader: boolean;
  columnVisibility: boolean;
  renderExpanded?: (row: R) => ReactNode;
  onItemClick?: (item: R) => void;
  /** O destino do item; com ele, `onItemClick` não chega aqui (a `DataTable` avisa). */
  itemHref?: (item: R) => string | undefined;
  /** Ids das colunas escondidas pelo menu. */
  hidden: ReadonlySet<string>;
  onHiddenChange: (hidden: ReadonlySet<string>) => void;
  /** `rowClassName` da `DataTable`: classe por linha, a partir do item. */
  rowClassName?: (item: R) => string | undefined;
  /** O "Selecionar os N" do resumo; `null` ou ausente quando não cabe. */
  selectFiltered?: SelectFiltered | null;
  /** A faixa de lote (com linhas marcadas), presa embaixo, acima do rodapé. */
  bulkBar?: ReactNode;
  /** Rodapé da paginação (intervalo, por página, páginas); a primeira carga não tem. */
  pagination?: ReactNode;
  /**
   * O que a rolagem infinita põe no corpo da tabela (`aria-busy`, o alvo do
   * foco devolvido, a âncora do item do topo): as `listProps` do `useListEnd`.
   */
  listProps?: {
    "aria-busy"?: boolean;
    tabIndex?: number;
    ref?: (node: HTMLElement | null) => void;
  };
  /** Antes da tabela: a sentinela e o esqueleto do começo da rolagem infinita. */
  before?: ReactNode;
  /** Depois da tabela: a sentinela e a área do fim da rolagem infinita. */
  after?: ReactNode;
  /**
   * O que o `footer` das colunas recebe (os filtrados no cliente, a página no
   * servidor); sem ele, ou sem coluna com `footer`, não há linha de total.
   */
  totalsItems?: readonly R[];
  /**
   * Primeira carga: no lugar das linhas, este tanto de linhas de esqueleto,
   * sob o mesmo cabeçalho (com a ordenação) e as mesmas larguras; o total do
   * topo vira um traço.
   */
  loadingRows?: number;
  /** As classes por parte da `DataTable`. */
  classNames?: ClassNames<DataTablePart>;
  /** O `rowProps` da `DataTable`. */
  rowProps?: (item: R, state: DataTableRowState) => ItemDomProps | undefined;
  /** O slot `headerCell` da `DataTable`. */
  headerCellSlot?: Slot<DataTableHeaderCellVars>;
  /** O `slotProps` da `DataTable` (as subpeças das células e a barra da recarga). */
  slotProps?: SlotProps<DataTableSlotProps>;
  /** O `cardBelow` da `DataTable`: o corte do modo cartão (`false`: nunca). */
  cardBelow: CardBelow;
  /** O fio entre as linhas na tabela larga (`divider="line"` da `DataTable`). */
  divider: boolean;
  /**
   * O `aria-label` e o `aria-labelledby` da `DataTable`: o nome da região que
   * rola, quando ela é parada de Tab (o `labelledBy` vence).
   */
  region?: { label?: string; labelledBy?: string };
}

/**
 * O estado e as contas da tabela com dado: as colunas à vista, o que cada
 * linha faz ao clicar, o foco itinerante, as linhas expandidas e a rolagem.
 */
function useTableViewModel<R extends RowData>({
  table,
  columns,
  summary,
  refreshing,
  selection,
  selectOnRowClick,
  onItemClick,
  itemHref,
  hidden,
  loadingRows,
  cardBelow,
  region,
}: TableViewProps<R>) {
  const { messages } = useKit();
  // "Atualizando" sai pela região viva única do kit, só se a recarga passar de 400 ms.
  useAnnounceWhenSlow(refreshing, messages.refreshing);
  // Linha expandida é estado de tela, local: não vai para o `TableState` (nem
  // para a URL), porque não muda o dado buscado.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const hintBaseId = useId();
  // Uma pista por combinação (abre?, tem ação?): a linha aponta para a sua.
  const hintIdOf = (rowOpens: boolean, rowActions: boolean) =>
    `${hintBaseId}${rowOpens ? "o" : "n"}${rowActions ? "a" : "n"}`;
  const loading = loadingRows !== undefined;
  const selectable = selection.mode !== null;
  // A linha abre com `onItemClick` ou com o link do item (`itemHref`).
  const opens = !!onItemClick || !!itemHref;
  const nameColumn = nameColumnOf(columns);
  const nameColumnId = nameColumn?.id;
  // Quando a linha abre, a coluna do nome não se esconde (leva o link e o nome).
  const lockedId = opens ? nameColumnId : undefined;
  const visibleColumns = columns.filter(
    (column) => column.id === lockedId || !hidden.has(column.id),
  );
  // Com linha marcada, ou sem nada que abra (na tabela ou nesta linha), o
  // clique na linha marca ou desmarca; `selectOnRowClick={false}` deixa o
  // clique só abrir.
  const selectingFor = (rowOpens: boolean) =>
    selectable && selectOnRowClick && (selection.selectedIds.length > 0 || !rowOpens);
  const fixedLayout = isFixedLayout(visibleColumns);
  // Com mínimo em alguma coluna, o layout automático do navegador faz a
  // prioridade de truncar (ver `minWidth`); sem mínimo, nada muda.
  const minLayout = visibleColumns.some((column) => column.minWidth !== undefined);
  const openOf = (item: R) => rowOpener(item, itemHref, onItemClick, nameColumn);
  const rows = loading ? [] : table.getRowModel().rows;
  // Só as linhas que abrem ou se marcam são focáveis (e entram nas setas); com
  // coluna de ações, todas, para o menu da linha não ser uma parada de Tab.
  const actionsColumn = visibleColumns.find((column) => column.type === "actions");
  // Linha sem nenhuma ação visível não ganha parada por causa da coluna de ações.
  const rowHasActions = (item: R) =>
    actionsColumn?.type === "actions" && visibleActions(actionsColumn.actions(item)).length > 0;
  const hasActions = !!actionsColumn;
  const focusable = rows.filter(
    (row) =>
      rowHasActions(row.original) || !!openOf(row.original) || (selectable && row.getCanSelect()),
  );
  const focus = useRowFocus(focusable.map((row) => row.id));
  const pageSelection = pageSelectionOf(table, selection);
  // O mesmo corte do `table-card:`, medido na largura da tabela: a semântica do cabeçalho.
  const [view, setView] = useState<HTMLDivElement | null>(null);
  const card = useCardLayout(view, cardBelow);
  const scroll = useTableScroll(`${rows.length}:${visibleColumns.length}:${loading}`, card, region);

  const setRowExpanded = (id: string, open: boolean) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });

  const hasSummary =
    summary !== null && summary !== undefined && summary !== false && summary !== "";

  return {
    messages,
    expanded,
    setRowExpanded,
    hintIdOf,
    loading,
    selectable,
    opens,
    nameColumnId,
    lockedId,
    visibleColumns,
    selectingFor,
    fixedLayout,
    minLayout,
    openOf,
    rows,
    rowHasActions,
    hasActions,
    focus,
    pageSelection,
    setView,
    card,
    scroll,
    hasSummary,
  };
}

type TableViewModel<R extends RowData> = ReturnType<typeof useTableViewModel<R>>;

/** A área que rola com a tabela: as larguras, o cabeçalho, as linhas (ou o esqueleto) e os totais. */
function TableGrid<R extends RowData>({
  model,
  table,
  columns,
  refreshing,
  density,
  selection,
  stickyHeader,
  renderExpanded,
  itemHref,
  rowClassName,
  listProps,
  totalsItems,
  loadingRows,
  classNames,
  rowProps,
  headerCellSlot,
  slotProps,
  divider,
}: TableViewProps<R> & { model: TableViewModel<R> }) {
  const {
    expanded,
    setRowExpanded,
    hintIdOf,
    loading,
    selectable,
    nameColumnId,
    visibleColumns,
    selectingFor,
    fixedLayout,
    minLayout,
    openOf,
    rows,
    rowHasActions,
    focus,
    pageSelection,
    card,
    scroll,
  } = model;
  return (
    <div
      {...scroll.regionProps}
      aria-busy={refreshing || loading || undefined}
      className={cn(
        scroll.regionProps.className,
        "overflow-x-auto table-card:overflow-visible",
        stickyHeader && stickyScrollClass,
      )}
    >
      <table
        className={cn(
          "w-full border-collapse text-ui",
          fixedLayout && !minLayout && "table-fixed",
          minLayout && minLayoutClass,
          cardTableClass,
          classNames?.table,
        )}
      >
        <TableColumns
          columns={visibleColumns}
          selectable={selectable}
          expandable={!!renderExpanded}
        />
        <TableHead
          table={table}
          columns={visibleColumns}
          selection={selection}
          pageSelection={pageSelection}
          expandable={!!renderExpanded}
          sticky={stickyHeader}
          card={card}
          loading={loading}
          classNames={classNames}
          slot={headerCellSlot}
        />
        {/* O mesmo que `loading`, escrito assim para o tipo do `count` estreitar. */}
        {loadingRows !== undefined ? (
          <tbody aria-hidden className={cardBodyClass}>
            <LoadingRows
              count={loadingRows}
              columns={visibleColumns}
              density={density}
              selectable={selectable}
              expandable={!!renderExpanded}
              divider={divider}
            />
          </tbody>
        ) : (
          <tbody
            {...listProps}
            className={cn(
              cardBodyClass,
              listProps && "outline-none focus-visible:focus-outline-inset",
            )}
          >
            {rows.map((row, index) => {
              const onOpen = openOf(row.original);
              return (
                <RowCard
                  key={row.id}
                  rowId={row.id}
                  focus={focus}
                  row={row.original}
                  columns={visibleColumns}
                  label={rowLabel(columns, row.id, row.original)}
                  density={density}
                  selectionMode={selection.mode ?? undefined}
                  selected={row.getIsSelected()}
                  locked={!!selection.mode && !row.getCanSelect()}
                  onToggleSelected={() => selection.toggle(row.id)}
                  rowClassName={rowClassName?.(row.original)}
                  selecting={selectingFor(!!onOpen)}
                  renderExpanded={renderExpanded}
                  expanded={expanded.has(row.id)}
                  onExpandedChange={(open) => setRowExpanded(row.id, open)}
                  onOpen={onOpen}
                  itemHref={itemHref?.(row.original)}
                  nameColumnId={nameColumnId}
                  clickHintId={hintIdOf(!!onOpen, rowHasActions(row.original))}
                  hasActions={rowHasActions(row.original)}
                  fixedLayout={fixedLayout}
                  classNames={classNames}
                  index={index}
                  rowProps={rowProps}
                  slotProps={slotProps}
                  divider={divider}
                />
              );
            })}
          </tbody>
        )}
        {!loading && totalsItems && hasTotals(visibleColumns) && (
          <TotalsRow
            hintClassName={classNames?.hint}
            columns={visibleColumns}
            items={totalsItems}
            density={density}
            selectable={selectable}
            expandable={!!renderExpanded}
            className={classNames?.totals}
          />
        )}
      </table>
    </div>
  );
}

export function TableView<R extends RowData>(props: TableViewProps<R>) {
  const {
    columns,
    summary,
    refreshing,
    columnVisibility,
    selectFiltered,
    bulkBar,
    hidden,
    onHiddenChange,
    pagination,
    before,
    after,
    classNames,
    slotProps,
  } = props;
  const model = useTableViewModel(props);
  const { messages, loading, hasSummary, lockedId } = model;
  return (
    <div ref={model.setView} className="flex flex-col gap-3">
      <RowClickHints
        idOf={model.hintIdOf}
        opens={model.opens}
        selectable={model.selectable}
        hasActions={model.hasActions}
      />
      {/* Sem resumo, sem "selecionar todos" e sem menu de colunas, a faixa não monta. */}
      {(loading || hasSummary || selectFiltered || columnVisibility) && (
        <SummaryStrip
          loading={loading}
          summary={summary}
          selectFiltered={selectFiltered}
          columnVisibility={columnVisibility}
          columns={columns}
          hidden={hidden}
          onHiddenChange={onHiddenChange}
          lockedId={lockedId}
          className={classNames?.summary}
        />
      )}
      {/* A barra fica fora da rolagem para cobrir a largura visível, e em
          posição absoluta: aparecer e sumir não muda a altura de nada. */}
      {before}
      <div className="relative">
        {refreshing && (
          <LazyProgress
            {...mergeSlotProps<DataTableSlotProps["progress"]>(
              { className: refreshBarClass },
              slotProps?.progress,
            )}
            label={messages.refreshing}
            hideLabel
          />
        )}
        <TableGrid {...props} model={model} />
      </div>
      {after}
      <StickyBottom bulkBar={bulkBar} footer={pagination} className={classNames?.bottom} />
    </div>
  );
}
