import {
  cssEntries,
  DEFAULT_MOBILE_BREAKPOINT,
  kitBreakpoints,
  mobileOrigin,
  normalizeResponsive,
  responsiveEntries,
  type KitBreakpoint,
  type KitBreakpointName,
  type Responsive,
} from "./breakpoints";
import { warnOnce } from "./dev-warning";
import { useKit } from "./kit-provider";
import { useResponsiveScope, type ResponsiveScope } from "./responsive-scope";

/**
 * Classes de um valor por breakpoint: para cada breakpoint (`base`, `sm`…), a
 * classe de cada valor, pela chave em texto (`true`, `"row"`, `2`). Escreva a
 * tabela com as classes inteiras no fonte (`"md:w-full"`, nunca montada por
 * texto): o Tailwind só gera a classe que lê. Valor que não leva classe de
 * propósito fica com `""`: a chave ausente é valor fora das opções e avisa em
 * dev.
 */
export type ResponsiveTable<V extends string | number | boolean> = Record<
  KitBreakpointName,
  Partial<Record<`${V}`, string>>
>;

/** As duas tabelas de uma prop: a da tela (`md:`) e a do contêiner (`@kit-md:`). */
export interface ResponsiveTables<V extends string | number | boolean> {
  screen: ResponsiveTable<V>;
  container: ResponsiveTable<V>;
}

export interface ResponsiveClassesOptions<V> {
  /** De onde vêm os breakpoints (padrão `screen`); o hook lê do contexto. */
  scope?: ResponsiveScope;
  /** O breakpoint de celular do atalho `mobile` (padrão `md`); o hook lê do provider. */
  mobileBreakpoint?: KitBreakpoint;
  /**
   * O padrão da peça: vale do breakpoint de celular para cima com `mobile` e,
   * num objeto sem `base`, abaixo do primeiro breakpoint dado.
   */
  fallback?: V;
  /** A origem do valor nos avisos de dev (`"Button.block"`). */
  label?: string;
}

/**
 * As classes de um valor responsivo, lidas das tabelas estáticas da peça: a da
 * tela ou, com `scope: "container"`, a do contêiner. Valor simples dá só a
 * classe da base; `undefined`, `""`. O atalho `mobile` vira a base e o
 * `fallback` no `mobileBreakpoint`, sempre pela tabela da tela (`mobile` é o
 * aparelho, mesmo no contêiner); num objeto sem `base`, o `fallback` vale
 * abaixo do primeiro breakpoint dado. Dentro de componente, prefira o
 * `useResponsiveClasses`, que lê o escopo e o breakpoint de celular sozinho.
 *
 * @example
 * responsiveClasses({ base: true, md: false }, blockTables); // "w-full md:w-auto"
 */
export function responsiveClasses<V extends string | number | boolean>(
  value: Responsive<V> | undefined,
  tables: ResponsiveTables<V>,
  options: ResponsiveClassesOptions<V> = {},
): string {
  if (value === undefined) return "";
  const {
    scope = "screen",
    mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT,
    fallback,
    label,
  } = options;
  return cssEntries(value, { scope, mobileBreakpoint, fallback, label })
    .map(([breakpoint, item, at]) => {
      const found = tables[at][breakpoint][`${item}`];
      // Valor fora da tabela (por cast ou JS) não falha calado.
      if (found === undefined) {
        warnOnce(
          `${label ? `${label}: ` : ""}"${String(item)}" não é um valor aceito; ` +
            `o breakpoint \`${breakpoint}\` ficou sem classe. Use um dos valores do tipo da prop.`,
        );
      }
      return found;
    })
    .filter(Boolean)
    .join(" ");
}

/**
 * O `responsiveClasses` com o escopo (`ResponsiveScopeProvider`) e o breakpoint
 * de celular (`display.mobileBreakpoint` do `KitProvider`) em vigor. `label`
 * (`"Button.block"`) abre os avisos de dev.
 *
 * @example
 * const width = useResponsiveClasses(block, blockTables, false, "Button.block");
 */
export function useResponsiveClasses<V extends string | number | boolean>(
  value: Responsive<V> | undefined,
  tables: ResponsiveTables<V>,
  fallback?: V,
  label?: string,
): string {
  const scope = useResponsiveScope();
  const { mobileBreakpoint } = useKit().display;
  return responsiveClasses(value, tables, { scope, mobileBreakpoint, fallback, label });
}

/**
 * Quando esconder: `true` sempre; um breakpoint (`"md"`, o mesmo que
 * `{ md: true }`) dele para cima; `"mobile"` abaixo do breakpoint de celular;
 * ou um objeto por breakpoint (`{ base: true, md: false }`). `false` não
 * esconde.
 */
export type HideValue = boolean | KitBreakpointName | "mobile" | Responsive<boolean>;

export interface HideClassOptions {
  /** De onde vêm os breakpoints (padrão `screen`). */
  scope?: ResponsiveScope;
  /** O breakpoint de celular de `"mobile"` (padrão `md`). */
  mobileBreakpoint?: KitBreakpoint;
  /** A origem do valor nos avisos de dev (`"Card.hide"`). */
  label?: string;
}

const HIDE_NAMES: readonly string[] = ["base", ...kitBreakpoints, "mobile"];

// Fim de uma faixa escondida: o breakpoint onde ela para, ou `end` (vai até o fim).
type RangeEnd = KitBreakpoint | "end";

// Uma classe por faixa `[início, fim)`, com o display natural fora dela: nunca
// `block`/`flex` para mostrar de novo (quebraria a raiz que é grid ou inline-flex).
// Texto inteiro no fonte, para o Tailwind gerar.
const screenHide: Record<KitBreakpointName, Partial<Record<RangeEnd, string>>> = {
  base: {
    sm: "max-sm:hidden",
    md: "max-md:hidden",
    lg: "max-lg:hidden",
    xl: "max-xl:hidden",
    end: "hidden",
  },
  sm: { md: "sm:max-md:hidden", lg: "sm:max-lg:hidden", xl: "sm:max-xl:hidden", end: "sm:hidden" },
  md: { lg: "md:max-lg:hidden", xl: "md:max-xl:hidden", end: "md:hidden" },
  lg: { xl: "lg:max-xl:hidden", end: "lg:hidden" },
  xl: { end: "xl:hidden" },
};

const containerHide: Record<KitBreakpointName, Partial<Record<RangeEnd, string>>> = {
  base: {
    sm: "@max-kit-sm:hidden",
    md: "@max-kit-md:hidden",
    lg: "@max-kit-lg:hidden",
    xl: "@max-kit-xl:hidden",
    end: "hidden",
  },
  sm: {
    md: "@kit-sm:@max-kit-md:hidden",
    lg: "@kit-sm:@max-kit-lg:hidden",
    xl: "@kit-sm:@max-kit-xl:hidden",
    end: "@kit-sm:hidden",
  },
  md: { lg: "@kit-md:@max-kit-lg:hidden", xl: "@kit-md:@max-kit-xl:hidden", end: "@kit-md:hidden" },
  lg: { xl: "@kit-lg:@max-kit-xl:hidden", end: "@kit-lg:hidden" },
  xl: { end: "@kit-xl:hidden" },
};

/**
 * A classe que esconde por breakpoint, para um elemento nativo (as peças do kit
 * têm a prop `hide`). Só CSS: segura na pré-renderização. Cada faixa escondida
 * vira variantes de mínimo e máximo (`{ sm: true, lg: false }` dá
 * `sm:max-lg:hidden`), e fora dela o elemento fica com o display dele. No
 * escopo de contêiner, as variantes `@kit-`/`@max-kit-` (o contêiner precisa
 * de `@container`); `"mobile"` é o aparelho e segue a tela em qualquer escopo
 * (`max-md:hidden`). Breakpoint antes do primeiro citado mostra; só `true`
 * esconde (objeto vazio não esconde). Texto fora de `base`, `sm`…`xl` e
 * `mobile` gera `console.error` em dev e não esconde; num objeto, a chave fora
 * deles (`{ tablet: true }`) gera o mesmo aviso e é ignorada.
 *
 * @example
 * <span className={hideClass("mobile")}>Exportar pedidos</span> // some no celular
 */
export function hideClass(value: HideValue | undefined, options: HideClassOptions = {}): string {
  if (value === undefined || value === false) return "";
  const { scope = "screen", mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT, label } = options;
  if (typeof value === "string" && !HIDE_NAMES.includes(value)) {
    warnOnce(
      `${label ? `${label}: ` : ""}hide "${value}" não é um breakpoint; nada foi escondido. ` +
        "Use `true`, `base`, `sm`, `md`, `lg`, `xl`, `mobile` ou um objeto por breakpoint.",
    );
    return "";
  }
  const byBreakpoint: Responsive<boolean> =
    typeof value === "string" ? { [value]: true } : knownKeys(value, label);
  const normalized = normalizeResponsive(byBreakpoint, mobileBreakpoint, false, label);
  // `mobile` é o aparelho: segue a tela mesmo num escopo de contêiner.
  const fromMobile = mobileOrigin(byBreakpoint, mobileBreakpoint) !== undefined;
  const table = scope === "container" && !fromMobile ? containerHide : screenHide;
  const at = Object.fromEntries(responsiveEntries(normalized)) as Partial<
    Record<KitBreakpointName, unknown>
  >;

  // Percorre os breakpoints de baixo para cima e fecha uma faixa a cada vez
  // que o valor volta a `false`. Só `true` esconde.
  const classes: Array<string | undefined> = [];
  let start: KitBreakpointName = "base";
  let hidden = at.base === true;
  for (const breakpoint of kitBreakpoints) {
    const next = at[breakpoint] === undefined ? hidden : at[breakpoint] === true;
    if (next && !hidden) start = breakpoint;
    if (!next && hidden) classes.push(table[start][breakpoint]);
    hidden = next;
  }
  if (hidden) classes.push(table[start].end);
  return classes.filter(Boolean).join(" ");
}

// O objeto sem as chaves que não são breakpoint (`{ tablet: true }`), com o
// aviso de dev que diz quais ficaram de fora; o resto do objeto segue valendo.
function knownKeys(value: boolean | Responsive<boolean>, label: string | undefined) {
  if (typeof value !== "object" || value === null) return value;
  const unknown = Object.keys(value).filter((key) => !HIDE_NAMES.includes(key));
  if (unknown.length === 0) return value;
  warnOnce(
    `${label ? `${label}: ` : ""}hide com ${unknown.map((key) => `\`${key}\``).join(", ")}, ` +
      "que não é breakpoint; a chave foi ignorada. Use `base`, `sm`, `md`, `lg`, `xl` ou `mobile`.",
  );
  return Object.fromEntries(
    Object.entries(value).filter(([key]) => HIDE_NAMES.includes(key)),
  ) as Responsive<boolean>;
}

/**
 * A classe do `hide` com o escopo (`ResponsiveScopeProvider`) e o breakpoint
 * de celular (`display.mobileBreakpoint`) em vigor: é o que a prop `hide` das
 * peças usa, para a peça própria do app esconder igual. `label` dá nome ao
 * aviso de dev de um valor inválido. Sem React, use `hideClass`.
 *
 * @example
 * function OrderTotals({ hide }: { hide?: HideValue }) {
 *   return <aside className={useHideClass(hide, "OrderTotals.hide")}>…</aside>;
 * }
 */
export function useHideClass(value: HideValue | undefined, label?: string): string {
  const scope = useResponsiveScope();
  const { mobileBreakpoint } = useKit().display;
  return hideClass(value, { scope, mobileBreakpoint, label });
}
