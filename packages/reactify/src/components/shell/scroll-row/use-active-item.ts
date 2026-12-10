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
  /** Muda quando os itens mudam: refaz a busca do ativo. */
  contentKey: string;
  reveal: ScrollRegion["reveal"];
  /** `center` com `centerActive`; senão, `nearest`. */
  align: "nearest" | "center";
}

/**
 * O item ativo da `ScrollRow` entra à vista: o marcado ou, sem seleção, o que
 * tem o link da página atual (`aria-current`), achado pela rota sem id do
 * app. Na montagem, sem animação; a cada troca, suave; quando a largura da
 * viewport muda (só a largura: a rolagem manual não é desfeita), sem
 * animação. Em dev, avisa o item marcado sem estado anunciado.
 *
 * Interno da `ScrollRow`.
 */
export function useActiveItem(options: ActiveItemOptions) {
  const { viewport, list, selectable, selectedIndex, contentKey, reveal, align } = options;

  // O `contentKey` refaz a busca quando os itens mudam.
  const findActive = useCallback((): Element | undefined => {
    if (!list) return undefined;
    const items = Array.from(list.children);
    if (selectable) return selectedIndex >= 0 ? items[selectedIndex] : undefined;
    return items.find((item) => item.querySelector(CURRENT_LINK) !== null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, selectable, selectedIndex, contentKey]);

  const revealedOnce = useRef(false);
  useLayoutEffect(() => {
    if (!viewport || !list) return;
    const active = findActive();
    if (active) reveal(active, { align, instant: !revealedOnce.current });
    revealedOnce.current = true;
  }, [viewport, list, findActive, reveal, align]);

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
    if (!selectable) return;
    const active = findActive();
    if (active && active.querySelector(ANNOUNCED_STATE) === null) {
      warnOnce(
        "ScrollRow: o item marcado não tem estado anunciado (aria-pressed, aria-selected, " +
          "aria-current ou aria-checked). Passe `selected` ao `Chip` ou `aria-current` ao link.",
      );
    }
  });
}
