import { tableParts } from "../components/data/data-table/lazy-table-parts";
// Os módulos que as partes baixam por `import()`, aqui por importação estática:
// a transformação deles acontece ao carregar o arquivo de teste, fora do tempo
// do `beforeAll` (10 s), que estourava em processo frio com a máquina carregada.
// O `preload()` de cada parte só resolve o que já está na memória.
import "../components/actions/action-menu/action-menu";
import "../components/data/data-table/bulk-bar";
import "../components/data/data-table/column-menu";
import "../components/data/data-table/page-size-select";
import "../components/data/data-table/selection-input";
import "../components/feedback/progress/progress";
import "../components/navigation/pagination/pagination";

/**
 * Baixa os recursos opcionais da `DataTable` (seleção, menus, paginação) antes
 * dos testes: com eles carregados, a tabela monta sem `fallback` e o `getBy`
 * logo depois do `render` acha a caixa, o menu e a paginação.
 */
export async function preloadTableParts(): Promise<void> {
  await Promise.all(tableParts.map((part) => part.preload()));
}
