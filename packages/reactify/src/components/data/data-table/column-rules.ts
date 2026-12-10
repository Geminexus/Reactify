import type { ColumnConfig } from "./columns";
import { isFieldSortable } from "../../../lib/collection";

// Regras derivadas da coluna, num lugar só para o cabeçalho (também a barra
// do cartão), as células e o esqueleto. Uso interno da `DataTable` (fora do
// `export *` da raiz, que exporta o `columns.tsx`).

/**
 * Se a coluna ordena. No cliente, a regra do motor de dados (a mesma que
 * decide se a ordem vinda de fora vale): sem `sortable`, ordena em `text`,
 * `number`, `date` e `status` e em `custom` com `accessor` ou `sort`. No
 * servidor, só com `sortable: true`: o backend decide o que ordena.
 */
export function isColumnSortable<R>(column: ColumnConfig<R>, mode: "client" | "server"): boolean {
  if (mode === "server") return column.sortable === true;
  return isFieldSortable(column);
}

/** O alinhamento da coluna: o `align` dela, ou `end` em número e `start` no resto. */
export function columnAlign<R>(column: ColumnConfig<R>): "start" | "center" | "end" {
  return column.align ?? (column.type === "number" ? "end" : "start");
}

/**
 * O alinhamento na tabela larga. No cartão (abaixo do `cardBelow`) tudo volta ao
 * início: o valor vem logo depois do rótulo.
 */
export const alignClass = {
  start: "",
  center: "text-center table-card:text-start",
  end: "text-end table-card:text-start",
} as const;
