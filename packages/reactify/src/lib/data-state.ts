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
  refetch: () => void;
}
