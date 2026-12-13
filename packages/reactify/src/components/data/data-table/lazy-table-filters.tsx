import { lazy } from "react";

/**
 * Os filtros da tabela, baixados só quando ela tem filtro. Eles puxam o
 * registro de campos inteiro (calendário, máscaras, datas), peso que a tabela
 * sem filtro não deve pagar no pacote do app.
 */
export const LazyTableFilters = lazy(() =>
  import("../table-filters").then((module) => ({ default: module.TableFilters })),
);
