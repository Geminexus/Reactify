import type { HTMLAttributes, ReactNode } from "react";

import { mergePartClass } from "./part-class";
import { cn } from "./utils";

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

/**
 * As props que uma peça repassa a cada subpeça do kit que ela desenha, par do
 * `slots`: `M` mapeia o nome da subpeça às props que a peça deixa trocar (um
 * `Pick` das props da subpeça). Subpeça ou prop fora do mapa não compila.
 *
 * @example
 * slotProps={{ confirmButton: { variant: "tonal" }, dialog: { size: "md" } }}
 */
export type SlotProps<M> = { [K in keyof M]?: Partial<M[K]> };

/**
 * Props do elemento interativo de um item (a aba, o item do menu, o botão da
 * barra), que o `itemProps` de uma peça devolve: eventos, `data-*`, `aria-*`,
 * `className` e `style`. O kit vence nos atributos que ele mesmo põe; em toda
 * peça, `role`, `tabIndex`, `aria-disabled`, `aria-describedby`, `data-slot`,
 * `data-variant` e `data-disabled` nunca vêm do app, e cada peça soma o
 * estado dela (`aria-current`, `aria-selected`, os `data-*` dos `States`).
 * `className` soma; `style` soma por propriedade, e a do kit vence no
 * conflito (a posição e o tamanho que ele calcula). Os eventos encadeiam, o
 * do kit primeiro e o seu depois.
 *
 * @example
 * itemProps={(action) => ({ "data-testid": `acao-${action.id}`, onPointerEnter: preload })}
 */
export type ItemDomProps = Omit<HTMLAttributes<HTMLElement>, "children"> & {
  [key: `data-${string}`]: string | undefined;
};

const isHandlerKey = (key: string) => /^on[A-Z]/.test(key);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null;
}

// Junta os valores de uma chave nas camadas (da mais fraca para a mais forte)
// pela regra da chave. `values` vem sem os `undefined`.
function mergeSlotPropValue(key: string, values: unknown[]): unknown {
  const strongest = values[values.length - 1];
  if (key === "className") return cn(...values.filter((v): v is string => typeof v === "string"));
  if (key === "classNames" || key === "slots") {
    const maps = values.filter(isRecord);
    if (maps.length === 0) return strongest;
    const merged: Record<string, unknown> = {};
    for (const part of new Set(maps.flatMap((map) => Object.keys(map)))) {
      const partValues = maps.map((map) => map[part]).filter((v) => v !== undefined);
      if (partValues.length === 0) continue;
      merged[part] =
        key === "slots" ? partValues[partValues.length - 1] : mergePartClass(partValues);
    }
    return merged;
  }
  if (key === "style") return Object.assign({}, ...values.filter(isRecord));
  if (key === "slotProps") {
    // Subpeça a subpeça, pelas mesmas regras: o `slotProps` de fora não some
    // quando a camada mais forte traz o de outra subpeça.
    const maps = values.filter(isRecord);
    if (maps.length === 0) return strongest;
    const merged: Record<string, unknown> = {};
    for (const piece of new Set(maps.flatMap((map) => Object.keys(map)))) {
      merged[piece] = mergeSlotProps(...maps.map((map) => map[piece] as object | undefined));
    }
    return merged;
  }
  if (key === "ref") {
    return (element: unknown) => {
      const cleanups = values.map((ref) => {
        if (typeof ref === "function") return ref(element) as unknown;
        if (isRecord(ref)) ref.current = element;
        return undefined;
      });
      // Limpeza (React 19): chama a de cada ref; a função sem limpeza recebe
      // `null` e a ref objeto é zerada.
      return () => {
        values.forEach((ref, index) => {
          const cleanup = cleanups[index];
          if (typeof cleanup === "function") cleanup();
          else if (typeof ref === "function") ref(null);
          else if (isRecord(ref)) ref.current = null;
        });
      };
    };
  }
  if (isHandlerKey(key) && values.every((value) => typeof value === "function")) {
    return (...args: unknown[]) => {
      for (let index = values.length - 1; index >= 0; index--) {
        (values[index] as (...handlerArgs: unknown[]) => void)(...args);
      }
    };
  }
  return strongest;
}

/**
 * Junta camadas de props de uma subpeça, da mais fraca para a mais forte: o
 * que a peça passa, os `KitDefaults` (de fora para dentro) e a instância.
 * Camada `undefined` é ignorada; com uma só camada definida, devolve-a como
 * veio.
 *
 * Regras por chave:
 * - valor: vence a camada mais forte que o define (`undefined` não conta,
 *   `null` conta);
 * - `className`: soma pelo `cn`, a mais forte por último;
 * - `classNames`: parte a parte pelo `cn`; parte com função em alguma camada
 *   vira função que avalia cada camada com o estado;
 * - `slots`: parte a parte, vence a mais forte que define (`null` conta);
 * - `on…` (função): encadeadas, a mais forte primeiro, todas rodam;
 * - `style`: raso, por propriedade, vence a mais forte;
 * - `slotProps`: subpeça a subpeça, por estas mesmas regras;
 * - `ref`: composta, todas recebem o elemento (função ou objeto) e a limpeza
 *   chama a de cada uma. A composta é uma função nova a cada chamada: a peça
 *   estabiliza o resultado (`useMemo`) quando houver `ref`.
 *
 * @example
 * <Pagination {...mergeSlotProps<PaginationProps>({ density: "compact" }, slotProps?.pagination)} page={page} />
 */
export function mergeSlotProps<P extends object>(
  ...layers: ReadonlyArray<Partial<P> | undefined>
): Partial<P> {
  const defined = layers.filter((layer): layer is Partial<P> => layer !== undefined);
  if (defined.length === 0) return {};
  if (defined.length === 1) return defined[0];
  const keys = new Set(defined.flatMap((layer) => Object.keys(layer)));
  const merged: Record<string, unknown> = {};
  for (const key of keys) {
    const values = defined
      .map((layer) => (layer as Record<string, unknown>)[key])
      .filter((value) => value !== undefined);
    if (values.length === 0) continue;
    merged[key] = values.length === 1 ? values[0] : mergeSlotPropValue(key, values);
  }
  return merged as Partial<P>;
}
