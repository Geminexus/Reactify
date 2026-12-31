import { useEffect, useRef, useState, type PointerEvent } from "react";

import { capturePointer } from "../../../lib/pointer-capture";
import { labelAt } from "./scroll-index-logic";

/**
 * Segurar e arrastar o dedo pela faixa de rótulos (a dos contatos do
 * celular): o rótulo sob o dedo aparece na hora (`dragging`) e a lista salta
 * para ele quando o dedo repousa `delay` ms, nunca a cada rótulo por onde
 * passa; ao soltar, salta na hora para o último.
 */
export function useRailDrag(
  labels: readonly string[],
  delay: number,
  onJump: (label: string) => void,
) {
  const [dragging, setDragging] = useState<string | undefined>();
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const jumped = useRef<string | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  const jump = (label: string) => {
    clearTimeout(timer.current);
    if (jumped.current === label) return;
    jumped.current = label;
    onJump(label);
  };
  const follow = (event: PointerEvent<HTMLElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    const label = labelAt(labels, event.clientY, rect.top, rect.height);
    if (label === undefined || label === dragging) return;
    setDragging(label);
    clearTimeout(timer.current);
    timer.current = setTimeout(() => jump(label), delay);
  };
  const handlers = {
    onPointerDown: (event: PointerEvent<HTMLElement>) => {
      event.preventDefault();
      capturePointer(event.currentTarget, event.pointerId);
      jumped.current = undefined;
      follow(event);
    },
    onPointerMove: (event: PointerEvent<HTMLElement>) => {
      if (event.currentTarget.hasPointerCapture?.(event.pointerId)) follow(event);
    },
    onPointerUp: () => {
      if (dragging !== undefined) jump(dragging);
      setDragging(undefined);
    },
    onPointerCancel: () => {
      clearTimeout(timer.current);
      setDragging(undefined);
    },
  };
  return { dragging, handlers };
}
