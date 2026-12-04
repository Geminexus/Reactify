import { useLayoutEffect, useRef, useState, type RefObject } from "react";

/**
 * Store de medida (interno): um `ResizeObserver` só para o kit inteiro, com
 * registro por elemento.
 *
 * Ciclo de vida: o observer nasce na primeira assinatura e é descartado
 * quando sai o último elemento. O callback entra no registro antes do
 * `observe()`, porque um observer pode avisar dentro dele.
 */

type ResizeCallback = (entry: ResizeObserverEntry) => void;

/** O elemento, ou a ref que aponta para ele. Ref de elemento que monta depois pede ref por estado. */
export type ElementTarget = RefObject<Element | null> | Element | null;

const callbacks = new Map<Element, Set<ResizeCallback>>();
let observer: ResizeObserver | undefined;
let batch = 0;

/**
 * O número do aviso em curso do observer: quem reage a vários elementos e
 * quer agir uma vez por aviso compara com o do último que agiu.
 */
export function resizeBatch(): number {
  return batch;
}

function dispatch(entries: ResizeObserverEntry[]) {
  batch += 1;
  // Um callback que lança não cala os outros: o primeiro erro sobe no fim.
  let failed = false;
  let error: unknown;
  for (const entry of entries) {
    for (const callback of [...(callbacks.get(entry.target) ?? [])]) {
      try {
        callback(entry);
      } catch (caught) {
        if (!failed) error = caught;
        failed = true;
      }
    }
  }
  if (failed) throw error;
}

/**
 * Chama `callback` a cada mudança de tamanho do elemento, pelo observer
 * compartilhado. Devolve a função que desfaz a assinatura. Sem
 * `ResizeObserver` (servidor), não faz nada.
 */
export function observeResize(element: Element, callback: ResizeCallback): () => void {
  if (typeof ResizeObserver === "undefined") return () => {};
  let set = callbacks.get(element);
  const first = set === undefined;
  if (!set) {
    set = new Set();
    callbacks.set(element, set);
  }
  set.add(callback);
  if (first) {
    observer ??= new ResizeObserver(dispatch);
    observer.observe(element);
  }
  const own = set;
  return () => {
    own.delete(callback);
    if (own.size > 0 || callbacks.get(element) !== own) return;
    callbacks.delete(element);
    observer?.unobserve(element);
    if (callbacks.size === 0) {
      observer?.disconnect();
      observer = undefined;
    }
  };
}

/** O elemento do alvo (a ref lida na hora). */
export function resolveTarget(target: ElementTarget): Element | null {
  if (target === null) return null;
  return target instanceof Element ? target : target.current;
}

/**
 * Largura da content box (a mesma do container query do CSS): o
 * `contentRect` da entrada do observer ou, sem ela, o `clientWidth` menos o
 * padding.
 */
export function contentWidth(element: Element, entry?: ResizeObserverEntry): number {
  if (entry) return entry.contentRect.width;
  const style = getComputedStyle(element);
  const padding =
    (Number.parseFloat(style.paddingLeft) || 0) + (Number.parseFloat(style.paddingRight) || 0);
  return Math.max(0, element.clientWidth - padding);
}

/**
 * Uma medida do elemento, refeita a cada mudança de tamanho dele. Mede na
 * hora em que assina (sem entrada) e a cada aviso do observer (com ela). O
 * estado só muda quando o valor muda (`Object.is`): medida que devolve um
 * nome ou um booleano não renderiza a cada pixel. `deps` refaz a medida e a
 * assinatura (conteúdo novo que muda a medida sem mudar o tamanho).
 */
export function useElementMeasure<T>(
  target: ElementTarget,
  measure: (element: Element, entry?: ResizeObserverEntry) => T,
  initial: T,
  deps: readonly unknown[] = [],
): T {
  const [value, setValue] = useState(initial);
  const measureRef = useRef(measure);
  // O último valor, fora do estado: medida igual nem chama o `setValue` (o
  // React renderizaria o componente uma vez antes de descartar).
  const valueRef = useRef(initial);
  useLayoutEffect(() => {
    measureRef.current = measure;
  });
  useLayoutEffect(() => {
    const element = resolveTarget(target);
    if (!element) return;
    const update = (entry?: ResizeObserverEntry) => {
      const next = measureRef.current(element, entry);
      if (Object.is(valueRef.current, next)) return;
      valueRef.current = next;
      setValue(next);
    };
    update();
    return observeResize(element, update);
    // eslint-disable-next-line react-hooks/exhaustive-deps -- `deps` é a lista extra de quem chama.
  }, [target, ...deps]);
  return value;
}
