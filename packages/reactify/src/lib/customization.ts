import type { ReactNode } from "react";

/**
 * A classe de uma parte: uma string ou uma função do estado da peça, que
 * devolve a classe daquele estado (`undefined` não soma nada).
 *
 * @example
 * const spinner: ClassNameValue<{ loading: boolean }> = ({ loading }) =>
 *   loading ? "opacity-100" : undefined;
 */
export type ClassNameValue<S> = string | ((state: S) => string | undefined);

/**
 * Classes por parte interna de um componente (`classNames`). `P` é a união
 * das partes, derivada do `xParts` `as const` que o componente exporta: parte
 * desconhecida não compila. A raiz não é parte; ela é o `className`.
 *
 * `S` é o estado que a peça passa às classes (`{ loading, disabled }`): com
 * ele, cada parte aceita também uma função do estado (`ClassNameValue<S>`);
 * sem ele, só string.
 *
 * Nos padrões (`KitProvider.defaults` e `KitDefaults`), as classes de cada
 * nível somam pelo `cn` do kit, de fora para dentro e por último a instância;
 * no conflito, vence a mais interna. String e função se misturam entre os
 * níveis: cada função é avaliada com o estado, e a que devolve `undefined` não
 * apaga as classes dos outros níveis.
 *
 * @example
 * const classNames: ClassNames<"spinner", { loading: boolean }> = {
 *   spinner: ({ loading }) => (loading ? "text-primary" : undefined),
 * };
 */
export type ClassNames<P extends string, S = never> = Partial<
  Record<P, [S] extends [never] ? string : ClassNameValue<S>>
>;

/**
 * Um atributo `data-*` estável de uma peça, para o CSS e os testes de quem
 * usa. Cada peça com estado lista os seus em `<nome>States` (`buttonStates`,
 * `chipStates`…), ao lado de `<nome>Parts`.
 *
 * Sem `values`, o atributo é booleano: presente só quando o estado é
 * verdadeiro e ausente quando é falso. O valor do booleano não faz parte do
 * contrato (pode vir `"true"` ou `""`): use `[data-x]`, ou `data-x:` no
 * Tailwind. Com `values`, é enumerado e traz sempre um deles
 * (`data-orientation="vertical"`).
 *
 * @example
 * const states = [
 *   { part: "root", attr: "data-loading", when: "Em andamento (`loading`)." },
 * ] as const satisfies readonly StateAttribute<"label">[];
 */
export interface StateAttribute<P extends string = string> {
  /**
   * O elemento que leva o atributo: `root` (a raiz), uma das partes da peça ou
   * uma lista delas, quando o mesmo atributo aparece em mais de uma.
   */
  part: P | "root" | readonly (P | "root")[];
  /** O nome do atributo, sempre `data-*`. */
  attr: `data-${string}`;
  /** Os valores do atributo enumerado. Sem eles, é booleano (presente ou ausente). */
  values?: readonly string[];
  /** Quando o atributo aparece (ou o que cada valor quer dizer), em uma frase. */
  when: string;
}

/**
 * A classe de uma parte para o estado atual: a string como veio, a função
 * chamada com o estado, `undefined` sem valor. Para a peça própria que aceita
 * `ClassNames<P, S>`: `cn(base, resolvePartClass(classNames?.label, state))`.
 *
 * @example
 * resolvePartClass(({ loading }) => (loading ? "opacity-60" : undefined), { loading: true });
 * // "opacity-60"
 */
export function resolvePartClass<S>(
  value: ClassNameValue<S> | undefined,
  state: S,
): string | undefined {
  return typeof value === "function" ? value(state) : value;
}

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
