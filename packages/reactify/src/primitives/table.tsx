"use client";

// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/table.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Sem ajuste: só reexporta.
import { Table as ShadcnTable } from "../vendor/shadcn/table";

/**
 * Primitivo: tabela HTML com o estilo do kit (`TableHeader`, `TableBody`,
 * `TableRow`, `TableHead`, `TableCell`, `TableFooter`, `TableCaption`). Para
 * dados, prefira a `DataTable` (`components/data/data-table`): ordenação,
 * filtros, seleção, paginação, carga e cartões no celular. Use o primitivo
 * para uma tabela estática pequena.
 */
export const Table = ShadcnTable;

export {
  TableHeader,
  TableBody,
  TableFooter,
  TableHead,
  TableRow,
  TableCell,
  TableCaption,
} from "../vendor/shadcn/table";
