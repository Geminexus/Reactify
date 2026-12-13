/** Fase de uma busca de dados: carregando, falhou ou carregou. */
export type DataStatus = "pending" | "error" | "success";

/**
 * Estado de uma busca de dados em valores simples, sem depender da biblioteca
 * que busca. List, DataTable e QueryState o recebem; o app adapta a query dele
 * a este formato.
 */
export interface DataState<T> {
  status: DataStatus;
  data: T | undefined;
  /** O erro como veio; o kit só lê `status`/`problem.status` e `detail`/`problem.detail`. */
  error: unknown;
  /** Nova busca em andamento (com ou sem dado em tela). */
  isFetching: boolean;
  /** O dado em tela é o de antes, à espera do novo (`placeholderData`). */
  isPlaceholderData?: boolean;
  refetch: () => void;
}

/**
 * O mínimo que o kit lê de uma busca. O resultado do TanStack Query já serve,
 * sem adaptador; para outra biblioteca, mapeie estes campos.
 */
export interface DataStateInput<T> {
  status: DataStatus;
  /**
   * O dado; aceita `undefined` explícito (o `data: T | undefined` do
   * `useQuery` com `exactOptionalPropertyTypes`).
   */
  data?: T | undefined;
  /** O erro como veio; o kit só lê `status`/`problem.status` e `detail`/`problem.detail`. */
  error?: unknown;
  /** Nova busca em andamento (com ou sem dado em tela). Padrão: `false`. */
  isFetching?: boolean | undefined;
  /**
   * O dado em tela é o de antes, mantido enquanto o novo chega (o
   * `placeholderData: keepPreviousData` do TanStack Query). O conteúdo leva
   * `data-placeholder`; a marca "Atualizando" segue por cima, sem empurrar nada.
   */
  isPlaceholderData?: boolean | undefined;
  /** Sem ele, o erro não oferece "Tentar de novo". */
  refetch?: (() => unknown) | undefined;
}
