import { useCallback, useLayoutEffect, useMemo, useState, type RefCallback } from "react";
import { tabbable } from "tabbable";

import {
  useOverflowEdges,
  type OverflowAxis,
  type OverflowEdges,
} from "../hooks/use-overflow-edges";
import { useKit } from "./kit-provider";
import {
  revealOffset,
  stepOffset,
  toLogicalSpan,
  type PhysicalRect,
  type RevealAlign,
  type ScrollDirection,
  type ScrollStepSize,
  type ScrollView,
} from "./scroll-region";

export type { OverflowAxis, OverflowEdges } from "../hooks/use-overflow-edges";

export interface ScrollRegionOptions {
  /** Eixo: `inline` (padrão) ou `block`. */
  axis?: OverflowAxis;
  /** Muda quando o conteúdo muda: refaz a medida e a lista de observados. */
  content?: unknown;
  /** Esmaece a ponta com conteúdo escondido. Padrão: `true`. */
  fade?: boolean;
  /** Os itens do passo e do "trazer à vista" (`"[role=tab]"`). Sem ele, o passo é 80% da largura visível. */
  itemSelector?: string;
  /**
   * Parada de Tab: `"auto"` (padrão) só quando rola e não há focável dentro;
   * `true` sempre que rola; `false` nunca.
   */
  focusable?: "auto" | boolean;
  /** Nome da região quando ela vira parada de Tab (um dos dois; sem nenhum, `messages.scrollableRegion`). */
  label?: string;
  labelledBy?: string;
}

/**
 * As props da caixa que rola. Overflow, barra e o resto do visual ficam com
 * quem usa: junte a `className` com a sua (`cn(regionProps.className, …)`).
 */
export interface ScrollRegionProps<E extends HTMLElement = HTMLElement> {
  ref: RefCallback<E>;
  /** O esmaecimento das pontas (com `fade`) e a rolagem suave. */
  className: string;
  /** Presente quando há conteúdo escondido antes do início. */
  "data-scroll-start"?: true;
  /** Presente quando há conteúdo escondido depois do fim. */
  "data-scroll-end"?: true;
  /** `0` quando a região é parada de Tab. */
  tabIndex?: number;
  /** `"region"` quando a região é parada de Tab. */
  role?: "region";
  "aria-label"?: string;
  "aria-labelledby"?: string;
}

export interface ScrollRegion<E extends HTMLElement = HTMLElement> {
  /**
   * Para a caixa que rola: `ref`, `className` (esmaecimento e rolagem suave),
   * `data-scroll-start`, `data-scroll-end` e, quando é parada de Tab,
   * `tabIndex`, `role="region"` e o nome. Overflow e barra ficam com quem usa.
   */
  regionProps: ScrollRegionProps<E>;
  edges: OverflowEdges;
  overflows: boolean;
  /** Rola um passo no sentido da leitura (RTL incluso). */
  scrollStep: (direction: "previous" | "next", step?: "page" | "item") => void;
  /** Traz o elemento à vista rolando só a região, nunca a página. */
  reveal: (element: Element, options?: { align?: "nearest" | "center"; instant?: boolean }) => void;
}

// As classes ficam por extenso para o Tailwind achá-las na varredura.
const FADE_CLASS: Record<OverflowAxis, string> = {
  inline: "scroll-fade-x scroll-fade-edges motion-safe:scroll-smooth",
  block: "scroll-fade-y scroll-fade-edges motion-safe:scroll-smooth",
};
const PLAIN_CLASS = "motion-safe:scroll-smooth";

/** Folga de 1px: arredondamento de subpixel não conta como estouro. */
const OVERFLOW_TOLERANCE_PX = 1;

/** Lê um `scroll-padding` computado em px; sem valor (ou `auto`), a folga é 0. */
function paddingPx(value: string): number {
  const parsed = Number.parseFloat(value);
  return Number.isFinite(parsed) ? parsed : 0;
}

/** A medida da região no eixo: a caixa visível, a folga, o sentido e o estouro. */
function measureRegion(region: HTMLElement, axis: OverflowAxis) {
  const style = getComputedStyle(region);
  const rtl = axis === "inline" && style.direction === "rtl";
  const box = region.getBoundingClientRect();
  // A área visível fica dentro da borda: a borda não rola.
  const left = box.left + region.clientLeft;
  const top = box.top + region.clientTop;
  const rect: PhysicalRect = {
    left,
    right: left + region.clientWidth,
    top,
    bottom: top + region.clientHeight,
  };
  const [size, total, start, end] =
    axis === "block"
      ? [
          region.clientHeight,
          region.scrollHeight,
          style.scrollPaddingBlockStart,
          style.scrollPaddingBlockEnd,
        ]
      : [
          region.clientWidth,
          region.scrollWidth,
          style.scrollPaddingInlineStart,
          style.scrollPaddingInlineEnd,
        ];
  const view: ScrollView = { size, paddingStart: paddingPx(start), paddingEnd: paddingPx(end) };
  return { rect, view, rtl, overflows: total > size + OVERFLOW_TOLERANCE_PX };
}

/**
 * Rola a região pelo delta lógico (positivo: para o fim, no sentido da
 * leitura). Sem `instant`, não passa `behavior`: vale o `scroll-behavior` do
 * CSS (suave, e `auto` com movimento reduzido).
 */
function scrollByLogical(
  region: HTMLElement,
  delta: number,
  axis: OverflowAxis,
  rtl: boolean,
  instant: boolean,
) {
  if (delta === 0) return;
  const offset = axis === "block" ? { top: delta } : { left: rtl ? -delta : delta };
  region.scrollBy(instant ? { ...offset, behavior: "instant" } : offset);
}

/**
 * Região que rola com esmaecimento: mede as pontas (RTL incluso), esmaece a
 * que esconde conteúdo, rola um passo, traz um item à vista rolando só a
 * região (nunca a página) e vira parada de Tab quando o teclado não teria
 * como rolar. Quem usa põe o `overflow` e a barra; a margem de "à vista" é a
 * `scroll-padding-inline` (ou `-block`) da região, a mesma do foco nativo e
 * do snap.
 *
 * @example
 * const { regionProps, edges, scrollStep } = useScrollRegion({ content: pedidos, itemSelector: "[data-pedido]" });
 * <div {...regionProps} className={cn(regionProps.className, "flex gap-3 overflow-x-auto")}>…</div>
 */
export function useScrollRegion<E extends HTMLElement = HTMLDivElement>(
  options: ScrollRegionOptions = {},
): ScrollRegion<E> {
  const {
    axis = "inline",
    content,
    fade = true,
    itemSelector,
    focusable = "auto",
    label,
    labelledBy,
  } = options;
  const { messages } = useKit();
  const [element, setElement] = useState<E | null>(null);
  const { edges } = useOverflowEdges(element, content, axis);
  const overflows = edges.start || edges.end;

  // `auto`: a varredura roda depois do commit, no DOM já atualizado, e a cada
  // troca de conteúdo (conteúdo novo de mesmas pontas não herda a decisão).
  const [autoStop, setAutoStop] = useState(false);
  useLayoutEffect(() => {
    setAutoStop(
      focusable === "auto" && overflows && element !== null && tabbable(element).length === 0,
    );
  }, [element, overflows, content, focusable]);
  const stop = focusable === "auto" ? autoStop : focusable && overflows;

  const scrollStep = useCallback(
    (direction: ScrollDirection, step: ScrollStepSize = "page") => {
      if (!element) return;
      const { rect, view, rtl, overflows: scrolls } = measureRegion(element, axis);
      if (!scrolls) return;
      const items = itemSelector
        ? Array.from(element.querySelectorAll(itemSelector), (item) =>
            toLogicalSpan(item.getBoundingClientRect(), rect, axis, rtl),
          )
        : undefined;
      scrollByLogical(element, stepOffset(direction, items, view, step), axis, rtl, false);
    },
    [element, axis, itemSelector],
  );

  const reveal = useCallback(
    (
      target: Element,
      { align = "nearest", instant = false }: { align?: RevealAlign; instant?: boolean } = {},
    ) => {
      if (!element) return;
      const { rect, view, rtl, overflows: scrolls } = measureRegion(element, axis);
      if (!scrolls) return;
      const span = toLogicalSpan(target.getBoundingClientRect(), rect, axis, rtl);
      scrollByLogical(element, revealOffset(span, view, align), axis, rtl, instant);
    },
    [element, axis],
  );

  const regionProps = useMemo<ScrollRegionProps<E>>(
    () => ({
      ref: setElement,
      className: fade ? FADE_CLASS[axis] : PLAIN_CLASS,
      "data-scroll-start": edges.start || undefined,
      "data-scroll-end": edges.end || undefined,
      tabIndex: stop ? 0 : undefined,
      role: stop ? "region" : undefined,
      "aria-label": stop
        ? (label ?? (labelledBy ? undefined : messages.scrollableRegion))
        : undefined,
      "aria-labelledby": stop ? labelledBy : undefined,
    }),
    [fade, axis, edges.start, edges.end, stop, label, labelledBy, messages.scrollableRegion],
  );

  return { regionProps, edges, overflows, scrollStep, reveal };
}
