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
 * cada rolagem (por um ouvinte passivo próprio; o `measure` devolvido serve a
 * quem precisa medir fora desses momentos). No eixo `block`, `start` é o topo
 * e `end` é o fim de baixo. Em RTL, `start` é a ponta direita: o `scrollLeft`
 * negativo conta pelo valor absoluto.
 *
 * Interno: a ferramenta pública é o `useScrollRegion`, que o usa por dentro.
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
        : // Em RTL o `scrollLeft` vale 0 no início e fica negativo ao rolar:
          // a distância do início é o valor absoluto.
          [Math.abs(element.scrollLeft), element.clientWidth, element.scrollWidth];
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
    // Ouvinte de rolagem próprio e passivo: quem usa não precisa ligar o
    // `onScroll` da faixa.
    element.addEventListener("scroll", measure, { passive: true });
    return () => {
      unsubscribe.forEach((undo) => undo());
      element.removeEventListener("scroll", measure);
    };
  }, [element, measure, content]);
  return { edges, measure };
}

/** Lê um `scroll-padding` computado em px; sem valor (ou `auto`), a margem é 0. */
function scrollPaddingPx(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/**
 * Traz `target` para a vista da faixa rolando só a faixa, nunca a página ou um
 * ancestral (o `scrollIntoView` rola todos, e escondia a aba sob a `AppBar`).
 * Rola o mínimo, na horizontal, para o alvo ficar a uma margem da ponta; a
 * margem é o `scroll-padding-inline-start`/`-end` computado da faixa (sem
 * valor, 0). Sem estouro na horizontal, ou com o alvo já à vista, não faz nada.
 */
export function revealInline(scroller: HTMLElement, target: HTMLElement): void {
  if (!overflowsInline(scroller)) return;
  const style = getComputedStyle(scroller);
  // Em RTL o início lógico é a direita: troca os lados para a margem física.
  const rtl = style.direction === "rtl";
  const marginLeft = scrollPaddingPx(
    rtl ? style.scrollPaddingInlineEnd : style.scrollPaddingInlineStart,
  );
  const marginRight = scrollPaddingPx(
    rtl ? style.scrollPaddingInlineStart : style.scrollPaddingInlineEnd,
  );
  const view = scroller.getBoundingClientRect();
  const item = target.getBoundingClientRect();
  const hiddenBefore = view.left + marginLeft - item.left;
  const hiddenAfter = item.right - (view.right - marginRight);
  if (hiddenBefore > 0) scroller.scrollBy({ left: -hiddenBefore });
  else if (hiddenAfter > 0) scroller.scrollBy({ left: hiddenAfter });
}
