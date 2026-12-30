import type { ReactNode } from "react";
import type { RowData } from "@tanstack/react-table";

import { columnHideClass, type ColumnConfig } from "./columns";
import { RowClickHint } from "./row-expansion";
import type { DataTableModel, SelectFiltered } from "./use-data-table-model";
import type { RowSelection } from "./use-row-selection";
import {
  ExpandHeader,
  HeaderCell,
  SelectAllHeader,
  SelectFilteredButton,
  SelectionHeader,
  cardHeadClass,
} from "./table-parts";
import { Skeleton as SkeletonBlock } from "../../../primitives/skeleton";
import { LazyColumnMenu } from "./lazy-table-parts";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import type { ClassNames, Slot } from "../../../lib/customization";
import type { DataTableHeaderCellVars, DataTablePart } from "./data-table";

// As partes da `TableView`: as pistas de teclado, a faixa do resumo, as
// larguras das colunas e o cabeçalho. Uso interno da `DataTable`.

/** O "marcar a página": o estado da caixa e a troca. */
export interface PageSelection {
  checked: boolean;
  indeterminate: boolean;
  onCheckedChange: (checked: boolean) => void;
}

const stickyHeadClass =
  "sticky top-0 z-10 bg-surface [&_th]:shadow-[inset_0_-1px_0_var(--color-border)] table-card:static table-card:[&_th]:shadow-none";

/** As pistas de teclado das linhas: uma por combinação (abre?, tem ação?). */
export function RowClickHints({
  idOf,
  opens,
  selectable,
  hasActions,
}: {
  idOf: (rowOpens: boolean, rowActions: boolean) => string;
  opens: boolean;
  selectable: boolean;
  hasActions: boolean;
}) {
  if (!(opens || selectable || hasActions)) return null;
  // A linha que não abre (item sem destino) só marca: a pista sem o Enter.
  return (opens ? [true, false] : [false]).flatMap((rowOpens) =>
    (hasActions ? [true, false] : [false]).map((rowActions) => (
      <RowClickHint
        key={idOf(rowOpens, rowActions)}
        id={idOf(rowOpens, rowActions)}
        open={rowOpens}
        select={selectable}
        actions={rowActions}
      />
    )),
  );
}

/** A faixa do topo: o total (um traço na primeira carga), o "selecionar os N" e o menu de colunas. */
export function SummaryStrip<R>({
  loading,
  summary,
  selectFiltered,
  columnVisibility,
  columns,
  hidden,
  onHiddenChange,
  lockedId,
  className,
}: {
  loading: boolean;
  summary: ReactNode;
  selectFiltered: SelectFiltered | null | undefined;
  columnVisibility: boolean;
  columns: readonly ColumnConfig<R>[];
  hidden: ReadonlySet<string>;
  onHiddenChange: (hidden: ReadonlySet<string>) => void;
  /** A coluna que não se esconde (a do nome, quando a linha abre). */
  lockedId: string | undefined;
  /** A parte `summary`. */
  className: string | undefined;
}) {
  return (
    <div className={cn("flex min-h-8 flex-wrap items-center justify-between gap-2", className)}>
      {loading ? (
        <SkeletonBlock aria-hidden className="h-4 w-24" />
      ) : (
        <div className="flex flex-wrap items-center gap-x-1">
          <div className="text-meta text-muted-foreground tabular-nums">{summary}</div>
          {selectFiltered && <SelectFilteredButton {...selectFiltered} />}
        </div>
      )}
      {columnVisibility && (
        <LazyColumnMenu
          columns={columns}
          hidden={hidden}
          onHiddenChange={onHiddenChange}
          lockedId={lockedId}
        />
      )}
    </div>
  );
}

/**
 * As larguras declaradas valem para a tabela com dados e para a da primeira
 * carga; no cartão não há colunas.
 */
export function TableColumns<R>({
  columns,
  selectable,
  expandable,
}: {
  /** As colunas à vista. */
  columns: readonly ColumnConfig<R>[];
  selectable: boolean;
  expandable: boolean;
}) {
  return (
    <colgroup className="table-card:hidden">
      {selectable && <col />}
      {expandable && <col />}
      {columns.map((column) => (
        <col
          key={column.id}
          className={columnHideClass(column)}
          style={column.width === undefined ? undefined : { width: column.width }}
        />
      ))}
    </colgroup>
  );
}

/**
 * O cabeçalho, montado uma vez só: na tabela larga, marcar a página e as
 * colunas, com a ordenação; no cartão (abaixo do `cardBelow`), a barra acima da
 * lista, com a caixa de "marcar a página" e os botões de ordenar (parte
 * `cardSort`, no `<thead>`).
 */
export function TableHead<R extends RowData>({
  table,
  columns,
  selection,
  pageSelection,
  expandable,
  sticky,
  card,
  loading,
  classNames,
  slot,
}: {
  table: DataTableModel<R>["table"];
  columns: readonly ColumnConfig<R>[];
  selection: RowSelection;
  /** O "marcar a página". */
  pageSelection: PageSelection;
  expandable: boolean;
  sticky: boolean;
  /**
   * Modo cartão (`useCardLayout`): o cabeçalho vira a barra e deixa de ser
   * linha de cabeçalho. Sem isso, a linha parcial (só o que ordena) ficaria fora
   * de passo com as células, e cada célula ouviria o rótulo duas vezes.
   */
  card: boolean;
  /** Primeira carga: sem linhas, a caixa da página fica desabilitada. */
  loading: boolean;
  /** As partes `headerCell` (toda célula), `hint`, `cardSort` e `cardSelectAll`. */
  classNames?: ClassNames<DataTablePart>;
  /** O slot `headerCell`. */
  slot?: Slot<DataTableHeaderCellVars>;
}) {
  const { messages } = useKit();
  const tableColumnOf = (column: ColumnConfig<R>) =>
    column.type === "actions" ? undefined : table.getColumn(column.id);
  // O "Ordenar por" do cartão vai na primeira coluna que ordena.
  const firstSortable = columns.find((column) => !!tableColumnOf(column)?.getCanSort());
  const hasBar = selection.mode === "multiple" || firstSortable !== undefined;
  // A barra do cartão rola na horizontal quando os botões não cabem numa linha.
  const { regionProps } = useScrollRegion<HTMLTableSectionElement>({
    content: columns.length,
    fade: card,
  });
  return (
    <thead
      {...regionProps}
      data-slot="data-table-card-sort"
      role={card ? "none" : undefined}
      className={cn(
        regionProps.className,
        cardHeadClass(hasBar),
        sticky && stickyHeadClass,
        classNames?.cardSort,
      )}
    >
      <tr role={card ? "group" : undefined} className="border-b border-border">
        {selection.mode === "multiple" && (
          <SelectAllHeader
            {...pageSelection}
            disabled={loading}
            card={card}
            className={classNames?.headerCell}
            labelClassName={classNames?.cardSelectAll}
          />
        )}
        {/* No cartão, as duas somem (`display: none`): saem também da árvore. */}
        {selection.mode === "single" && <SelectionHeader className={classNames?.headerCell} />}
        {expandable && <ExpandHeader className={classNames?.headerCell} />}
        {columns.map((column) => {
          const tableColumn = tableColumnOf(column);
          return (
            <HeaderCell
              key={column.id}
              column={column}
              canSort={!!tableColumn?.getCanSort()}
              sorted={tableColumn?.getIsSorted() ?? false}
              onToggleSort={tableColumn?.getToggleSortingHandler()}
              sortLabel={column === firstSortable ? messages.sortBy : undefined}
              card={card}
              className={classNames?.headerCell}
              hintClassName={classNames?.hint}
              slot={slot}
            />
          );
        })}
      </tr>
    </thead>
  );
}
