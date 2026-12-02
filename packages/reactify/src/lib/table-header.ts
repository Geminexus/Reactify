/**
 * Cabeçalho de tabela do kit, num lugar só: a `DataTable` (`HeaderCell`) e o
 * esqueleto da tabela (`Skeleton preset="table"`) desenham a mesma célula, e
 * o esqueleto não depende da tabela para isso.
 */

/** Célula do cabeçalho: 40px de altura (`h-10`), rótulo meta em caixa alta. */
export const tableHeaderCellClass =
  "h-10 px-3 text-left text-meta font-semibold tracking-wide whitespace-nowrap text-muted-foreground uppercase";

/**
 * Topo da linha logo abaixo do cabeçalho: os mesmos 40px do `h-10` acima. É
 * onde a barra da recarga da `DataTable` se apoia; trocar a altura do
 * cabeçalho pede trocar as duas classes juntas.
 */
export const tableHeaderBottomClass = "top-10";
