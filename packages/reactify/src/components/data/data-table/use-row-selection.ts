import type { DataTableSelection } from "./data-table";
import { useControllableState } from "../../../lib/use-controllable-state";

// A seleção de linhas da `DataTable`: os ids marcados, guardados aqui ou no
// app (controlada), e o conjunto efetivo que a tabela mostra e entrega às
// ações em lote. Uso interno da tabela.

/** O que o `useRowSelection` devolve; `mode` nulo quando a tabela não seleciona. */
export interface RowSelection {
  mode: "single" | "multiple" | null;
  /**
   * O conjunto efetivo: no modo cliente, os marcados que ainda passam nos
   * filtros (e estão em `items`); no servidor, os marcados. É o que a barra
   * conta e o que `bulkActions` recebe.
   */
  selectedIds: string[];
  isSelected: (id: string) => boolean;
  /** `single`: marca só esta, ou desmarca se já era ela; `multiple`: alterna. */
  toggle: (id: string) => void;
  /**
   * Cabeçalho do `multiple`: soma ou tira as linhas dadas (as da página que se
   * marcam), sem mexer nas outras. Serve também ao "Selecionar os N".
   */
  setPage: (pageIds: string[], checked: boolean) => void;
  /** Troca o conjunto inteiro (poda dos filtros e "Limpar"). */
  replace: (ids: string[]) => void;
}

/**
 * A seleção a partir de `selection`: interna quando `selected` é `undefined`;
 * controlada, só chama `onSelectedChange` com os próximos ids (o que aparece
 * marcado é sempre o `selected` do app). Toda escrita parte do conjunto
 * efetivo, então um id escondido pelos filtros não volta numa marcação nova.
 */
export function useRowSelection({
  selection,
  visibleIds,
}: {
  selection: DataTableSelection<never> | undefined;
  /** Ids que passam nos filtros (modo cliente, sem paginar); `null` no servidor. */
  visibleIds: ReadonlySet<string> | null;
}): RowSelection {
  const onSelectedChange = selection?.onSelectedChange;
  const [stored, setStored] = useControllableState<readonly string[]>({
    value: selection?.selected,
    defaultValue: selection?.defaultSelected ?? [],
    // O `replace` só escreve arrays novos (`string[]`).
    onChange: onSelectedChange && ((ids) => onSelectedChange(ids as string[])),
    name: "DataTable.selection.selected",
  });
  const mode = selection ? (selection.mode ?? "multiple") : null;
  // Valor inválido falha explícito: a seleção única não escolhe por conta própria um dos ids.
  if (mode === "single" && stored.length > 1) {
    throw new Error(
      `DataTable: a seleção única (mode "single") recebeu ${stored.length} ids em selected; passe no máximo um.`,
    );
  }
  const selectedIds = visibleIds ? stored.filter((id) => visibleIds.has(id)) : [...stored];
  const selectedSet = new Set(selectedIds);

  const replace = (ids: string[]) => {
    // Mesmos ids na mesma ordem: nada a avisar (a poda de filtro chama sempre).
    if (ids.length === stored.length && ids.every((id, index) => id === stored[index])) return;
    setStored(ids);
  };

  return {
    mode,
    selectedIds,
    isSelected: (id) => selectedSet.has(id),
    toggle: (id) => {
      if (mode === "single") replace(selectedSet.has(id) ? [] : [id]);
      else
        replace(
          selectedSet.has(id) ? selectedIds.filter((item) => item !== id) : [...selectedIds, id],
        );
    },
    setPage: (pageIds, checked) => {
      const page = new Set(pageIds);
      replace(
        checked
          ? [...selectedIds, ...pageIds.filter((id) => !selectedSet.has(id))]
          : selectedIds.filter((id) => !page.has(id)),
      );
    },
    replace,
  };
}
