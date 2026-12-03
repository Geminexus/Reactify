import type { ReactNode } from "react";

/**
 * Classes por parte interna de um componente (`classNames`). `P` é a união
 * das partes, derivada do `xParts` `as const` que o componente exporta: parte
 * desconhecida não compila. A raiz não é parte; ela é o `className`.
 *
 * Nos padrões (`KitProvider.defaults` e `KitDefaults`), as classes de cada
 * nível somam pelo `cn` do kit, de fora para dentro e por último a instância;
 * no conflito, vence a mais interna.
 */
export type ClassNames<P extends string> = Partial<Record<P, string>>;

/**
 * Slot em forma de função: recebe as variáveis da parte e `renderDefault`,
 * que desenha o conteúdo padrão (para embrulhá-lo em vez de trocá-lo).
 */
export type SlotRender<V> = (vars: V, renderDefault: () => ReactNode) => ReactNode;

/**
 * Conteúdo de uma parte (`slots`): um nó, que substitui o padrão, ou uma
 * função (`SlotRender`). `null` é "sem conteúdo". O kit mantém o elemento, o
 * papel, o rótulo e o foco em volta, salvo exceção declarada pelo componente.
 */
export type Slot<V> = ReactNode | SlotRender<V>;

/**
 * `M` mapeia cada parte às variáveis que o slot dela recebe. Nos padrões, o
 * nível mais específico que define a parte substitui os outros.
 */
export type Slots<M> = { [K in keyof M]?: Slot<M[K]> };

/**
 * Se um nó desenha algo: `null`, `undefined`, `false`, `true` e `""` não
 * desenham. Serve às partes que não podem ficar vazias (as que dão nome
 * acessível) e às guardas de conteúdo opcional, em que `0` ainda é conteúdo.
 */
export function hasContent(node: ReactNode): boolean {
  return node !== null && node !== undefined && typeof node !== "boolean" && node !== "";
}

/**
 * Desenha um slot. `undefined`: o padrão; função: chamada com as variáveis e
 * o padrão; nó (inclusive `null`): ele.
 */
export function renderSlot<V>(
  slot: Slot<V> | undefined,
  vars: V,
  renderDefault: () => ReactNode,
): ReactNode {
  if (slot === undefined) return renderDefault();
  if (typeof slot === "function") return slot(vars, renderDefault);
  return slot;
}
