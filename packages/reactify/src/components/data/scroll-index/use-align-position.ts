import { useEffect, useRef } from "react";

import { useShellState } from "../../../lib/shell-geometry";
import { resolveScroller, scrollerTop } from "../list/list-anchor";
import { INDEX_POSITION_ATTR } from "./scroll-index-logic";

/**
 * Leva o item da posição pedida para logo abaixo da faixa do topo (`inset`):
 * na hora, se ele já está desenhado, ou assim que aparecer (a página da
 * seção carregada sob demanda pelo `onJump`). Devolve a função do salto.
 */
export function useAlignPosition(
  root: HTMLElement | null,
  inset: number,
  scrollRoot: Element | null | undefined,
): (position: number) => void {
  const { scroller: shellScroller } = useShellState();
  const target = useRef<number | undefined>(undefined);
  const tryAlign = useRef<() => void>(() => {});
  useEffect(() => {
    if (root === null) return;
    tryAlign.current = () => {
      const wanted = target.current;
      if (wanted === undefined) return;
      const mark = root.querySelector(`[${INDEX_POSITION_ATTR}="${wanted}"]`);
      if (mark === null) return;
      const scroller = resolveScroller(root, scrollRoot, shellScroller);
      scroller.scrollTop += mark.getBoundingClientRect().top - (scrollerTop(scroller) + inset);
      target.current = undefined;
    };
    // O item novo pode chegar uma renderização depois: o observer vê o DOM.
    const observer = new MutationObserver(() => tryAlign.current());
    observer.observe(root, { childList: true, subtree: true });
    return () => observer.disconnect();
  }, [root, inset, scrollRoot, shellScroller]);
  return (position) => {
    target.current = position;
    tryAlign.current();
  };
}
