import { useLayoutEffect, type RefObject } from "react";

// O foco de um item que sai da `List`. Sem isto, tirar o item com o foco
// dentro dele (o menu de ações que arquiva ou exclui) deixava o foco no
// `body`, e o teclado e o leitor de tela voltavam ao começo da página.

const FOCUSABLE =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

function firstFocusable(item: Element | null): HTMLElement | null {
  if (!item || item.getAttribute("data-presence") === "exit") return null;
  return item.querySelector<HTMLElement>(FOCUSABLE);
}

// O vizinho que recebe o foco: o item seguinte ou, no último, o de antes.
function neighborTarget(item: HTMLElement): HTMLElement | null {
  for (let next = item.nextElementSibling; next; next = next.nextElementSibling) {
    const target = firstFocusable(next);
    if (target) return target;
  }
  for (let prev = item.previousElementSibling; prev; prev = prev.previousElementSibling) {
    const target = firstFocusable(prev);
    if (target) return target;
  }
  return null;
}

/** Leva o foco ao vizinho quando ele está no item (ou no menu que o item abriu). */
export function handOffFocus(item: HTMLElement | null): void {
  if (!item) return;
  const active = item.ownerDocument.activeElement;
  // O menu de ações fica num portal: com ele aberto, o foco é deste item.
  const ownsOpenMenu = item.querySelector("[aria-expanded='true']") !== null;
  if (!(active && item.contains(active)) && !ownsOpenMenu) return;
  neighborTarget(item)?.focus();
}

/**
 * O item da `List` entrega o foco a um vizinho ao sair: quando começa a
 * saída animada (`leaving`) e, sem animação, ao desmontar.
 */
export function useItemFocusHandoff(
  item: RefObject<HTMLElement | null>,
  leaving: boolean,
  enabled: boolean,
): void {
  useLayoutEffect(() => {
    if (enabled && leaving) handOffFocus(item.current);
  }, [enabled, leaving, item]);
  useLayoutEffect(() => {
    if (!enabled) return;
    const element = item.current;
    return () => handOffFocus(element);
  }, [enabled, item]);
}
