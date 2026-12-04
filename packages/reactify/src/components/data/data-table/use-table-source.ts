import type { RowData } from "@tanstack/react-table";

import type { TableState } from "./data-table";
import type { DataStateInput } from "../../../lib/data-state";
import { warnOnce } from "../../../lib/dev-warning";
import { resolveDataState } from "../../../lib/resolve-data-state";
import { useControllableState } from "../../../lib/use-controllable-state";

// De onde a `DataTable` lê o estado e a busca: o `TableState` (controlado ou
// não), a `query` resolvida com o `loading` e o id de cada item. Uso interno.

/**
 * Id padrão do item: `String(item.id)`. Sem `id` (uso sem tipo), avisa uma vez
 * e cai na posição do item na lista, que não sobrevive a reordenar a lista.
 */
function defaultItemId(item: unknown, index?: number): string {
  const id = (item as { id?: unknown } | null | undefined)?.id;
  if (typeof id === "string" || typeof id === "number") return String(id);
  warnOnce(
    "DataTable: o item não tem `id` (texto ou número). Passe `getItemId`, como `getItemId={(item) => item.sku}`, para dar a cada linha um id estável.",
  );
  return String(index ?? "");
}

export function useTableSource<R extends RowData>({
  items,
  state: value,
  defaultState,
  onStateChange,
  query,
  loading,
  getItemId,
  pageSizeOptions,
}: {
  items: readonly R[];
  state?: TableState;
  defaultState?: Partial<TableState>;
  onStateChange?: (state: TableState) => void;
  query?: Partial<Omit<DataStateInput<unknown>, "data">>;
  loading?: boolean;
  getItemId?: (item: R) => string;
  pageSizeOptions: readonly number[];
}) {
  // Sem `state`, a tabela guarda o estado: começa na página 1, com a primeira
  // opção de tamanho, sem filtros, e o `defaultState` por cima.
  const [state, setState] = useControllableState<TableState>({
    value,
    defaultValue: { page: 1, pageSize: pageSizeOptions[0], filters: {}, ...defaultState },
    onChange: onStateChange,
    name: "DataTable.state",
  });
  return {
    state,
    setState,
    query: resolveDataState({ query, loading, data: items, hasData: items.length > 0 }),
    getItemId: (getItemId ?? defaultItemId) as (item: R, index: number) => string,
  };
}
