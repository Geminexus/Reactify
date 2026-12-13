import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { useShellState } from "../../../lib/shell-geometry";
import { resolveScroller, scrollerTop } from "../list/list-anchor";
import { topPosition } from "./scroll-index-logic";

/** Quanto abaixo da faixa do topo o começo da lista ainda conta como "entrou". */
const ENTER_MARGIN = 48;

export interface IndexPosition {
  /** A posição do item no topo da área visível (`data-index-pos`). */
  position: number | undefined;
  /** A lista está rolando (volta a `false` um pouco depois de parar). */
  scrolling: boolean;
  /** O começo da lista chegou à faixa do topo (a lista enche a área visível). */
  entered: boolean;
  /** Conta como uma rolagem (o toque na faixa a mostra como a rolagem). */
  wake: () => void;
}

/**
 * Acompanha o item no topo da área visível em `root` (as marcas
 * `data-index-pos`) enquanto o rolador rola, abaixo de uma faixa de `inset`
 * px (uma barra fixa). Lê uma vez por quadro; `version` (os itens) lê de
 * novo quando a lista muda sem rolagem.
 */
export function useIndexPosition(
  root: HTMLElement | null,
  options: { inset: number; hideDelay: number; scrollRoot: Element | null | undefined },
  version: unknown,
): IndexPosition {
  const { inset, hideDelay, scrollRoot } = options;
  const { scroller: shellScroller } = useShellState();
  const [position, setPosition] = useState<number | undefined>();
  const [entered, setEntered] = useState(false);
  const [scrolling, setScrolling] = useState(false);
  // O prazo do "parado" mora fora da leitura: itens novos não o cancelam.
  const still = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const wakeRef = useRef(() => {});
  useLayoutEffect(() => {
    wakeRef.current = () => {
      setScrolling(true);
      clearTimeout(still.current);
      still.current = setTimeout(() => setScrolling(false), hideDelay);
    };
  });
  useEffect(() => () => clearTimeout(still.current), []);

  useEffect(() => {
    if (root === null) return;
    const scroller = resolveScroller(root, scrollRoot, shellScroller);
    let frame = 0;
    const read = () => {
      frame = 0;
      const line = scrollerTop(scroller) + inset;
      setPosition(topPosition(root, line));
      setEntered(root.getBoundingClientRect().top <= line + ENTER_MARGIN);
    };
    const onScroll = () => {
      wakeRef.current();
      if (frame === 0) frame = requestAnimationFrame(read);
    };
    read();
    const target = scroller === root.ownerDocument.scrollingElement ? root.ownerDocument : scroller;
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      target.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
    };
  }, [root, inset, scrollRoot, shellScroller, version]);
  return { position, scrolling, entered, wake: () => wakeRef.current() };
}
