import { tableParts } from "../components/data/data-table/lazy-table-parts";

/**
 * Baixa os recursos opcionais da `DataTable` (seleção, menus, paginação) antes
 * dos testes: com eles carregados, a tabela monta sem `fallback` e o `getBy`
 * logo depois do `render` acha a caixa, o menu e a paginação.
 */
export async function preloadTableParts(): Promise<void> {
  await Promise.all(tableParts.map((part) => part.preload()));
}
