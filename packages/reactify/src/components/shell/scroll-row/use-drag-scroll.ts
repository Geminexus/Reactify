import { useEffect, useState } from "react";

import { capturePointer } from "../../../lib/pointer-capture";

/** Quanto o mouse anda antes de o gesto virar arraste (abaixo disso é clique). */
export const DRAG_THRESHOLD_PX = 6;

/**
 * Campo de texto: o arraste nele seleciona texto, não rola, e as setas do
 * teclado movem o cursor, não o foco entre os itens (`useRovingItems`).
 */
export const TEXT_FIELD =
  "input, textarea, select, [contenteditable]:not([contenteditable='false'])";

/**
 * Arraste do mouse na caixa que rola (o toque e o trackpad já são nativos).
 * Começa com o botão principal do mouse fora de campo de texto e vira arraste
 * depois de `DRAG_THRESHOLD_PX`: aí o `pointer` é capturado e a rolagem segue
 * o mouse. Ao soltar, o primeiro `click` é engolido na captura (o link
 * arrastado não navega). O `dragstart` nativo de link e imagem é cancelado.
 *
 * Lê o `overflow-x` computado no `pointerdown`: com `hidden`, o gesto está
 * desligado naquele breakpoint e não há arraste (o JS não resolve o
 * breakpoint). Devolve se o arraste está em andamento.
 *
 * Interno da `ScrollRow`.
 */
export function useDragScroll(viewport: HTMLElement | null): boolean {
  const [dragging, setDragging] = useState(false);

  useEffect(() => {
    if (!viewport) return;
    let start: { x: number; scrollLeft: number; pointerId: number } | null = null;
    let active = false;

    const swallowClick = (event: MouseEvent) => {
      event.preventDefault();
      event.stopPropagation();
    };

    const onPointerDown = (event: PointerEvent) => {
      if (event.pointerType !== "mouse" || event.button !== 0) return;
      if (event.target instanceof Element && event.target.closest(TEXT_FIELD)) return;
      if (getComputedStyle(viewport).overflowX === "hidden") return;
      start = { x: event.clientX, scrollLeft: viewport.scrollLeft, pointerId: event.pointerId };
    };

    const onPointerMove = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.pointerId) return;
      const delta = event.clientX - start.x;
      if (!active) {
        if (Math.abs(delta) < DRAG_THRESHOLD_PX) return;
        active = true;
        setDragging(true);
        capturePointer(viewport, event.pointerId);
      }
      // Físico: o conteúdo segue o mouse, em LTR e em RTL.
      viewport.scrollLeft = start.scrollLeft - delta;
    };

    const onPointerEnd = (event: PointerEvent) => {
      if (!start || event.pointerId !== start.pointerId) return;
      start = null;
      if (!active) return;
      active = false;
      setDragging(false);
      if (viewport.hasPointerCapture?.(event.pointerId)) {
        viewport.releasePointerCapture(event.pointerId);
      }
      if (event.type !== "pointerup") return;
      // O clique que o navegador dispara ao soltar não é um clique de verdade.
      viewport.addEventListener("click", swallowClick, { capture: true, once: true });
      // Sem clique (soltou fora do alvo), a escuta não fica para o próximo.
      setTimeout(() => viewport.removeEventListener("click", swallowClick, { capture: true }));
    };

    const onDragStart = (event: DragEvent) => event.preventDefault();

    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointermove", onPointerMove);
    viewport.addEventListener("pointerup", onPointerEnd);
    viewport.addEventListener("pointercancel", onPointerEnd);
    viewport.addEventListener("dragstart", onDragStart);
    return () => {
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointermove", onPointerMove);
      viewport.removeEventListener("pointerup", onPointerEnd);
      viewport.removeEventListener("pointercancel", onPointerEnd);
      viewport.removeEventListener("dragstart", onDragStart);
      viewport.removeEventListener("click", swallowClick, { capture: true });
    };
  }, [viewport]);

  return dragging;
}
