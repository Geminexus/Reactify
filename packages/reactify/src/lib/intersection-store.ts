/**
 * Store de interseção (interno): um `IntersectionObserver` por combinação de
 * `root`, `rootMargin` e `threshold`, com registro por elemento, no molde do
 * `resize-store`.
 *
 * Ciclo de vida: o observer de cada combinação nasce na primeira assinatura e
 * faz `disconnect()` quando sai o último elemento. O callback entra no
 * registro antes do `observe()`, porque um observer pode avisar dentro dele.
 */

type IntersectionCallback = (entry: IntersectionObserverEntry) => void;

export interface IntersectionOptions {
  /** O rolador que conta como área visível; `null` (padrão) é a tela. */
  root?: Element | null;
  /** Margem em volta do `root`, no formato do CSS. Padrão `"0px"`. */
  rootMargin?: string;
  /** Fração do alvo à vista que dispara o aviso (0 a 1). Padrão `0`. */
  threshold?: number;
}

interface Group {
  observer: IntersectionObserver;
  callbacks: Map<Element, Set<IntersectionCallback>>;
}

// Por raiz (a tela é `null`) e, dentro dela, por `rootMargin` + `threshold`.
const groups = new Map<Element | null, Map<string, Group>>();

function dispatch(group: Group, entries: IntersectionObserverEntry[]) {
  // Um callback que lança não cala os outros: o primeiro erro sobe no fim.
  let failed = false;
  let error: unknown;
  for (const entry of entries) {
    for (const callback of [...(group.callbacks.get(entry.target) ?? [])]) {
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
 * Chama `callback` a cada mudança de interseção do elemento com o `root`,
 * pelo observer compartilhado das mesmas opções. Devolve a função que desfaz
 * a assinatura (chamá-la de novo não faz nada). Sem `IntersectionObserver`
 * (servidor), não faz nada.
 */
export function observeIntersection(
  element: Element,
  callback: IntersectionCallback,
  { root = null, rootMargin = "0px", threshold = 0 }: IntersectionOptions = {},
): () => void {
  if (typeof IntersectionObserver === "undefined") return () => {};
  const key = `${rootMargin}|${threshold}`;
  let byOptions = groups.get(root);
  if (!byOptions) {
    byOptions = new Map();
    groups.set(root, byOptions);
  }
  let group = byOptions.get(key);
  if (!group) {
    const created: Group = {
      callbacks: new Map(),
      observer: new IntersectionObserver((entries) => dispatch(created, entries), {
        root,
        rootMargin,
        threshold,
      }),
    };
    group = created;
    byOptions.set(key, group);
  }
  let set = group.callbacks.get(element);
  const first = set === undefined;
  if (!set) {
    set = new Set();
    group.callbacks.set(element, set);
  }
  set.add(callback);
  if (first) group.observer.observe(element);

  const own = group;
  const ownSet = set;
  const options = byOptions;
  let active = true;
  return () => {
    if (!active) return;
    active = false;
    ownSet.delete(callback);
    if (ownSet.size > 0 || own.callbacks.get(element) !== ownSet) return;
    own.callbacks.delete(element);
    own.observer.unobserve(element);
    if (own.callbacks.size > 0) return;
    own.observer.disconnect();
    if (options.get(key) === own) options.delete(key);
    if (options.size === 0 && groups.get(root) === options) groups.delete(root);
  };
}
