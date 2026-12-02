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

import { cellValue, type ColumnConfig } from "./columns";
import type { TableState } from "./data-table";
import { isEmptyFilter } from "../table-filters";
import { compareText } from "../../../lib/format";
import { useKit } from "../../../lib/kit-provider";

// O modelo da `DataTable` sobre o TanStack Table: colunas, filtro, ordem,
// paginação e seleção a partir do `TableState`. Uso interno da tabela.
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
function fold(text: string, locale: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase(locale);
}

/**
 * Filtro de coluna no modo cliente: em coluna de texto, texto procura por
 * trecho (sem caixa nem acento); lista aceita qualquer um dos valores; o resto
 * compara igual (estado "active" não casa com "inactive").
 */
function matchesFilter(value: unknown, filter: unknown, isText: boolean, locale: string): boolean {
  if (Array.isArray(filter)) {
    return Array.isArray(value)
      ? value.some((item) => filter.includes(item))
      : filter.includes(value);
  }
  if (typeof filter === "string") {
    if (Array.isArray(value)) return value.includes(filter);
    if (!isText) return String(value ?? "") === filter;
    return fold(String(value ?? ""), locale).includes(fold(filter, locale));
  }
  return value === filter;
}

/**
 * Ordem de texto no `locale` do `KitProvider`: sem diferenciar caixa e acento,
 * números na ordem natural.
 */
function sortText<R extends RowData>(locale: string): SortFn<Features, R> {
  return (a, b, columnId) =>
    compareText(String(a.getValue(columnId) ?? ""), String(b.getValue(columnId) ?? ""), locale);
}

function toColumnDef<R extends RowData>(
  column: ColumnConfig<R>,
  sortable: boolean,
  locale: string,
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
          : sortText<R>(locale),
    filterFn: (row: Row<Features, R>, columnId: string, filter: unknown) =>
      matchesFilter(row.getValue(columnId), filter, column.type === "text", locale),
  } as ColumnDef<Features, R, unknown>;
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
export function useDataTableModel<R extends RowData>({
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
  const { locale } = useKit();
  const [rowSelection, setRowSelection] = useState<RowSelectionState>({});

  const columnDefs = useMemo(
    () =>
      columns
        .filter((column) => column.type !== "actions")
        .map((c) => toColumnDef(c, isClient, locale)),
    [columns, isClient, locale],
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

/** O que o `useDataTableModel` devolve (o `table` do TanStack e os derivados). */
export type DataTableModel<R extends RowData> = ReturnType<typeof useDataTableModel<R>>;
