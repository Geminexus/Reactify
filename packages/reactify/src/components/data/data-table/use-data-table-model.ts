import { useEffect, useMemo, useState } from "react";
import {
  functionalUpdate,
  rowSelectionFeature,
  rowSortingFeature,
  tableFeatures,
  useTable,
  type ColumnDef,
  type ReactTable,
  type RowData,
  type RowSelectionState,
  type SortingState,
} from "@tanstack/react-table";

import { cellValue, type ColumnConfig } from "./columns";
import { isColumnSortable } from "./column-rules";
import type { DataTableSelection, TableState } from "./data-table";
import { useRowSelection, type RowSelection } from "./use-row-selection";
import {
  filterItems,
  filtersSignature,
  knownFilters,
  sameCollectionState,
  searchItems,
  type QueryContext,
} from "../../../lib/collection";
import type { CollectionResult } from "../../../lib/use-collection";
import { warnOnce } from "../../../lib/dev-warning";

// Os recursos da tabela, com tipo escrito a partir do `@tanstack/react-table`.
// Inferido, o `.d.ts` citaria `import("@tanstack/table-core")`, pacote que o
// kit não declara (chega só como dependência do react-table).
type Features = {
  rowSortingFeature: typeof rowSortingFeature;
  rowSelectionFeature: typeof rowSelectionFeature;
};

// O TanStack só desenha: a ordem, o filtro, a busca e a página saem do motor de
// dados (`useCollection`), e a tabela recebe a página pronta, nos dois modos. A
// ordem do TanStack fica só para o cabeçalho (estado e alternância do clique).
const features: Features = tableFeatures({ rowSortingFeature, rowSelectionFeature });

function toColumnDef<R extends RowData>(
  column: ColumnConfig<R>,
  mode: "client" | "server",
): ColumnDef<Features, R, unknown> {
  return {
    id: column.id,
    accessorFn: (row: R) => cellValue(column, row),
    // No cliente, a regra do motor: a ordem que ele aplica é a que o cabeçalho oferece.
    enableSorting: isColumnSortable(column, mode),
  } as ColumnDef<Features, R, unknown>;
}

/**
 * O modelo da `DataTable` sobre o TanStack Table, a partir do estado e da
 * página do motor de dados (`collection`): colunas, ordem do cabeçalho e
 * seleção.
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
  collection,
  context,
  getItemId,
  selection: selectionConfig,
}: {
  mode: "client" | "server";
  items: readonly R[];
  columns: readonly ColumnConfig<R>[];
  /** O motor: o estado (controlado ou não), a página e os filtrados. */
  collection: CollectionResult<R>;
  /** O mesmo contexto do motor, para podar a seleção com os filtros que vão valer. */
  context: QueryContext<R>;
  /** O `index` é a posição em `items` (o id padrão cai nela quando falta `id`). */
  getItemId: (item: R, index: number) => string;
  selection: DataTableSelection<R> | undefined;
}): DataTableModel<R> {
  const isClient = mode === "client";
  const { state, setState } = collection;
  const isSelectable = selectionConfig?.isSelectable;
  // "Selecionar os N" só no cliente: no servidor a tabela só conhece a página.
  const wantsFiltered = selectionConfig?.strategy === "filtered";
  const filteredStrategy = wantsFiltered && isClient;
  useEffect(() => {
    if (wantsFiltered && !isClient) {
      warnOnce(
        'DataTable: `selection.strategy: "filtered"` só vale no modo `client`; no `server` a tabela não conhece os ids das outras páginas e marca só a página. Tire a opção ou marque os demais pelo app.',
      );
    }
  }, [wantsFiltered, isClient]);

  const columnDefs = useMemo(
    () => columns.filter((column) => column.type !== "actions").map((c) => toColumnDef(c, mode)),
    [columns, mode],
  );
  const columnIds = useMemo(() => new Set(columns.map((column) => column.id)), [columns]);
  // A posição de cada item na lista inteira: a página só tem uma fatia dela.
  const indexOf = useMemo(() => new Map(items.map((item, index) => [item, index])), [items]);
  const idOf = (item: R) => getItemId(item, indexOf.get(item) ?? 0);

  /**
   * Modo cliente: os ids de `items` que passam nos filtros e na busca do
   * estado dado, sem paginar (a mesma regra do motor). Serve para podar a
   * seleção com o que ainda vai valer.
   */
  const filteredIdsFor = (next: TableState): ReadonlySet<string> =>
    new Set(
      searchItems(
        // O mesmo corte do motor: filtro sem coluna nem `filter` não filtra.
        filterItems(items, knownFilters(next.filters, context.fields, context.filterBy), context),
        next.search,
        context,
      ).map(idOf),
    );
  // A assinatura dos filtros e da busca da última escrita na seleção. No
  // servidor, se eles mudaram por fora (URL, voltar), a seleção é de outra lista.
  const filtersKey = queryKey(state);
  const [selectionFiltersKey, setSelectionFiltersKey] = useState(filtersKey);
  const staleOnServer = !isClient && !!selectionConfig && selectionFiltersKey !== filtersKey;
  // No cliente, o efetivo é o cruzamento com os filtrados do motor: linha que
  // saiu da lista ou que o filtro (inclusive trocado por fora) esconde não
  // conta. No servidor, com filtro trocado por fora, o efetivo é vazio até o
  // efeito limpar.
  const filtered = collection.filtered;
  const visibleIds = useMemo(
    () =>
      isClient && selectionConfig
        ? new Set(filtered.map((item) => getItemId(item, indexOf.get(item) ?? 0)))
        : staleOnServer
          ? new Set<string>()
          : null,
    [isClient, selectionConfig, filtered, getItemId, indexOf, staleOnServer],
  );
  const selection = useRowSelection({ selection: selectionConfig, visibleIds });
  // Os filtrados que se marcam, do conjunto já memorizado pelo motor (sem refiltrar).
  const filteredSelectableIds = useMemo(
    () =>
      filteredStrategy
        ? filtered
            .filter((item) => !isSelectable || isSelectable(item))
            .map((item) => getItemId(item, indexOf.get(item) ?? 0))
        : [],
    [filteredStrategy, filtered, isSelectable, getItemId, indexOf],
  );

  useEffect(() => {
    if (!staleOnServer) return;
    selection.replace([]);
    setSelectionFiltersKey(filtersKey);
  }, [staleOnServer, filtersKey, selection]);
  const rowSelection: RowSelectionState = Object.fromEntries(
    selection.selectedIds.map((id) => [id, true]),
  );

  useIgnoredStateWarnings({ mode, state, columns, columnIds, filterBy: context.filterBy });

  // Página e ordem não mexem na seleção; filtro ou busca trocados pela tabela a
  // podam. Texto fora do painel entra com debounce: cada valor que assenta poda
  // (digitar e apagar não devolve o que saiu).
  const changeState = (next: TableState) => {
    // O mesmo estado num objeto novo não é troca: nada a avisar.
    if (sameCollectionState(state, next)) return;
    const nextKey = queryKey(next);
    if (selection.mode && filtersKey !== nextKey) {
      const kept = isClient ? filteredIdsFor(next) : new Set<string>();
      selection.replace(selection.selectedIds.filter((id) => kept.has(id)));
      setSelectionFiltersKey(nextKey);
    }
    setState(next);
  };

  // A ordem do estado nos dois modos (no servidor, a pedida ao backend; as
  // linhas ficam na ordem recebida), só por coluna que ordena: a ordem vinda de
  // fora (URL) por outra coluna não vale no motor e não aparece no cabeçalho.
  const sortId = state.sort?.id;
  const sortDesc = state.sort?.desc;
  const sorting = useMemo<SortingState>(() => {
    const column = columns.find((candidate) => candidate.id === sortId);
    return column && column.type !== "actions" && isColumnSortable(column, mode)
      ? [{ id: column.id, desc: !!sortDesc }]
      : [];
  }, [columns, mode, sortId, sortDesc]);

  const table = useTable({
    features,
    columns: columnDefs,
    // A página pronta do motor; o TanStack só a lê (o tipo dele pede um array mutável).
    data: collection.items,
    getRowId: (item) => idOf(item),
    manualSorting: true,
    // O clique alterna entre as duas direções e nunca tira a ordem: sem isso, a
    // coluna com ordem padrão decrescente "perdia" a ordem e o adaptador da URL
    // voltava ao padrão, sem inverter.
    enableSortingRemoval: false,
    // A seleção é do `useRowSelection`; o TanStack só a lê (linha e cabeçalho
    // marcados) a partir do conjunto efetivo.
    // A linha travada (`isSelectable`) fica fora do "marcar página" do cabeçalho.
    enableRowSelection:
      selection.mode !== null && isSelectable
        ? (row) => isSelectable(row.original)
        : selection.mode !== null,
    enableMultiRowSelection: selection.mode === "multiple",
    state: { sorting, rowSelection },
    onSortingChange: (updater) => {
      const [next] = functionalUpdate(updater, sorting);
      changeState({
        ...state,
        page: 1,
        sort: next ? { id: next.id, desc: next.desc } : undefined,
      });
    },
  });

  // O "Selecionar os N": com a página toda marcada, mais filtrados do que a
  // página e algum filtrado que se marca ainda de fora.
  const pageAllSelected = selection.mode === "multiple" && table.getIsAllPageRowsSelected();
  const missing =
    filteredStrategy && pageAllSelected && filtered.length > collection.items.length
      ? filteredSelectableIds.some((id) => !selection.isSelected(id))
      : false;
  const selectFiltered = missing
    ? {
        count: filteredSelectableIds.length,
        select: () => selection.setPage(filteredSelectableIds, true),
      }
    : null;

  return { table, changeState, selection, selectFiltered };
}

/**
 * Avisa em dev o que o estado pede e a tabela ignora: o filtro sem coluna nem
 * `filter` (no cliente) e a ordem por chave sem coluna ou por coluna que não
 * ordena no modo. Sem o aviso, a tabela fica na ordem e no corte de `items`
 * e nada na tela diz por quê.
 */
function useIgnoredStateWarnings<R>({
  mode,
  state,
  columns,
  columnIds,
  filterBy,
}: {
  mode: "client" | "server";
  state: TableState;
  columns: readonly ColumnConfig<R>[];
  columnIds: ReadonlySet<string>;
  filterBy: QueryContext<R>["filterBy"];
}) {
  const isClient = mode === "client";
  useEffect(() => {
    if (!isClient) return;
    const unknown = Object.keys(state.filters).filter(
      (key) => !columnIds.has(key) && !filterBy?.[key],
    );
    if (unknown.length > 0) {
      warnOnce(
        `DataTable (modo cliente): filtro sem coluna de mesmo id nem \`filter\` no campo é ignorado: ${unknown.join(", ")}. Use o \`id\` de uma coluna ou dê um \`filter\` ao campo em \`filterFields\`.`,
      );
    }
  }, [isClient, state.filters, columnIds, filterBy]);

  const sortKey = state.sort?.id;
  useEffect(() => {
    if (sortKey === undefined) return;
    const column = columns.find((candidate) => candidate.id === sortKey);
    if (!column) {
      warnOnce(
        `DataTable: a ordem por \`${sortKey}\` é ignorada, sem coluna com esse \`id\`. Use o \`id\` de uma coluna que ordena em \`state.sort\`.`,
      );
    } else if (column.type === "actions" || !isColumnSortable(column, mode)) {
      const fix =
        mode === "server"
          ? "No modo `server`, ponha `sortable: true` na coluna"
          : "Tire o `sortable: false` da coluna (ou dê a ela `accessor` ou `sort`)";
      warnOnce(
        `DataTable: a ordem por \`${sortKey}\` é ignorada, a coluna não ordena. ${fix}, ou ordene por outra coluna.`,
      );
    }
  }, [sortKey, columns, mode]);
}

/** Filtros e busca numa chave só: o que decide quais linhas a seleção pode ter. */
function queryKey(state: TableState): string {
  return JSON.stringify([filtersSignature(state.filters), state.search?.trim() ?? ""]);
}

/** O que o `useDataTableModel` devolve (o `table` do TanStack e os derivados). */
export interface DataTableModel<R extends RowData> {
  table: ReactTable<Features, R>;
  changeState: (next: TableState) => void;
  /** A seleção; `selection.selectedIds` é o conjunto efetivo (barra e lote). */
  selection: RowSelection;
  /**
   * O "Selecionar os N" do resumo (`strategy: "filtered"`, só no cliente):
   * quantos filtrados se marcam e a ação que marca todos; `null` quando não cabe.
   */
  selectFiltered: SelectFiltered | null;
}

/** O "Selecionar os N" do resumo da `DataTable`. */
export interface SelectFiltered {
  count: number;
  select: () => void;
}
