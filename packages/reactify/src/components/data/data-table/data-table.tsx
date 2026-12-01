import { useEffect, useMemo, useState } from "react";
import {
  columnFilteringFeature,
  createFilteredRowModel,
  createPaginatedRowModel,
  createSortedRowModel,
  functionalUpdate,
  rowPaginationFeature,
  rowSelectionFeature,
  rowSortingFeature,
  sortFn_basic,
  sortFn_datetime,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ColumnFiltersState,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortFn,
  type SortingState,
} from "@tanstack/react-table";
import { FilterXIcon } from "lucide-react";

import type { ActionConfig } from "../../actions/action-menu/action-menu";
import { cellValue, type ColumnConfig } from "./columns";
import { CardSortSelect, RowCard, cardBodyClass, cardHeadClass, cardTableClass } from "./row-card";
import { TableFilters, isEmptyFilter } from "../table-filters";
import { QueryState, type EmptyConfig } from "../../feedback/query-state/query-state";
import type { FieldConfig } from "../../form/field-types";
import type { DataState } from "../../../lib/data-state";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { BulkBar, HeaderCell, PageFooter, SelectAllHeader, TableSkeleton } from "./table-parts";
import { TruncatedTextGroup } from "../../content/truncated-text/truncated-text";

/** Estado de uma tabela; é o que o adaptador do app liga à URL. */
export interface TableState {
  /** Página atual, a partir de 1. */
  page: number;
  pageSize: number;
  sort?: { id: string; desc: boolean };
  /** Filtros pela chave; no modo cliente, a chave é o `id` da coluna que filtra. */
  filters: Record<string, unknown>;
}

/** O que as ações em lote recebem além dos ids. */
export interface BulkActionHelpers {
  /** Desmarca tudo (por exemplo, depois que a ação terminou). */
  clear: () => void;
}

interface DataTableBaseProps<R> {
  rows: R[];
  columns: ColumnConfig<R>[];
  state: TableState;
  onStateChange: (state: TableState) => void;
  getRowId: (row: R) => string;
  /**
   * Liga a seleção; as ações em lote recebem os ids marcados (só de linhas que
   * estão em `rows`). Trocar de página, ordem ou filtro desmarca tudo.
   */
  selection?: {
    bulkActions: (ids: string[], helpers: BulkActionHelpers) => ActionConfig[];
  };
  /** Estado da busca das linhas (carregando, erro, atualizando). */
  query: Omit<DataState<unknown>, "data">;
  /** Lista vazia sem filtro: o que falta e a ação que resolve. */
  empty: EmptyConfig;
  /** Lista vazia por causa dos filtros; ganha sempre "Limpar filtros". */
  emptyFiltered?: EmptyConfig;
  /** Campos de filtro acima da tabela; o `name` de cada campo é a chave em `state.filters`. */
  filters?: FieldConfig[];
}

/**
 * `client`: a lista inteira chega em `rows` e a tabela ordena, filtra e pagina
 * em memória. `server`: `rows` é a página já filtrada pelo servidor, `total`
 * (obrigatório) dá o número de páginas e a ordenação fica desligada.
 */
export type DataTableProps<R> = DataTableBaseProps<R> &
  (
    | { mode: "client"; total?: undefined }
    | {
        mode: "server";
        /** Total de linhas no servidor. */
        total: number;
      }
  );

const features = tableFeatures({
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { basic: sortFn_basic, datetime: sortFn_datetime },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
});

type Features = typeof features;

/** Texto sem caixa nem acento, para "revisao" achar "Revisão". */
function fold(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase("pt-BR");
}

/**
 * Filtro de coluna no modo cliente: em coluna de texto, texto procura por
 * trecho (sem caixa nem acento); lista aceita qualquer um dos valores; o resto
 * compara igual (estado "active" não casa com "inactive").
 */
function matchesFilter(value: unknown, filter: unknown, isText: boolean): boolean {
  if (Array.isArray(filter)) {
    return Array.isArray(value)
      ? value.some((item) => filter.includes(item))
      : filter.includes(value);
  }
  if (typeof filter === "string") {
    if (Array.isArray(value)) return value.includes(filter);
    if (!isText) return String(value ?? "") === filter;
    return fold(String(value ?? "")).includes(fold(filter));
  }
  return value === filter;
}

/** Ordem de texto em pt-BR: sem diferenciar caixa e acento, números na ordem natural. */
const sortTextPtBr: SortFn<Features, RowData> = (a, b, columnId) =>
  String(a.getValue(columnId) ?? "").localeCompare(String(b.getValue(columnId) ?? ""), "pt-BR", {
    sensitivity: "base",
    numeric: true,
  });

function toColumnDef<R extends RowData>(
  column: ColumnConfig<R>,
  sortable: boolean,
): ColumnDef<Features, R, unknown> {
  return {
    id: column.id,
    accessorFn: (row: R) => cellValue(column, row),
    enableSorting: sortable && !!column.sortable,
    sortUndefined: "last",
    sortFn:
      column.type === "number"
        ? "basic"
        : column.type === "date"
          ? "datetime"
          : (sortTextPtBr as SortFn<Features, R>),
    filterFn: (row: Row<Features, R>, columnId: string, filter: unknown) =>
      matchesFilter(row.getValue(columnId), filter, column.type === "text"),
  } as ColumnDef<Features, R, unknown>;
}

/**
 * Nome da linha para leitor de tela: o valor da coluna de prioridade 1, senão
 * da primeira de texto, senão o id.
 */
function rowLabel<R>(columns: ColumnConfig<R>[], getRowId: (row: R) => string, row: R): string {
  const column = columns.find((c) => c.priority === 1) ?? columns.find((c) => c.type === "text");
  const value = column ? cellValue(column, row) : undefined;
  return value === undefined || value === null || value === "" ? getRowId(row) : String(value);
}

/** Página, ordem ou filtros mudaram: as linhas em tela deixam de ser as mesmas. */
function viewChanged(a: TableState, b: TableState): boolean {
  return (
    a.page !== b.page ||
    a.pageSize !== b.pageSize ||
    a.sort?.id !== b.sort?.id ||
    a.sort?.desc !== b.sort?.desc ||
    JSON.stringify(a.filters) !== JSON.stringify(b.filters)
  );
}

/**
 * O modelo do TanStack Table a partir do `TableState`: no modo cliente ordena,
 * filtra e pagina em memória; no server só reflete a página e o total. A
 * seleção é dela: só guarda ids de linhas presentes em `rows` e se limpa
 * quando a vista muda (página, ordem, filtro), para a ação em lote nunca
 * agir sobre linha que a pessoa não está vendo.
 */
function useDataTableModel<R extends RowData>({
  mode,
  rows,
  columns,
  state,
  onStateChange,
  total,
  getRowId,
  selectable,
  loaded,
}: {
  mode: "client" | "server";
  rows: R[];
  columns: ColumnConfig<R>[];
  state: TableState;
  onStateChange: (state: TableState) => void;
  total?: number;
  getRowId: (row: R) => string;
  selectable: boolean;
  /** Dado carregado: só então a página fora do intervalo é corrigida. */
  loaded: boolean;
}) {
  const isClient = mode === "client";
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const columnDefs = useMemo(
    () =>
      columns.filter((column) => column.type !== "actions").map((c) => toColumnDef(c, isClient)),
    [columns, isClient],
  );
  const columnIds = useMemo(() => new Set(columns.map((column) => column.id)), [columns]);
  const rowIds = useMemo(() => new Set(rows.map(getRowId)), [rows, getRowId]);

  // Linha que saiu da lista (excluída, arquivada) sai da seleção.
  useEffect(() => {
    setRowSelection((current) => {
      const kept = Object.entries(current).filter(([id]) => rowIds.has(id));
      return kept.length === Object.keys(current).length ? current : Object.fromEntries(kept);
    });
  }, [rowIds]);

  useEffect(() => {
    if (!import.meta.env.DEV || !isClient) return;
    const unknown = Object.keys(state.filters).filter((key) => !columnIds.has(key));
    if (unknown.length > 0) {
      console.warn(
        `DataTable (modo cliente): filtro sem coluna de mesmo id é ignorado: ${unknown.join(", ")}.`,
      );
    }
  }, [isClient, state.filters, columnIds]);

  const changeState = (next: TableState) => {
    if (viewChanged(state, next)) setRowSelection({});
    onStateChange(next);
  };

  const sorting = useMemo<SortingState>(
    () => (isClient && state.sort ? [{ id: state.sort.id, desc: state.sort.desc }] : []),
    [isClient, state.sort],
  );
  const columnFilters = useMemo<ColumnFiltersState>(
    () =>
      Object.entries(state.filters)
        .filter(([id, value]) => columnIds.has(id) && !isEmptyFilter(value))
        .map(([id, value]) => ({ id, value })),
    [state.filters, columnIds],
  );

  const table = useTable({
    features,
    columns: columnDefs,
    data: rows,
    getRowId,
    manualFiltering: !isClient,
    manualSorting: !isClient,
    manualPagination: !isClient,
    rowCount: isClient ? undefined : (total ?? rows.length),
    autoResetPageIndex: false,
    // O clique alterna entre as duas direções e nunca tira a ordem: sem isso, a
    // coluna com ordem padrão decrescente "perdia" a ordem e o adaptador da URL
    // voltava ao padrão, sem inverter.
    enableSortingRemoval: false,
    enableRowSelection: selectable,
    state: {
      sorting,
      columnFilters,
      pagination: { pageIndex: state.page - 1, pageSize: state.pageSize },
      rowSelection,
    },
    onRowSelectionChange: setRowSelection,
    onSortingChange: (updater) => {
      const [next] = functionalUpdate(updater, sorting);
      changeState({
        ...state,
        page: 1,
        sort: next ? { id: next.id, desc: next.desc } : undefined,
      });
    },
  });

  const filteredCount = isClient ? table.getPrePaginatedRowModel().rows.length : (total ?? 0);
  const pageCount = table.getPageCount();
  const outOfRange = loaded && pageCount > 0 && state.page > pageCount;

  // Página fora do intervalo (URL antiga, lista que encolheu) volta à última válida.
  useEffect(() => {
    if (outOfRange) onStateChange({ ...state, page: pageCount });
  }, [outOfRange, pageCount, state, onStateChange]);

  return {
    table,
    changeState,
    filteredCount,
    pageCount,
    outOfRange,
    selectedIds: table.getSelectedRowIds().filter((id) => rowIds.has(id)),
    clearSelection: () => setRowSelection({}),
  };
}

/**
 * Tabela de dados sobre `@tanstack/react-table`, por configuração de colunas.
 * Cobre a primeira carga, o "atualizando" (esmaece sem pular), o vazio, o
 * vazio por filtro, o erro e a página fora do intervalo. Abaixo de `@2xl`
 * do contêiner, cada linha vira cartão (ver `row-card.tsx`).
 */
export function DataTable<R extends RowData>({
  mode,
  rows,
  columns,
  state,
  onStateChange,
  total,
  getRowId,
  selection,
  query,
  empty,
  emptyFiltered,
  filters,
}: DataTableProps<R>) {
  const { messages } = useKit();
  const isClient = mode === "client";
  const loaded = query.status === "success";
  const { table, changeState, selectedIds, clearSelection, filteredCount, pageCount, outOfRange } =
    useDataTableModel({
      mode,
      rows,
      columns,
      state,
      onStateChange,
      total,
      getRowId,
      selectable: !!selection,
      loaded,
    });

  const filtersActive = Object.values(state.filters).some((value) => !isEmptyFilter(value));
  const setFilters = (next: Record<string, unknown>) =>
    changeState({ ...state, page: 1, filters: next });

  const emptyConfig = filtersActive
    ? withClearFilters(
        emptyFiltered ?? {
          title: messages.filteredEmptyTitle,
          description: messages.filteredEmptyDescription,
        },
        messages.clearFilters,
        () => setFilters({}),
      )
    : empty;

  const sortableColumns = isClient ? columns.filter((column) => column.sortable) : [];
  const pageRows = table.getRowModel().rows;
  const firstIndex = (state.page - 1) * state.pageSize;
  const skeleton = <TableSkeleton rows={Math.min(state.pageSize, 8)} />;

  return (
    // Um grupo por tabela: os tooltips dos textos cortados dividem o atraso.
    <TruncatedTextGroup>
      <div data-slot="data-table" className="@container flex w-full min-w-0 flex-col gap-3">
        {filters && filters.length > 0 && (
          <TableFilters
            fields={filters}
            values={state.filters}
            onChange={setFilters}
            // O vazio por filtro já traz "Limpar filtros"; um botão só.
            showClearAll={!(loaded && filtersActive && filteredCount === 0)}
          />
        )}

        {selection && selectedIds.length > 0 && (
          <BulkBar
            count={selectedIds.length}
            actions={selection.bulkActions(selectedIds, { clear: clearSelection })}
            onClear={() => clearSelection()}
          />
        )}

        {sortableColumns.length > 0 && (
          <CardSortSelect
            columns={sortableColumns}
            sort={state.sort}
            onSortChange={(sort) => changeState({ ...state, page: 1, sort })}
          />
        )}

        <QueryState
          // O "atualizando" da tabela é o esmaecer abaixo, sem linha extra que
          // empurra a lista; por isso o `isFetching` não chega ao `QueryState`.
          query={{
            ...query,
            isFetching: false,
            data: query.status === "error" && rows.length === 0 ? undefined : rows,
          }}
          isEmpty={() => filteredCount === 0}
          empty={emptyConfig}
          skeleton={skeleton}
        >
          {() =>
            outOfRange ? (
              skeleton
            ) : (
              <div className="flex flex-col gap-3">
                {query.isFetching && (
                  <span role="status" className="sr-only">
                    {messages.refreshing}
                  </span>
                )}
                <div
                  aria-busy={query.isFetching || undefined}
                  className={cn(
                    "overflow-x-auto transition-opacity duration-(--duration-fast) @max-2xl:overflow-visible",
                    query.isFetching && "opacity-60",
                  )}
                >
                  <table className={cn("w-full border-collapse text-ui", cardTableClass)}>
                    <thead className={cardHeadClass}>
                      <tr className="border-b border-border">
                        {selection && (
                          <SelectAllHeader
                            checked={table.getIsAllPageRowsSelected()}
                            indeterminate={table.getIsSomePageRowsSelected()}
                            onCheckedChange={(checked) => table.toggleAllPageRowsSelected(checked)}
                          />
                        )}
                        {columns.map((column) => {
                          const tableColumn =
                            column.type === "actions" ? undefined : table.getColumn(column.id);
                          return (
                            <HeaderCell
                              key={column.id}
                              column={column}
                              canSort={!!tableColumn?.getCanSort()}
                              sorted={tableColumn?.getIsSorted() ?? false}
                              onToggleSort={tableColumn?.getToggleSortingHandler()}
                            />
                          );
                        })}
                      </tr>
                    </thead>
                    <tbody className={cardBodyClass}>
                      {pageRows.map((row) => (
                        <RowCard
                          key={row.id}
                          row={row.original}
                          columns={columns}
                          label={rowLabel(columns, getRowId, row.original)}
                          selected={selection ? row.getIsSelected() : undefined}
                          onSelectedChange={(checked) => row.toggleSelected(checked)}
                        />
                      ))}
                    </tbody>
                  </table>
                </div>
                {pageCount > 0 && (
                  <PageFooter
                    from={firstIndex + 1}
                    to={firstIndex + pageRows.length}
                    total={filteredCount}
                    page={state.page}
                    pageCount={pageCount}
                    onPageChange={(page) => changeState({ ...state, page })}
                  />
                )}
              </div>
            )
          }
        </QueryState>
      </div>
    </TruncatedTextGroup>
  );
}

/** O vazio por filtro sempre oferece "Limpar filtros". */
function withClearFilters(config: EmptyConfig, label: string, clear: () => void): EmptyConfig {
  return {
    ...config,
    action: { id: "clear-filters", label, icon: <FilterXIcon />, onSelect: clear },
  };
}
