import { useElementSize } from "@geminexus/reactify/helpers";
import { useCallback, useLayoutEffect, useRef, type FocusEvent, type KeyboardEvent } from "react";

/**
 * O item que recebe o foco numa barra horizontal: setas andam e dão a volta,
 * Home e End vão às pontas. Outra tecla, ou barra sem item, não move.
 * Com o foco fora dos itens (`current` -1), a seta começa da primeira.
 */
export function rovingTarget(current: number, count: number, key: string): number | undefined {
  if (count === 0) return undefined;
  if (key === "Home") return 0;
  if (key === "End") return count - 1;
  if (key === "ArrowRight") return current < 0 ? 0 : (current + 1) % count;
  if (key === "ArrowLeft") return current < 0 ? 0 : (current - 1 + count) % count;
  return undefined;
}

// Os itens da barra que estão à vista (o que o CSS esconde fica fora).
function itemsOf(bar: HTMLElement): HTMLElement[] {
  return [...bar.querySelectorAll<HTMLElement>("[data-toolbar-item]")].filter(
    (item) => item.getClientRects().length > 0,
  );
}

/**
 * Qual item é a parada de Tab da barra: o da vez, se está à vista; senão o
 * primeiro à vista (o da vez sumiu ou o breakpoint o escondeu). -1 sem item à vista.
 */
export function rovingStop(items: readonly { visible: boolean; current: boolean }[]): number {
  const current = items.findIndex((item) => item.current && item.visible);
  return current >= 0 ? current : items.findIndex((item) => item.visible);
}

// Uma parada de Tab: o item da vez fica com `tabIndex` 0 e os outros com -1.
function settle(bar: HTMLElement, active?: HTMLElement): void {
  const all = [...bar.querySelectorAll<HTMLElement>("[data-toolbar-item]")];
  const visible = new Set(itemsOf(bar));
  const stop = rovingStop(
    all.map((item) => ({
      visible: visible.has(item),
      current: active ? item === active : item.tabIndex === 0,
    })),
  );
  all.forEach((item, index) => {
    item.tabIndex = index === stop ? 0 : -1;
  });
}

/**
 * Tabindex móvel de uma barra (`role="toolbar"`): uma parada de Tab, setas,
 * Home e End entre os itens marcados com `data-toolbar-item`. O item que
 * recebe o foco (por clique também) vira a parada da barra.
 *
 * @example
 * const toolbar = useRovingToolbar();
 * <div role="toolbar" {...toolbar}><button data-toolbar-item>…</button></div>
 */
export function useRovingToolbar() {
  const ref = useRef<HTMLDivElement>(null);
  // A largura da barra muda quando o breakpoint esconde ou mostra itens (as
  // larguras somem abaixo de `md`): medir a barra faz um novo render, e a
  // parada se reacomoda nele.
  useElementSize(ref);
  // A cada render: item novo, que sumiu ou que o breakpoint escondeu.
  useLayoutEffect(() => {
    if (ref.current) settle(ref.current);
  });
  const onKeyDown = useCallback((event: KeyboardEvent<HTMLDivElement>) => {
    const items = itemsOf(event.currentTarget);
    const current = items.indexOf(document.activeElement as HTMLElement);
    const target = rovingTarget(current, items.length, event.key);
    if (target === undefined) return;
    event.preventDefault();
    items[target].focus();
  }, []);
  const onFocus = useCallback((event: FocusEvent<HTMLDivElement>) => {
    const item = (event.target as HTMLElement).closest<HTMLElement>("[data-toolbar-item]");
    if (item) settle(event.currentTarget, item);
  }, []);
  return { ref, onKeyDown, onFocus };
}
