import type { RowData } from "@tanstack/react-table";

import type { DataStateInput } from "../../../lib/data-state";
import { warnOnce } from "../../../lib/dev-warning";
import { resolveDataState } from "../../../lib/resolve-data-state";

// De onde a `DataTable` lê a busca dos itens (a `query` resolvida com o
// `loading`) e o id de cada item. O estado da tabela é do `useCollection`. Uso
// interno.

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
  query,
  loading,
  getItemId,
}: {
  items: readonly R[];
  query?: Partial<Omit<DataStateInput<unknown>, "data">>;
  loading?: boolean;
  getItemId?: (item: R) => string;
}) {
  return {
    query: resolveDataState({ query, loading, data: items, hasData: items.length > 0 }),
    /** O `index` é a posição do item em `items` (o id padrão cai nela quando falta `id`). */
    getItemId: (getItemId ?? defaultItemId) as (item: R, index: number) => string,
  };
}
