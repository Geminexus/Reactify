import {
  DEFAULT_MOBILE_BREAKPOINT,
  kitBreakpoints,
  normalizeResponsive,
  responsiveEntries,
  type KitBreakpoint,
  type KitBreakpointName,
  type Responsive,
} from "./breakpoints";
import { useKit } from "./kit-provider";
import { useResponsiveScope, type ResponsiveScope } from "./responsive-scope";

/**
 * Classes de um valor por breakpoint: para cada breakpoint (`base`, `sm`…), a
 * classe de cada valor, pela chave em texto (`true`, `"row"`, `2`). Escreva a
 * tabela com as classes inteiras no fonte (`"md:w-full"`, nunca montada por
 * texto): o Tailwind só gera a classe que lê.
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
  /** O padrão da peça, que vale do breakpoint de celular para cima com `mobile`. */
  fallback?: V;
}

/**
 * As classes de um valor responsivo, lidas das tabelas estáticas da peça: a da
 * tela ou, com `scope: "container"`, a do contêiner. Valor simples dá só a
 * classe da base; `undefined`, `""`. O atalho `mobile` vira a base e o
 * `fallback` no `mobileBreakpoint`. Dentro de componente, prefira o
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
  const { scope = "screen", mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT, fallback } = options;
  const table = tables[scope];
  return responsiveEntries(value, { mobileBreakpoint, fallback })
    .map(([breakpoint, item]) => table[breakpoint][`${item}`])
    .filter(Boolean)
    .join(" ");
}

/**
 * O `responsiveClasses` com o escopo (`ResponsiveScopeProvider`) e o breakpoint
 * de celular (`display.mobileBreakpoint` do `KitProvider`) em vigor.
 *
 * @example
 * const width = useResponsiveClasses(block, blockTables, false);
 */
export function useResponsiveClasses<V extends string | number | boolean>(
  value: Responsive<V> | undefined,
  tables: ResponsiveTables<V>,
  fallback?: V,
): string {
  const scope = useResponsiveScope();
  const { mobileBreakpoint } = useKit().display;
  return responsiveClasses(value, tables, { scope, mobileBreakpoint, fallback });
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
}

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
 * de `@container`). Breakpoint antes do primeiro citado mostra.
 *
 * @example
 * <span className={hideClass("mobile")}>Exportar pedidos</span> // some no celular
 */
export function hideClass(value: HideValue | undefined, options: HideClassOptions = {}): string {
  if (value === undefined || value === false) return "";
  const { scope = "screen", mobileBreakpoint = DEFAULT_MOBILE_BREAKPOINT } = options;
  const byBreakpoint: Responsive<boolean> = typeof value === "string" ? { [value]: true } : value;
  const normalized = normalizeResponsive(byBreakpoint, mobileBreakpoint, false);
  const table = scope === "container" ? containerHide : screenHide;
  const at = Object.fromEntries(responsiveEntries(normalized)) as Partial<
    Record<KitBreakpointName, boolean>
  >;

  // Percorre os breakpoints de baixo para cima e fecha uma faixa a cada vez
  // que o valor volta a `false`.
  const classes: Array<string | undefined> = [];
  let start: KitBreakpointName = "base";
  let hidden = at.base ?? false;
  for (const breakpoint of kitBreakpoints) {
    const next = at[breakpoint] ?? hidden;
    if (next && !hidden) start = breakpoint;
    if (!next && hidden) classes.push(table[start][breakpoint]);
    hidden = next;
  }
  if (hidden) classes.push(table[start].end);
  return classes.filter(Boolean).join(" ");
}
