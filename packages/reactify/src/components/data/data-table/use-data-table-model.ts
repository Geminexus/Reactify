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
  type ReactTable,
  type Row,
  type RowData,
  type RowSelectionState,
  type SortFn,
  type SortingState,
} from "@tanstack/react-table";

import { cellValue, type ColumnConfig } from "./columns";
import type { DataTableSelection, TableState } from "./data-table";
import { useRowSelection, type RowSelection } from "./use-row-selection";
import { isEmptyFilter } from "../table-filters";
import { compareText } from "../../../lib/format";
import { useKit } from "../../../lib/kit-provider";

// Os recursos da tabela, com tipo escrito a partir do `@tanstack/react-table`.
// Inferido, o `.d.ts` citaria `import("@tanstack/table-core")`, pacote que o
// kit não declara (chega só como dependência do react-table).
type Features = {
  columnFilteringFeature: typeof columnFilteringFeature;
  filteredRowModel: ReturnType<typeof createFilteredRowModel>;
  rowSortingFeature: typeof rowSortingFeature;
  sortedRowModel: ReturnType<typeof createSortedRowModel>;
  sortFns: { basic: typeof sortFn_basic; datetime: typeof sortFn_datetime };
  rowPaginationFeature: typeof rowPaginationFeature;
  paginatedRowModel: ReturnType<typeof createPaginatedRowModel>;
  rowSelectionFeature: typeof rowSelectionFeature;
};

// O modelo da `DataTable` sobre o TanStack Table: colunas, filtro, ordem,
// paginação e seleção a partir do `TableState`. Uso interno da tabela.
const features: Features = tableFeatures({
  columnFilteringFeature,
  filteredRowModel: createFilteredRowModel(),
  rowSortingFeature,
  sortedRowModel: createSortedRowModel(),
  sortFns: { basic: sortFn_basic, datetime: sortFn_datetime },
  rowPaginationFeature,
  paginatedRowModel: createPaginatedRowModel(),
  rowSelectionFeature,
});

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

/**
 * Os filtros que valem no modo cliente: os de coluna com o mesmo id e com
 * valor. O mesmo corte serve ao TanStack e à poda da seleção.
 */
function activeFilters(
  filters: Record<string, unknown>,
  columnIds: ReadonlySet<string>,
): [string, unknown][] {
  return Object.entries(filters).filter(
    ([id, value]) => columnIds.has(id) && !isEmptyFilter(value),
  );
}

/**
 * Assinatura dos filtros com as chaves em ordem: os mesmos filtros em outra
 * ordem (URL remontada, objeto refeito) não contam como troca.
 */
function filtersSignature(filters: Record<string, unknown>): string {
  const keys = Object.keys(filters).sort();
  return JSON.stringify(keys.map((key) => [key, filters[key]]));
}

/** Dois estados iguais campo a campo (os filtros pela assinatura). */
function sameState(a: TableState, b: TableState): boolean {
  return (
    a.page === b.page &&
    a.pageSize === b.pageSize &&
    a.sort?.id === b.sort?.id &&
    a.sort?.desc === b.sort?.desc &&
    a.search === b.search &&
    filtersSignature(a.filters) === filtersSignature(b.filters)
  );
}

/**
 * O modelo do TanStack Table a partir do `TableState`: no modo cliente ordena,
 * filtra e pagina em memória; no server só reflete a página e o total.
 *
 * A seleção (`useRowSelection`) persiste entre páginas e ordens nos dois
 * modos. Trocar os filtros pela tabela poda o que ela guarda: no cliente,
 * ficam só os ids que casam com os filtros novos; no servidor, que não sabe
 * quais casam, ela se esvazia. Filtro trocado por fora (URL, voltar): no
 * cliente, o conjunto efetivo já é o cruzamento com os filtrados; no servidor,
 * a assinatura dos filtros difere da última escrita e a seleção se esvazia.
 */
export function useDataTableModel<R extends RowData>({
  mode,
  items,
  columns,
  state,
  setState,
  total,
  getItemId,
  selection: selectionConfig,
  loaded,
}: {
  mode: "client" | "server";
  items: readonly R[];
  columns: readonly ColumnConfig<R>[];
  state: TableState;
  /** Toda escrita no estado (controlado ou não) passa por aqui. */
  setState: (state: TableState) => void;
  total?: number;
  /** O `index` é a posição em `items` (o id padrão cai nela quando falta `id`). */
  getItemId: (item: R, index: number) => string;
  selection: DataTableSelection | undefined;
  /** Dado carregado: só então a página fora do intervalo é corrigida. */
  loaded: boolean;
}): DataTableModel<R> {
  const isClient = mode === "client";
  const { locale } = useKit();

  const columnDefs = useMemo(
    () =>
      columns
        .filter((column) => column.type !== "actions")
        .map((c) => toColumnDef(c, isClient, locale)),
    [columns, isClient, locale],
  );
  const columnIds = useMemo(() => new Set(columns.map((column) => column.id)), [columns]);

  /**
   * Modo cliente: os ids de `items` que passam em todos os `filters`, sem
   * paginar (a mesma regra do filtro do TanStack). Calculado na hora, serve
   * para podar a seleção com os filtros que ainda vão valer.
   */
  const filteredIdsFor = (filters: Record<string, unknown>): ReadonlySet<string> => {
    const active = new Map(activeFilters(filters, columnIds));
    const filtered = columns.filter((column) => active.has(column.id));
    const ids = new Set<string>();
    items.forEach((item, index) => {
      const passes = filtered.every((column) =>
        matchesFilter(
          cellValue(column, item),
          active.get(column.id),
          column.type === "text",
          locale,
        ),
      );
      if (passes) ids.add(getItemId(item, index));
    });
    return ids;
  };
  // A assinatura dos filtros da última escrita na seleção. No servidor, se os
  // filtros mudaram por fora (URL, voltar), a seleção é de outra lista.
  const filtersKey = filtersSignature(state.filters);
  const [selectionFiltersKey, setSelectionFiltersKey] = useState(filtersKey);
  const staleOnServer = !isClient && !!selectionConfig && selectionFiltersKey !== filtersKey;
  // No cliente, o efetivo é o cruzamento com os filtrados: linha que saiu da
  // lista ou que o filtro (inclusive trocado por fora) esconde não conta. No
  // servidor, com filtro trocado por fora, o efetivo é vazio até o efeito limpar.
  const visibleIds =
    isClient && selectionConfig
      ? filteredIdsFor(state.filters)
      : staleOnServer
        ? new Set<string>()
        : null;
  const selection = useRowSelection({ selection: selectionConfig, visibleIds });

  useEffect(() => {
    if (!staleOnServer) return;
    selection.replace([]);
    setSelectionFiltersKey(filtersKey);
  }, [staleOnServer, filtersKey, selection]);
  const rowSelection: RowSelectionState = Object.fromEntries(
    selection.selectedIds.map((id) => [id, true]),
  );

  useEffect(() => {
    // `process.env.NODE_ENV` e não `import.meta.env.DEV`: o build da lib
    // trocaria o segundo por `false`; o primeiro fica para o bundler do
    // consumidor substituir.
    if (process.env.NODE_ENV === "production" || !isClient) return;
    const unknown = Object.keys(state.filters).filter((key) => !columnIds.has(key));
    if (unknown.length > 0) {
      console.warn(
        `DataTable (modo cliente): filtro sem coluna de mesmo id é ignorado: ${unknown.join(", ")}.`,
      );
    }
  }, [isClient, state.filters, columnIds]);

  // Página e ordem não mexem na seleção; filtro trocado pela tabela a poda.
  // Texto fora do painel entra com debounce: cada valor que assenta poda (digitar
  // e apagar não devolve o que saiu).
  const changeState = (next: TableState) => {
    // O mesmo estado num objeto novo não é troca: nada a avisar.
    if (sameState(state, next)) return;
    const nextKey = filtersSignature(next.filters);
    if (selection.mode && filtersKey !== nextKey) {
      const kept = isClient ? filteredIdsFor(next.filters) : new Set<string>();
      selection.replace(selection.selectedIds.filter((id) => kept.has(id)));
      setSelectionFiltersKey(nextKey);
    }
    setState(next);
  };

  const sorting = useMemo<SortingState>(
    () => (isClient && state.sort ? [{ id: state.sort.id, desc: state.sort.desc }] : []),
    [isClient, state.sort],
  );
  const columnFilters = useMemo<ColumnFiltersState>(
    () => activeFilters(state.filters, columnIds).map(([id, value]) => ({ id, value })),
    [state.filters, columnIds],
  );

  const table = useTable({
    features,
    columns: columnDefs,
    // O TanStack só lê a lista; o tipo dele pede um array mutável.
    data: items as R[],
    getRowId: (item, index) => getItemId(item, index),
    manualFiltering: !isClient,
    manualSorting: !isClient,
    manualPagination: !isClient,
    rowCount: isClient ? undefined : (total ?? items.length),
    autoResetPageIndex: false,
    // O clique alterna entre as duas direções e nunca tira a ordem: sem isso, a
    // coluna com ordem padrão decrescente "perdia" a ordem e o adaptador da URL
    // voltava ao padrão, sem inverter.
    enableSortingRemoval: false,
    // A seleção é do `useRowSelection`; o TanStack só a lê (linha e cabeçalho
    // marcados) a partir do conjunto efetivo.
    enableRowSelection: selection.mode !== null,
    enableMultiRowSelection: selection.mode === "multiple",
    state: {
      sorting,
      columnFilters,
      pagination: { pageIndex: state.page - 1, pageSize: state.pageSize },
      rowSelection,
    },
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
    if (outOfRange) setState({ ...state, page: pageCount });
  }, [outOfRange, pageCount, state, setState]);

  return {
    table,
    changeState,
    filteredCount,
    pageCount,
    outOfRange,
    selection,
    filteredIdsFor,
    visibleIds,
  };
}

/** O que o `useDataTableModel` devolve (o `table` do TanStack e os derivados). */
export interface DataTableModel<R extends RowData> {
  table: ReactTable<Features, R>;
  changeState: (next: TableState) => void;
  filteredCount: number;
  pageCount: number;
  outOfRange: boolean;
  /** A seleção; `selection.selectedIds` é o conjunto efetivo (barra e lote). */
  selection: RowSelection;
  filteredIdsFor: (filters: Record<string, unknown>) => ReadonlySet<string>;
  visibleIds: ReadonlySet<string> | null;
}
