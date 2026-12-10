import { useCallback, useEffect, useLayoutEffect, useRef, type KeyboardEvent } from "react";
import { focusable } from "tabbable";

import { TEXT_FIELD } from "./use-drag-scroll";

// Sem checagem de caixa: a fileira está à vista, e o item fora da vista
// (rolado para longe) continua focável.
const FOCUSABLE_OPTIONS = { displayCheck: "none" } as const;

/** O primeiro focável de um item: o controle que recebe a parada de Tab. */
export function itemControl(item: Element): HTMLElement | undefined {
  return focusable(item, FOCUSABLE_OPTIONS).find(
    (element): element is HTMLElement => element instanceof HTMLElement,
  );
}

export interface RovingItemsOptions {
  /** Liga o foco itinerante (a fileira com seleção). Desligado, o Tab é o nativo. */
  enabled: boolean;
  /** O índice do item que leva a parada de Tab (o marcado ou o primeiro habilitado). */
  stopIndex: number;
  /** Por índice: o item sai das setas (`disabled: true`; com motivo, fica). */
  skip: readonly boolean[];
}

/**
 * Foco itinerante entre os itens da `ScrollRow` com seleção: uma parada de
 * Tab, no primeiro focável do item `stopIndex`; `←`/`→` (invertidas em RTL),
 * `Home` e `End` movem o foco entre os itens, pulando os de `skip`. `Enter` e
 * `Espaço` ficam com o controle de dentro, e as quatro teclas, com o campo de
 * texto de dentro (`TEXT_FIELD`), onde movem o cursor.
 *
 * Depois de cada commit (e quando a lista ganha ou perde elemento por dentro,
 * pelo `MutationObserver`, uma passada por lote), põe `tabIndex` 0/-1 no
 * primeiro focável de cada item (só nele: um card com mais de um botão mantém
 * os outros no Tab). Cada passada percorre todos os itens. Ao desligar, cada
 * controle volta ao `tabindex` que tinha.
 * Devolve o `onKeyDown` da lista.
 *
 * Interno da `ScrollRow`.
 */
export function useRovingItems(list: HTMLElement | null, options: RovingItemsOptions) {
  const { enabled, stopIndex, skip } = options;

  // Os controles tocados, com o `tabindex` de antes: voltam a ele quando o
  // foco itinerante desliga (itens sem `value`) ou a fileira desmonta.
  const touched = useRef(new Map<HTMLElement, string | null>());
  const stop = useRef({ stopIndex, skip });
  stop.current = { stopIndex, skip };
  const apply = useCallback(() => {
    if (!list) return;
    Array.from(list.children).forEach((item, index) => {
      const control = itemControl(item);
      if (!control) return;
      if (!touched.current.has(control)) {
        touched.current.set(control, control.getAttribute("tabindex"));
      }
      control.tabIndex = index === stop.current.stopIndex ? 0 : -1;
    });
  }, [list]);

  // O commit da fileira já aplicou: o aviso do observer das mutações desse
  // mesmo commit (que chega numa microtarefa logo depois) é pulado.
  const appliedInCommit = useRef(false);
  useLayoutEffect(() => {
    if (!enabled) return;
    apply();
    appliedInCommit.current = true;
    queueMicrotask(() => {
      appliedInCommit.current = false;
    });
  });

  // Focável montado depois pelo estado do próprio item (sem commit da
  // fileira) também sai do Tab: a lista é observada. Só mutação com elemento
  // (texto não muda focável), e uma passada por lote de mutações.
  useEffect(() => {
    if (!enabled || !list) return;
    const restore = touched.current;
    apply();
    const observer = new MutationObserver((records) => {
      if (appliedInCommit.current) return;
      const touchesElement = records.some((record) =>
        [...record.addedNodes, ...record.removedNodes].some((node) => node instanceof Element),
      );
      if (touchesElement) apply();
    });
    observer.observe(list, { childList: true, subtree: true });
    return () => {
      observer.disconnect();
      for (const [control, original] of restore) {
        if (original === null) control.removeAttribute("tabindex");
        else control.setAttribute("tabindex", original);
      }
      restore.clear();
    };
  }, [enabled, list, apply]);

  return useCallback(
    (event: KeyboardEvent<HTMLElement>) => {
      if (!enabled || !list || event.defaultPrevented) return;
      // Num campo de texto, `←`/`→`, `Home` e `End` movem o cursor: ficam com ele.
      if (event.target instanceof Element && event.target.closest(TEXT_FIELD)) return;
      const items = Array.from(list.children);
      const current = items.findIndex((item) => item.contains(event.target as Node));
      if (current < 0) return;
      const rtl = getComputedStyle(list).direction === "rtl";
      const forward = rtl ? "ArrowLeft" : "ArrowRight";
      const backward = rtl ? "ArrowRight" : "ArrowLeft";
      const candidates = items.map((_, index) => index).filter((index) => !skip[index]);
      let target: number | undefined;
      if (event.key === forward) target = candidates.find((index) => index > current);
      else if (event.key === backward) target = candidates.filter((index) => index < current).pop();
      else if (event.key === "Home") target = candidates[0];
      else if (event.key === "End") target = candidates[candidates.length - 1];
      else return;
      event.preventDefault();
      if (target === undefined || target === current) return;
      itemControl(items[target])?.focus();
    },
    [enabled, list, skip],
  );
}
