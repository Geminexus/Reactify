import type { DataStateInput } from "./data-state";

// Interno: a `DataTable` e a `List` traduzem a `query` parcial e o `loading`
// do vocabulário no estado que o `QueryState` lê. Fora do `src/index.ts`.

/**
 * DataTable e List: `query` parcial + `loading` do vocabulário + os itens.
 *
 * O `status` padrão é `"success"`. `loading` sem dado vira `"pending"` (o
 * esqueleto); com dado, `isFetching: true` (a barra de "atualizando"). O
 * `status` `"error"` vence o `loading`. Fora do sucesso, sem dado, `data` sai
 * `undefined`: o erro sem itens mostra a tela de erro, não a lista vazia.
 */
export function resolveDataState<T>(args: {
  query?: Partial<Omit<DataStateInput<unknown>, "data">>;
  loading?: boolean;
  data: T;
  hasData: boolean;
}): DataStateInput<T> {
  const { query, loading = false, data, hasData } = args;
  let status = query?.status ?? "success";
  let isFetching = query?.isFetching ?? false;
  if (loading && status !== "error") {
    if (hasData) isFetching = true;
    else status = "pending";
  }
  return {
    ...query,
    status,
    isFetching,
    data: status === "success" || hasData ? data : undefined,
  };
}
