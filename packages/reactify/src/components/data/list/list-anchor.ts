import { useEffect, useLayoutEffect, useRef } from "react";

import { useShellState } from "../../../lib/shell-geometry";

/** O item no topo da área visível e onde ele estava. */
interface Held {
  node: Element;
  top: number;
  /** A rolagem de então: uma rolagem desde então (da pessoa, de um salto) não é desfeita. */
  scrollTop: number;
}

/**
 * O rolador da lista: o `scrollRoot` dado; sem ele, o `main` da casca quando
 * ele contém a lista; senão, o documento. A mesma regra do `useInView`.
 */
export function resolveScroller(
  list: Element,
  scrollRoot: Element | null | undefined,
  shellScroller: HTMLElement | null,
): Element {
  if (scrollRoot) return scrollRoot;
  if (shellScroller?.contains(list)) return shellScroller;
  return list.ownerDocument.scrollingElement ?? list.ownerDocument.documentElement;
}

/** O topo da área visível do rolador, na viewport (0 para o documento). */
export function scrollerTop(scroller: Element): number {
  const doc = scroller.ownerDocument;
  return scroller === doc.scrollingElement || scroller === doc.documentElement
    ? 0
    : scroller.getBoundingClientRect().top;
}

/**
 * O primeiro filho de `list` cujo fundo passa da linha `line` (y da
 * viewport): o item no topo da área visível. Os filhos estão em ordem no
 * DOM, então a busca binária acha.
 */
export function firstBelow(list: Element, line: number): Element | undefined {
  const items = list.children;
  let low = 0;
  let high = items.length - 1;
  let found: Element | undefined;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const item = items[middle];
    if (item.getBoundingClientRect().bottom > line + 1) {
      found = item;
      high = middle - 1;
    } else low = middle + 1;
  }
  return found;
}

/**
 * Segura o item do topo da área visível quando a lista muda acima dele (a
 * parte de antes entrando, o esqueleto do começo aparecendo ou sumindo): o
 * rolador anda o que o item andou, antes da pintura. Anota o item a cada
 * rolagem e depois de cada renderização; uma rolagem desde a anotação (da
 * pessoa ou de um salto) não é desfeita. A âncora do navegador não vale em
 * todo lugar (Safari): a lista a desliga (`[overflow-anchor:none]`) e usa esta.
 */
export function useScrollAnchor(
  list: HTMLElement | null,
  enabled: boolean,
  scrollRoot: Element | null | undefined,
) {
  const { scroller: shellScroller } = useShellState();
  const held = useRef<Held | undefined>(undefined);
  const note = useRef<() => void>(() => undefined);

  useEffect(() => {
    if (!enabled || !list) return;
    const scroller = resolveScroller(list, scrollRoot, shellScroller);
    note.current = () => {
      const node = firstBelow(list, scrollerTop(scroller));
      held.current = node && {
        node,
        top: node.getBoundingClientRect().top,
        scrollTop: scroller.scrollTop,
      };
    };
    note.current();
    const target = scroller === list.ownerDocument.scrollingElement ? list.ownerDocument : scroller;
    const onScroll = () => note.current();
    target.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      target.removeEventListener("scroll", onScroll);
      note.current = () => undefined;
      held.current = undefined;
    };
  }, [list, enabled, scrollRoot, shellScroller]);

  // Depois de toda renderização, antes da pintura: corrige o que o item
  // anotado andou e anota de novo.
  useLayoutEffect(() => {
    const was = held.current;
    if (!enabled || !list || !was) return;
    const scroller = resolveScroller(list, scrollRoot, shellScroller);
    if (was.node.isConnected && was.scrollTop === scroller.scrollTop) {
      const moved = was.node.getBoundingClientRect().top - was.top;
      if (Math.abs(moved) > 0.5) scroller.scrollTop += moved;
    }
    note.current();
  });
}
