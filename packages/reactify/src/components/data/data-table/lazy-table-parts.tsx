import { Suspense, type ComponentProps } from "react";

import { Button } from "../../actions/button/button";
import { visibleActions } from "../../actions/action-menu/action-config";
import type { ActionMenu } from "../../actions/action-menu/action-menu";
import type { Pagination } from "../../navigation/pagination/pagination";
import type { Progress } from "../../feedback/progress/progress";
import type { BulkBar } from "./bulk-bar";
import type { ColumnMenu } from "./column-menu";
import type { PageSizeSelect } from "./page-size-select";
import type { SelectAllCheckbox, SelectionInput } from "./selection-input";
import { lazyPart } from "../../../lib/lazy-part";
import { useKit } from "../../../lib/kit-provider";

// Os recursos opcionais da `DataTable` chegam por `import()`: a tabela que não
// liga seleção, ações, menu de colunas ou paginação não os leva no pacote
// inicial. Cada `fallback` ocupa o lugar da peça para a linha não saltar.

export const selectionPart = lazyPart(() =>
  import("./selection-input").then((module) => module.SelectionInput),
);
export const selectAllPart = lazyPart(() =>
  import("./selection-input").then((module) => module.SelectAllCheckbox),
);
// Os genéricos (`ColumnMenu<R>`) voltam pelo `typeof`: o `lazy` os apaga.
export const columnMenuPart = lazyPart(() =>
  import("./column-menu").then((module) => module.ColumnMenu),
) as unknown as typeof ColumnMenu & { preload: () => Promise<unknown> };
export const actionMenuPart = lazyPart(() =>
  import("../../actions/action-menu/action-menu").then((module) => module.ActionMenu),
);
export const bulkBarPart = lazyPart(() => import("./bulk-bar").then((module) => module.BulkBar));
export const pageSizePart = lazyPart(() =>
  import("./page-size-select").then((module) => module.PageSizeSelect),
);
export const paginationPart = lazyPart(() =>
  import("../../navigation/pagination/pagination").then((module) => module.Pagination),
);
export const progressPart = lazyPart(() =>
  import("../../feedback/progress/progress").then((module) => module.Progress),
);

/** Todos os recursos opcionais, para quem quer a tabela sem `fallback` (testes). */
export const tableParts = [
  selectionPart,
  selectAllPart,
  columnMenuPart,
  actionMenuPart,
  bulkBarPart,
  pageSizePart,
  paginationPart,
  progressPart,
];

/** A caixa (ou o radio) da linha; até chegar, o vão de 16px dela. */
export function LazySelectionInput(props: ComponentProps<typeof SelectionInput>) {
  const Part = selectionPart;
  return (
    <Suspense fallback={<span aria-hidden className="block size-4" />}>
      <Part {...props} />
    </Suspense>
  );
}

/** A caixa do "marcar a página"; até chegar, o vão de 16px dela. */
export function LazySelectAllCheckbox(props: ComponentProps<typeof SelectAllCheckbox>) {
  const Part = selectAllPart;
  return (
    <Suspense fallback={<span aria-hidden className="size-4 shrink-0" />}>
      <Part {...props} />
    </Suspense>
  );
}

/** O botão "Colunas" à vista desde já; o menu chega com o módulo. */
export function LazyColumnMenu<R>(props: ComponentProps<typeof ColumnMenu<R>>) {
  const { messages, icons } = useKit();
  const Part = columnMenuPart;
  const trigger = (
    <Button variant="text" color="neutral" size="sm" className="table-card:min-h-11">
      {icons.columns}
      {messages.columns}
    </Button>
  );
  return (
    <Suspense fallback={trigger}>
      <Part {...props} />
    </Suspense>
  );
}

/**
 * O menu de ações da linha. Até chegar, o mesmo botão de reticências, para a
 * linha não mudar de altura nem a coluna de largura.
 */
export function LazyActionMenu(props: ComponentProps<typeof ActionMenu>) {
  const { messages, icons } = useKit();
  const Part = actionMenuPart;
  const fallback =
    visibleActions(props.actions).length === 0 ? null : (
      <Button
        variant={props.variant ?? "text"}
        color={props.color ?? "neutral"}
        size="icon"
        rounded={props.rounded}
        className={props.className}
        tabIndex={-1}
        aria-label={props.label ?? messages.moreActions}
      >
        {icons.more}
      </Button>
    );
  return (
    <Suspense fallback={fallback}>
      <Part {...props} />
    </Suspense>
  );
}

/** A faixa de lote: aparece quando a pessoa marca, e pode chegar logo depois. */
export function LazyBulkBar(props: ComponentProps<typeof BulkBar>) {
  const Part = bulkBarPart;
  return (
    <Suspense fallback={null}>
      <Part {...props} />
    </Suspense>
  );
}

/** O seletor de itens por página; até chegar, o vão do gatilho. */
export function LazyPageSizeSelect(props: ComponentProps<typeof PageSizeSelect>) {
  const Part = pageSizePart;
  return (
    <Suspense fallback={<span aria-hidden className="block h-9 w-16 table-card:min-h-11" />}>
      <Part {...props} />
    </Suspense>
  );
}

/** A paginação do rodapé, só com mais de uma página (com uma, ela não desenha nada). */
export function LazyPagination(props: ComponentProps<typeof Pagination>) {
  const Part = paginationPart;
  if (props.pageCount <= 1) return null;
  return (
    <Suspense fallback={null}>
      <Part {...props} />
    </Suspense>
  );
}

/**
 * A barra da recarga (`isFetching`): solta sobre o fio do cabeçalho, em
 * posição absoluta, pode chegar depois sem mover nada.
 */
export function LazyProgress(props: ComponentProps<typeof Progress>) {
  const Part = progressPart;
  return (
    <Suspense fallback={null}>
      <Part {...props} />
    </Suspense>
  );
}
