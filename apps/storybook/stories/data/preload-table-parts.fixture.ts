// Loader das stories que clicam nos recursos opcionais da `DataTable`
// (seleção, menus, paginação, filtros), que chegam por `import()`. Com a
// máquina carregada, o primeiro `import()` passava do prazo do `findBy` e a
// story falhava sem defeito na peça. Baixados antes do render, como no
// `beforeAll` dos testes unitários (`src/test/preload-table-parts.ts`), a
// tabela monta sem `fallback`. Só para a bancada.
import { tableParts } from "@geminexus/reactify/components/data/data-table/lazy-table-parts";

export async function preloadTableParts(): Promise<Record<string, never>> {
  await Promise.all([
    import("@geminexus/reactify/components/data/table-filters"),
    ...tableParts.map((part) => part.preload()),
  ]);
  return {};
}
