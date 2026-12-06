import { useCallback, useLayoutEffect, useState } from "react";

import { observeResize } from "../lib/resize-store";

/** Folga de 1px na medida: arredondamento de subpixel não conta como estouro. */
const EDGE_TOLERANCE_PX = 1;

export interface OverflowEdges {
  /** Há conteúdo escondido antes do início da vista (à esquerda, ou acima no eixo `block`). */
  start: boolean;
  /** Há conteúdo escondido depois do fim da vista. */
  end: boolean;
}

/** O eixo da rolagem: `inline` (horizontal, o padrão) ou `block` (vertical). */
export type OverflowAxis = "inline" | "block";

/** Se a faixa rola na horizontal: o conteúdo passa da largura visível. */
export function overflowsInline(element: HTMLElement): boolean {
  return element.scrollWidth > element.clientWidth + EDGE_TOLERANCE_PX;
}

/**
 * Acompanha se uma faixa que rola tem conteúdo cortado em cada ponta, na
 * horizontal (`inline`, o padrão) ou na vertical (`block`): mede ao montar, ao
 * mudar o tamanho da faixa ou de um filho direto, a cada troca de `content` e a
 * cada rolagem (o `measure` devolvido vai no `onScroll` da faixa). No eixo
 * `block`, `start` é o topo e `end` é o fim de baixo.
 */
export function useOverflowEdges(
  element: HTMLElement | null,
  content: unknown,
  axis: OverflowAxis = "inline",
) {
  const [edges, setEdges] = useState<OverflowEdges>({ start: false, end: false });
  const measure = useCallback(() => {
    if (!element) return;
    const [offset, view, total] =
      axis === "block"
        ? [element.scrollTop, element.clientHeight, element.scrollHeight]
        : [element.scrollLeft, element.clientWidth, element.scrollWidth];
    const start = offset > EDGE_TOLERANCE_PX;
    const end = offset + view < total - EDGE_TOLERANCE_PX;
    setEdges((current) =>
      current.start === start && current.end === end ? current : { start, end },
    );
  }, [element, axis]);
  useLayoutEffect(() => {
    if (!element) return;
    measure();
    // Observa também cada filho: a medida do conteúdo muda sem a faixa mudar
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
