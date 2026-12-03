import { useId, useState, type ReactNode } from "react";
import type { RowData } from "@tanstack/react-table";

import { cellValue, type ColumnConfig } from "./columns";
import { ColumnMenu } from "./column-menu";
import { RowClickHint } from "./row-expansion";
import type { DataTableModel } from "./use-data-table-model";
import type { RowSelection } from "./use-row-selection";
import { RowCard, cardBodyClass, cardHeadClass, cardTableClass } from "./row-card";
import { ExpandHeader, HeaderCell, SelectAllHeader, SelectionHeader } from "./table-parts";
import { LoadingRows } from "./loading-rows";
import { Skeleton as SkeletonBlock } from "../../../primitives/skeleton";
import type { KitDensity } from "../../../foundations/vocabulary";
import { Progress } from "../../feedback/progress/progress";
import { useKit } from "../../../lib/kit-provider";
import { tableHeaderBottomClass } from "../../../lib/table-header";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import type { DataTablePart } from "./data-table";

// A tabela com dado na tela: total e menu de colunas no topo, a barra da
// recarga, as linhas (ou cartões) e o rodapé. Uso interno da `DataTable`.

/**
 * Barra da recarga: 4px sobre o fio de baixo do cabeçalho, centrada nele (o
 * topo vem de `tableHeaderBottomClass`, a altura do cabeçalho). Fica fora da
 * rolagem: com o cabeçalho fixo, os dois ficam parados juntos no topo da
 * área que rola. No cartão (abaixo de `@2xl`) não há cabeçalho: ela fica no
 * vão entre o total e o primeiro cartão.
 */
const refreshBarClass = cn(
  "absolute inset-x-0 z-20 -translate-y-1/2 [&_[data-slot=progress-track]]:h-1 @max-2xl:-top-2 @max-2xl:translate-y-0",
  tableHeaderBottomClass,
);

/**
 * Cabeçalho fixo: a área da tabela rola por dentro até
 * `--data-table-max-height` (padrão: 70% da altura da tela), e o cabeçalho
 * fica no topo dela, com o fundo do contêiner (`bg-surface`, o do `Card` ou o
 * da página). O fio de baixo vira sombra por dentro: a borda de uma tabela
 * colapsada não acompanha a célula fixa. No cartão não há cabeçalho nem
 * altura máxima.
 */
const stickyScrollClass =
  "max-h-[var(--data-table-max-height,70dvh)] overflow-y-auto @max-2xl:max-h-none @max-2xl:overflow-y-visible";
const stickyHeadClass =
  "sticky top-0 z-10 bg-surface [&_th]:shadow-[inset_0_-1px_0_var(--color-border)]";

/**
 * Nome da linha para leitor de tela: o valor da coluna de prioridade 1, senão
 * da primeira de texto, senão o id.
 */
function rowLabel<R>(columns: ColumnConfig<R>[], getRowId: (row: R) => string, row: R): string {
  const column = columns.find((c) => c.priority === 1) ?? columns.find((c) => c.type === "text");
  const value = column ? cellValue(column, row) : undefined;
  return value === undefined || value === null || value === "" ? getRowId(row) : String(value);
}

export interface TableViewProps<R extends RowData> {
  table: DataTableModel<R>["table"];
  /** Todas as colunas: o nome da linha sai delas mesmo com a coluna escondida. */
  columns: ColumnConfig<R>[];
  getRowId: (row: R) => string;
  /** O resumo do topo (o slot `summary` da `DataTable`). */
  summary: ReactNode;
  refreshing: boolean;
  density: KitDensity;
  /** A seleção (`mode` nulo: sem coluna de seleção). */
  selection: RowSelection;
  /** `selection.selectOnRowClick` (padrão `true`). */
  selectOnRowClick: boolean;
  stickyHeader: boolean;
  columnVisibility: boolean;
  renderExpanded?: (row: R) => ReactNode;
  onRowClick?: (row: R) => void;
  /** Ids das colunas escondidas pelo menu. */
  hidden: ReadonlySet<string>;
  onHiddenChange: (hidden: ReadonlySet<string>) => void;
  /** Rodapé (total, por página, paginação); a primeira carga não tem. */
  footer?: ReactNode;
  /**
   * Primeira carga: no lugar das linhas, este tanto de linhas de esqueleto,
   * sob o mesmo cabeçalho (com a ordenação) e as mesmas larguras; o total do
   * topo vira um traço.
   */
  loadingRows?: number;
  /** As classes por parte da `DataTable`. */
  classNames?: ClassNames<DataTablePart>;
}

export function TableView<R extends RowData>({
  table,
  columns,
  getRowId,
  summary,
  refreshing,
  density,
  selection,
  selectOnRowClick,
  stickyHeader,
  columnVisibility,
  renderExpanded,
  onRowClick,
  hidden,
  onHiddenChange,
  footer,
  loadingRows,
  classNames,
}: TableViewProps<R>) {
  const { messages } = useKit();
  // Linha expandida é estado de tela, local: não vai para o `TableState` (nem
  // para a URL), porque não muda o dado buscado.
  const [expanded, setExpanded] = useState<ReadonlySet<string>>(new Set());
  const visibleColumns = columns.filter((column) => !hidden.has(column.id));
  const clickHintId = useId();
  const loading = loadingRows !== undefined;
  const selectable = selection.mode !== null;
  // Com linha marcada, ou sem `onRowClick` (não há o que abrir), o clique na
  // linha marca ou desmarca; `selectOnRowClick={false}` deixa o clique só abrir.
  const selecting =
    selectable && selectOnRowClick && (selection.selectedIds.length > 0 || !onRowClick);
  // Layout fixo só com largura declarada em toda coluna de dados (ver `width`).
  const fixedLayout =
    visibleColumns.some((column) => column.width !== undefined) &&
    visibleColumns.every((column) => column.type === "actions" || column.width !== undefined);

  const setRowExpanded = (id: string, open: boolean) =>
    setExpanded((current) => {
      const next = new Set(current);
      if (open) next.add(id);
      else next.delete(id);
      return next;
    });

  return (
    <div className="flex flex-col gap-3">
      {(onRowClick || selectable) && (
        <RowClickHint id={clickHintId} open={!!onRowClick} select={selectable} />
      )}
      {refreshing && (
        <span role="status" className="sr-only">
          {messages.refreshing}
        </span>
      )}
      {loading && (
        <span role="status" aria-label={messages.loading} className="sr-only">
          {messages.loading}
        </span>
      )}
      <div
        className={cn(
          "flex min-h-8 flex-wrap items-center justify-between gap-2",
          classNames?.summary,
        )}
      >
        {loading ? (
          <SkeletonBlock aria-hidden className="h-4 w-24" />
        ) : (
          <div className="text-meta text-muted-foreground tabular-nums">{summary}</div>
        )}
        {columnVisibility && (
          <ColumnMenu columns={columns} hidden={hidden} onHiddenChange={onHiddenChange} />
        )}
      </div>
      {/* A barra fica fora da rolagem para cobrir a largura visível, e em
          posição absoluta: aparecer e sumir não muda a altura de nada. */}
      <div className="relative">
        {refreshing && (
          <Progress label={messages.refreshing} hideLabel className={refreshBarClass} />
        )}
        <div
          aria-busy={refreshing || loading || undefined}
          className={cn(
            "overflow-x-auto @max-2xl:overflow-visible",
            stickyHeader && stickyScrollClass,
          )}
        >
          <table
            className={cn(
              "w-full border-collapse text-ui",
              fixedLayout && "table-fixed",
              cardTableClass,
              classNames?.table,
            )}
          >
            {/* As larguras declaradas valem para a tabela com dados e para a da
                primeira carga; no cartão não há colunas. */}
            <colgroup className="@max-2xl:hidden">
              {selectable && <col />}
              {renderExpanded && <col />}
              {visibleColumns.map((column) => (
                <col
                  key={column.id}
                  style={column.width === undefined ? undefined : { width: column.width }}
                />
              ))}
            </colgroup>
            <TableHead
              table={table}
              columns={visibleColumns}
              selection={selection}
              expandable={!!renderExpanded}
              sticky={stickyHeader}
              cellClassName={classNames?.headerCell}
            />
            {loading ? (
              <tbody aria-hidden className={cardBodyClass}>
                <LoadingRows
                  count={loadingRows}
                  columns={visibleColumns}
                  density={density}
                  selectable={selectable}
                  expandable={!!renderExpanded}
                />
              </tbody>
            ) : (
              <tbody className={cardBodyClass}>
                {table.getRowModel().rows.map((row) => (
                  <RowCard
                    key={row.id}
                    row={row.original}
                    columns={visibleColumns}
                    label={rowLabel(columns, getRowId, row.original)}
                    density={density}
                    selectionMode={selection.mode ?? undefined}
                    selected={row.getIsSelected()}
                    onToggleSelected={() => selection.toggle(row.id)}
                    selecting={selecting}
                    renderExpanded={renderExpanded}
                    expanded={expanded.has(row.id)}
                    onExpandedChange={(open) => setRowExpanded(row.id, open)}
                    onOpen={onRowClick && (() => onRowClick(row.original))}
                    clickHintId={clickHintId}
                    fixedLayout={fixedLayout}
                    classNames={classNames}
                  />
                ))}
              </tbody>
            )}
          </table>
        </div>
      </div>
      {footer}
    </div>
  );
}

/** Cabeçalho da tabela larga: marcar a página e as colunas, com a ordenação. */
function TableHead<R extends RowData>({
  table,
  columns,
  selection,
  expandable,
  sticky,
  cellClassName,
}: {
  table: DataTableModel<R>["table"];
  columns: ColumnConfig<R>[];
  selection: RowSelection;
  expandable: boolean;
  sticky: boolean;
  /** A parte `headerCell`, em toda célula do cabeçalho. */
  cellClassName?: string;
}) {
  return (
    <thead className={cn(cardHeadClass, sticky && stickyHeadClass)}>
      <tr className="border-b border-border">
        {selection.mode === "multiple" && (
          <SelectAllHeader
            checked={table.getIsAllPageRowsSelected()}
            indeterminate={table.getIsSomePageRowsSelected()}
            onCheckedChange={(checked) =>
              selection.setPage(
                table.getRowModel().rows.map((row) => row.id),
                checked,
              )
            }
            className={cellClassName}
          />
        )}
        {selection.mode === "single" && <SelectionHeader className={cellClassName} />}
        {expandable && <ExpandHeader className={cellClassName} />}
        {columns.map((column) => {
          const tableColumn = column.type === "actions" ? undefined : table.getColumn(column.id);
          return (
            <HeaderCell
              key={column.id}
              column={column}
              canSort={!!tableColumn?.getCanSort()}
              sorted={tableColumn?.getIsSorted() ?? false}
              onToggleSort={tableColumn?.getToggleSortingHandler()}
              className={cellClassName}
            />
          );
        })}
      </tr>
    </thead>
  );
}
