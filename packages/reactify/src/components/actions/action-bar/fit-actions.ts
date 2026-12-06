import type { ActionOverflow, ActionPriority } from "../action-menu/action-config";

/** Uma ação da barra para a conta do recolher: a largura natural do botão e o `overflow` já resolvido. */
export interface FitItem {
  id: string;
  /** Largura do botão, em px. */
  width: number;
  overflow: ActionOverflow;
  priority?: ActionPriority;
}

export interface FitOptions {
  /** As ações comuns visíveis, na ordem de `actions` (sem a primária). */
  items: ReadonlyArray<FitItem>;
  /** Largura que sobra para as ações (a barra menos o início e o vão), em px. */
  available: number;
  /** Largura da primária, em px; `0` sem primária. */
  primaryWidth: number;
  /** Largura do botão "Mais ações", em px. */
  menuWidth: number;
  /** O vão entre os botões, em px. */
  gap: number;
  /** O `overflowBelow` da barra: abaixo dele, só a primária e as `never` ficam. */
  collapseBelow: number | false;
}

export interface FitResult {
  /** Abaixo de `collapseBelow`: todas as `auto` foram para o menu. */
  collapsed: boolean;
  /** Os ids das `auto` que foram para o menu por falta de largura, na ordem original. */
  overflowed: string[];
}

// Sem `priority`, a ação recolhe antes de qualquer número.
const noPriority = 4;

/**
 * Quais ações `auto` vão para "Mais ações": tira uma por vez, a de menor
 * importância primeiro (`priority` maior, ou sem `priority`; no empate, a de
 * trás), até a linha caber. A conta inclui a primária, os vãos e o botão de
 * "Mais ações" quando ele aparece (alguma `always` ou alguma recolhida). As
 * `never` nunca saem, mesmo sem caber (a barra quebra linha). Pura: as
 * larguras são naturais e não dependem do resultado, então não oscila.
 */
export function fitActions({
  items,
  available,
  primaryWidth,
  menuWidth,
  gap,
  collapseBelow,
}: FitOptions): FitResult {
  if (collapseBelow === false) return { collapsed: false, overflowed: [] };
  const auto = items.filter((item) => item.overflow === "auto");
  if (available < collapseBelow) {
    return { collapsed: true, overflowed: auto.map((item) => item.id) };
  }

  const hasAlways = items.some((item) => item.overflow === "always");
  const hidden = new Set<string>();
  const needed = () => {
    const inline = items.filter((item) => item.overflow !== "always" && !hidden.has(item.id));
    const widths = inline.map((item) => item.width);
    if (primaryWidth > 0) widths.push(primaryWidth);
    if (hasAlways || hidden.size > 0) widths.push(menuWidth);
    const sum = widths.reduce((total, width) => total + width, 0);
    return sum + gap * Math.max(0, widths.length - 1);
  };

  // A ordem de saída: menos importante primeiro; no empate, a de trás.
  const order = auto
    .map((item, index) => ({ item, index }))
    .sort(
      (a, b) =>
        (b.item.priority ?? noPriority) - (a.item.priority ?? noPriority) || b.index - a.index,
    )
    .map(({ item }) => item.id);

  for (const id of order) {
    if (needed() <= available) break;
    hidden.add(id);
  }
  return {
    collapsed: false,
    overflowed: auto.filter((item) => hidden.has(item.id)).map((item) => item.id),
  };
}
