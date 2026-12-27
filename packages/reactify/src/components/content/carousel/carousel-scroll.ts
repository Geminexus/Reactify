import type { CarouselAlign } from "./carousel.styles";

/*
 * A conta do `Carousel`, sem React: as páginas, o passo e a leitura da
 * rolagem. Mora fora do `carousel.tsx` para o teste chegar nela direto.
 */

/** Sem evento de rolagem por este tempo, a rolagem terminou. */
export const SETTLE_MS = 120;

/**
 * O primeiro slide de cada página: de `stepSize` em `stepSize`, com a última
 * página no último slide que alinha (`maxIndex`), sem página pela metade.
 *
 * @example
 * pageStarts(4, 3); // [0, 3, 4]: sete slides, três por vez
 */
export function pageStarts(maxIndex: number, stepSize: number): number[] {
  const starts: number[] = [];
  for (let start = 0; start < maxIndex; start += Math.max(1, stepSize)) starts.push(start);
  starts.push(Math.max(0, maxIndex));
  return starts;
}

/** A página do slide: a última que começa nele ou antes. */
export function pageOf(starts: readonly number[], index: number): number {
  let page = 0;
  for (let position = 0; position < starts.length; position += 1) {
    if (starts[position] <= index) page = position;
  }
  return page;
}

/**
 * O slide de destino de um passo. Na ponta, com `wrap`, dá a volta; sem ele,
 * `undefined` (não há para onde ir).
 */
export function stepFrom(
  starts: readonly number[],
  index: number,
  direction: "previous" | "next",
  wrap: boolean,
): number | undefined {
  if (starts.length <= 1) return undefined;
  if (direction === "next") {
    const next = starts.find((start) => start > index);
    return next ?? (wrap ? starts[0] : undefined);
  }
  let previous: number | undefined;
  for (const start of starts) if (start < index) previous = start;
  return previous ?? (wrap ? starts[starts.length - 1] : undefined);
}

interface Measured {
  /** Quanto falta rolar (no sentido da leitura) para cada slide parar no lugar. */
  deltas: number[];
  rtl: boolean;
  /** A rolagem chegou ao fim. */
  atEnd: boolean;
}

function slidesOf(viewport: HTMLElement): HTMLElement[] {
  return Array.from(
    viewport.querySelectorAll<HTMLElement>(
      ':scope > [data-slot="carousel-list"] > [data-slot="carousel-slide"]',
    ),
  );
}

function measure(viewport: HTMLElement, align: CarouselAlign): Measured {
  const style = getComputedStyle(viewport);
  const rtl = style.direction === "rtl";
  const box = viewport.getBoundingClientRect();
  const left = box.left + viewport.clientLeft;
  const right = left + viewport.clientWidth;
  const padStart = Number.parseFloat(style.paddingInlineStart) || 0;
  const deltas = slidesOf(viewport).map((slide) => {
    const rect = slide.getBoundingClientRect();
    if (align === "center") {
      const offset = (rect.left + rect.right) / 2 - (left + right) / 2;
      return rtl ? -offset : offset;
    }
    return rtl ? right - padStart - rect.right : rect.left - (left + padStart);
  });
  const scrolled = Math.abs(viewport.scrollLeft);
  const atEnd =
    viewport.scrollWidth > viewport.clientWidth + 1 &&
    scrolled + viewport.clientWidth >= viewport.scrollWidth - 1;
  return { deltas, rtl, atEnd };
}

/**
 * O slide que a rolagem mostra agora: o mais perto da parada (o início ou o
 * centro), até `maxIndex`; no fim da rolagem, o último. Sem medida (antes do
 * layout), `undefined`.
 */
export function detectIndex(
  viewport: HTMLElement,
  maxIndex: number,
  align: CarouselAlign,
): number | undefined {
  const { deltas, atEnd } = measure(viewport, align);
  if (deltas.length === 0 || viewport.clientWidth === 0) return undefined;
  if (atEnd) return Math.min(maxIndex, deltas.length - 1);
  let best = 0;
  for (let position = 1; position <= Math.min(maxIndex, deltas.length - 1); position += 1) {
    if (Math.abs(deltas[position]) < Math.abs(deltas[best])) best = position;
  }
  return best;
}

/**
 * Rola a viewport até o slide parar no lugar. Sem `instant`, vale o
 * `scroll-behavior` do CSS (suave, e imediato no movimento reduzido).
 * Devolve se uma rolagem suave começou (há eventos de rolagem a ignorar).
 */
export function scrollToSlide(
  viewport: HTMLElement,
  index: number,
  align: CarouselAlign,
  instant: boolean,
): boolean {
  // Sem rolagem programática (ambiente de teste): nada a fazer.
  if (typeof viewport.scrollBy !== "function") return false;
  const { deltas, rtl } = measure(viewport, align);
  const delta = deltas[index];
  if (delta === undefined || Math.abs(delta) < 1) return false;
  const left = rtl ? -delta : delta;
  viewport.scrollBy(instant ? { left, behavior: "instant" } : { left });
  return !instant;
}
