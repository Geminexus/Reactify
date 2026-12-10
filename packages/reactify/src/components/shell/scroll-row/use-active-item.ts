import { useCallback, useEffect, useLayoutEffect, useRef } from "react";

import { warnOnce } from "../../../lib/dev-warning";
import { observeResize } from "../../../lib/resize-store";
import type { ScrollRegion } from "../../../lib/use-scroll-region";
import { ANNOUNCED_STATE, CURRENT_LINK } from "./scroll-row-item";

export interface ActiveItemOptions {
  viewport: HTMLElement | null;
  list: HTMLElement | null;
  /** A fileira tem seleção (algum `ScrollRowItem` com `value`). */
  selectable: boolean;
  /** O índice do item marcado (-1: nenhum). */
  selectedIndex: number;
  reveal: ScrollRegion["reveal"];
  /** `center` com `centerActive`; senão, `nearest`. */
  align: "nearest" | "center";
  /** A fileira estoura (tem o que rolar): sem estouro, não há o que revelar. */
  overflows: boolean;
}

/**
 * O item ativo da `ScrollRow` entra à vista: o marcado ou, sem seleção, o que
 * tem o link da página atual (`aria-current`), achado pela rota sem id do
 * app. Só rola quando o ativo muda (outro elemento): `instant` na primeira
 * vez que há ativo, suave depois. Mudar os itens sem mudar o ativo (carregar
 * mais, filtrar) não rola: a rolagem manual não é desfeita. Quando a largura
 * da viewport muda (só a largura), o ativo volta à vista, sem animação. O
 * estouro que chega depois (a fonte ou a imagem que alargam os itens) conta
 * como a primeira vez: o ativo entra à vista sem animação. Em dev, avisa o
 * item marcado sem estado anunciado.
 *
 * Interno da `ScrollRow`.
 */
export function useActiveItem(options: ActiveItemOptions) {
  const { viewport, list, selectable, selectedIndex, reveal, align, overflows } = options;

  // Lê o DOM do commit: o `aria-current` muda sem mudar nenhuma prop da fileira.
  const findActive = useCallback((): Element | undefined => {
    if (!list) return undefined;
    const items = Array.from(list.children);
    if (selectable) return selectedIndex >= 0 ? items[selectedIndex] : undefined;
    return items.find((item) => item.querySelector(CURRENT_LINK) !== null);
  }, [list, selectable, selectedIndex]);

  // A cada commit, compara o ativo com o anterior (pelo elemento): o mesmo
  // `li` com itens novos em volta não rola. Sem estouro, nada é gravado: o
  // ativo ainda não revelado entra à vista quando o estouro chegar.
  const previous = useRef<Element | null>(null);
  const hadActive = useRef(false);
  useLayoutEffect(() => {
    if (!viewport || !list || !overflows) return;
    const active = findActive() ?? null;
    if (active === previous.current) return;
    previous.current = active;
    if (!active) return;
    reveal(active, { align, instant: !hadActive.current });
    hadActive.current = true;
  });

  useEffect(() => {
    if (!viewport) return;
    let width: number | undefined;
    return observeResize(viewport, (entry) => {
      const next = entry.contentRect.width;
      const changed = width !== undefined && width !== next;
      width = next;
      if (!changed) return;
      const active = findActive();
      if (active) reveal(active, { align, instant: true });
    });
  }, [viewport, findActive, reveal, align]);

  // O item marcado sem estado anunciado: o leitor de tela não saberia qual é.
  useEffect(() => {
    if (process.env.NODE_ENV === "production" || !selectable) return;
    const active = findActive();
    if (active && active.querySelector(ANNOUNCED_STATE) === null) {
      warnOnce(
        "ScrollRow: o item marcado não tem estado anunciado (aria-pressed, aria-selected, " +
          "aria-current ou aria-checked). Passe `selected` ao `Chip` ou `aria-current` ao link.",
      );
    }
  });
}
