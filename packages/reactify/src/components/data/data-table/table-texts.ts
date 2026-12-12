import type { ReactNode } from "react";

import { renderSlot, type Slots } from "../../../lib/customization";
import type { KitMessages } from "../../../lib/messages";
import { isEmptyFilter } from "../../../lib/collection";

/**
 * O que os slots de texto da `DataTable` recebem. `from` e `to` são o
 * intervalo da página (a partir de 1) e `total`, as linhas depois dos
 * filtros. `selected` é o conjunto efetivo da seleção (ver
 * `DataTableSelection`). `filters` conta as chaves de `state.filters` não
 * vazias, mais um com busca (`state.search`); o contador do botão de filtros do painel conta só as do painel, e
 * os dois números podem diferir.
 */
export interface TableTextVars {
  from: number;
  to: number;
  total: number;
  page: number;
  pageCount: number;
  selected: number;
  filters: number;
}

/** Os slots de texto da `DataTable`: o resumo do topo e o intervalo do rodapé. */
export type TableTextSlots = Slots<{ summary: TableTextVars; pageInfo: TableTextVars }>;

/** As variáveis dos textos a partir do estado da tabela. */
export function tableTextVars({
  state: { page, pageSize, filters, search },
  pageRowCount,
  total,
  pageCount,
  selected,
}: {
  state: { page: number; pageSize: number; filters: Record<string, unknown>; search?: string };
  /** Linhas na página atual. */
  pageRowCount: number;
  /** Linhas depois dos filtros. */
  total: number;
  pageCount: number;
  /** Tamanho do conjunto efetivo da seleção. */
  selected: number;
}): TableTextVars {
  const firstIndex = (page - 1) * pageSize;
  return {
    from: firstIndex + 1,
    to: firstIndex + pageRowCount,
    total,
    page,
    pageCount,
    selected,
    // A busca com texto conta como um filtro.
    filters:
      Object.values(filters).filter((value) => !isEmptyFilter(value)).length +
      (search?.trim() ? 1 : 0),
  };
}

/** Topo ("40 itens · 2 filtros") e rodapé ("1–10 de 40"), com os slots aplicados. */
export function tableTexts(
  slots: TableTextSlots | undefined,
  vars: TableTextVars,
  messages: KitMessages,
): { summary: ReactNode; pageInfo: ReactNode } {
  return {
    summary: renderSlot(slots?.summary, vars, () =>
      messages.tableSummary(vars.total, vars.filters),
    ),
    pageInfo: renderSlot(slots?.pageInfo, vars, () =>
      messages.pageRange(vars.from, vars.to, vars.total),
    ),
  };
}
