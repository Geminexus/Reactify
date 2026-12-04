import { useCallback, useLayoutEffect, useState } from "react";

import { observeResize } from "../lib/resize-store";

/** Folga de 1px na medida: arredondamento de subpixel não conta como estouro. */
const EDGE_TOLERANCE_PX = 1;

export interface OverflowEdges {
  /** Há conteúdo escondido antes do início da vista. */
  start: boolean;
  /** Há conteúdo escondido depois do fim da vista. */
  end: boolean;
}

/** Se a faixa rola na horizontal: o conteúdo passa da largura visível. */
export function overflowsInline(element: HTMLElement): boolean {
  return element.scrollWidth > element.clientWidth + EDGE_TOLERANCE_PX;
}

/**
 * Acompanha se uma faixa que rola na horizontal tem conteúdo cortado em cada
 * ponta: mede ao montar, ao mudar o tamanho da faixa ou de um filho direto, a
 * cada troca de `content` e a cada rolagem (o `measure` devolvido vai no
 * `onScroll` da faixa).
 */
export function useOverflowEdges(element: HTMLElement | null, content: unknown) {
  const [edges, setEdges] = useState<OverflowEdges>({ start: false, end: false });
  const measure = useCallback(() => {
    if (!element) return;
    const start = element.scrollLeft > EDGE_TOLERANCE_PX;
    const end = element.scrollLeft + element.clientWidth < element.scrollWidth - EDGE_TOLERANCE_PX;
    setEdges((current) =>
      current.start === start && current.end === end ? current : { start, end },
    );
  }, [element]);
  useLayoutEffect(() => {
    if (!element) return;
    measure();
    // Observa também cada filho: a largura do conteúdo muda sem a faixa mudar
    // de tamanho (contagem que chega depois, fonte que carrega). Filho novo ou
    // removido (`content`) refaz a medida e a lista de observados.
    // Pelo observer compartilhado do kit, um registro por elemento.
    const unsubscribe = [element, ...element.children].map((target) =>
      observeResize(target, measure),
    );
    return () => unsubscribe.forEach((undo) => undo());
  }, [element, measure, content]);
  return { edges, measure };
}
