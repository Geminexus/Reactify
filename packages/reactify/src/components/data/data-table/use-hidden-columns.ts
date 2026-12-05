import { useMemo } from "react";

import type { ColumnConfig } from "./columns";
import { nameColumnOf } from "./table-view";
import { useControllableState } from "../../../lib/use-controllable-state";
import { warnOnce } from "../../../lib/dev-warning";

// A lista vazia de sempre: um array novo a cada render seria troca de valor.
const none: readonly string[] = [];

/**
 * As colunas escondidas da `DataTable`, controladas (`hiddenColumns`) ou não
 * (`defaultHiddenColumns`). Quando a linha abre (`opens`), a coluna do nome
 * não se esconde: se o app a esconder, avisa em dev e ela fica à vista.
 * Devolve o conjunto efetivo e a troca que o menu "Colunas" chama.
 */
export function useHiddenColumns<R>({
  columns,
  hiddenColumns,
  defaultHiddenColumns,
  onHiddenColumnsChange,
  opens,
}: {
  columns: readonly ColumnConfig<R>[];
  hiddenColumns?: readonly string[];
  defaultHiddenColumns?: readonly string[];
  onHiddenColumnsChange?: (ids: string[]) => void;
  /** A linha abre (`itemHref` ou `onItemClick`). */
  opens: boolean;
}): { hidden: ReadonlySet<string>; setHidden: (next: ReadonlySet<string>) => void } {
  const [ids, setIds] = useControllableState<readonly string[]>({
    value: hiddenColumns,
    defaultValue: defaultHiddenColumns ?? none,
    onChange: (next) => onHiddenColumnsChange?.([...next]),
    name: "DataTable.hiddenColumns",
  });
  // Quando a linha abre, a coluna do nome leva o nome e o link.
  const lockedId = opens ? nameColumnOf(columns)?.id : undefined;
  if (lockedId !== undefined && ids.includes(lockedId)) {
    warnOnce(
      `DataTable: a coluna do nome ("${lockedId}") não se esconde com \`itemHref\` ou \`onItemClick\`: é nela que a linha mostra o nome e abre o item. Tire "${lockedId}" de \`hiddenColumns\` (ou \`defaultHiddenColumns\`); ela continua à vista.`,
    );
  }
  const hidden = useMemo<ReadonlySet<string>>(
    () => new Set(ids.filter((id) => id !== lockedId)),
    [ids, lockedId],
  );
  // O menu devolve um conjunto: vira a lista na ordem das colunas, e a mesma
  // lista não é troca (o `Object.is` do estado não compara conteúdo).
  const setHidden = (next: ReadonlySet<string>) => {
    const nextIds = columns.filter((column) => next.has(column.id)).map((column) => column.id);
    if (nextIds.length === ids.length && nextIds.every((id, index) => id === ids[index])) return;
    setIds(nextIds);
  };
  return { hidden, setHidden };
}
