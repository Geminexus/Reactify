import { useLayoutEffect, useRef, useState } from "react";

import { observeResize } from "../../../lib/resize-store";

/** A caixa do item marcado, em px, a partir do canto do trilho (o conteúdo que rola). */
export interface IndicatorBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

export interface SlidingIndicator {
  /** A caixa medida; `undefined` sem medida (servidor, sem marcado, sem layout). */
  box: IndicatorBox | undefined;
  /** O valor do item que a caixa cobre: só ele abre mão do próprio fundo. */
  value: string | undefined;
  /** A mudança veio da troca do marcado: desliza. Medida nova do mesmo item (largura do grupo) não anima. */
  animate: boolean;
}

const NONE: SlidingIndicator = { box: undefined, value: undefined, animate: false };

const PRESSED = "[data-pressed]";

function measureBox(track: HTMLElement): IndicatorBox | undefined {
  const pressed = track.querySelector(PRESSED);
  if (!pressed) return undefined;
  const item = pressed.getBoundingClientRect();
  // Sem caixa (jsdom, `display: none`): não é medida, o item segue com o próprio fundo.
  if (item.width === 0 || item.height === 0) return undefined;
  const frame = track.getBoundingClientRect();
  // O `scrollLeft` (negativo em RTL) leva a posição à vista para a do conteúdo.
  return {
    x: item.left - frame.left - track.clientLeft + track.scrollLeft,
    y: item.top - frame.top - track.clientTop + track.scrollTop,
    width: item.width,
    height: item.height,
  };
}

function sameBox(a: IndicatorBox | undefined, b: IndicatorBox | undefined): boolean {
  if (a === undefined || b === undefined) return a === b;
  return (
    Math.abs(a.x - b.x) < 0.5 &&
    Math.abs(a.y - b.y) < 0.5 &&
    Math.abs(a.width - b.width) < 0.5 &&
    Math.abs(a.height - b.height) < 0.5
  );
}

/**
 * A marca deslizante do trilho do `ButtonToggle`: mede o item marcado e
 * devolve a caixa onde a marca fica. A medida roda antes da pintura (o item
 * marcado desenha o próprio fundo até ela existir: no servidor e na primeira
 * pintura nada pisca) e de novo quando o trilho ou o item mudam de tamanho,
 * pelo observer comum do kit. Só a troca do marcado anima.
 *
 * Interno do `ButtonToggle`.
 */
export function useSlidingIndicator(
  track: HTMLElement | null,
  /** O valor marcado, ou `undefined` sem marca única (nenhum, vários, variante sem trilho). */
  value: string | undefined,
  /** Muda quando a posição pode mudar sem o trilho mudar de tamanho (itens, só ícone). */
  content: unknown,
): SlidingIndicator {
  const [indicator, setIndicator] = useState<SlidingIndicator>(NONE);
  const current = useRef(indicator);

  useLayoutEffect(() => {
    const apply = (next: SlidingIndicator) => {
      current.current = next;
      setIndicator(next);
    };
    if (!track || value === undefined) {
      if (current.current !== NONE) apply(NONE);
      return;
    }
    const update = (fromSelection: boolean) => {
      const box = measureBox(track);
      const previous = current.current;
      if (box === undefined) {
        if (previous !== NONE) apply(NONE);
        return;
      }
      if (previous.value === value && sameBox(previous.box, box)) return;
      apply({
        box,
        value,
        animate: fromSelection && previous.box !== undefined && previous.value !== value,
      });
    };
    update(true);
    const pressed = track.querySelector(PRESSED);
    const stopTrack = observeResize(track, () => update(false));
    const stopItem = pressed ? observeResize(pressed, () => update(false)) : undefined;
    return () => {
      stopTrack();
      stopItem?.();
    };
  }, [track, value, content]);

  return indicator;
}
