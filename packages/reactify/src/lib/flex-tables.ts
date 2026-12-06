import type { CSSProperties } from "react";

import {
  cssEntries,
  responsiveEntries,
  type KitBreakpoint,
  type KitBreakpointName,
  type Responsive,
  type ResponsiveOptions,
} from "./breakpoints";
import { useKit } from "./kit-provider";
import type { ResponsiveTables } from "./responsive-classes";
import { useResponsiveScope, type ResponsiveScope } from "./responsive-scope";
import { spaceScale, type SpaceToken } from "./space";

// As tabelas de classes e o `gap` das peças flex (`Row`, `Col`, `Stack`), da
// tela e do contêiner. Interno: a `row.tsx` reexporta só o que já era público
// (`alignClasses`, `justifyClasses`, `gapStyle` e os tipos).

/** Alinhamento no eixo cruzado de um contêiner flex. */
export type FlexAlign = "start" | "center" | "end" | "stretch" | "baseline";

/** Distribuição no eixo principal de um contêiner flex. */
export type FlexJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

/**
 * Classes por breakpoint (uma por breakpoint, não por valor), da tela e do
 * contêiner. As que ligam variáveis por breakpoint (`gap`, largura da `Col`).
 *
 * @internal
 */
export type BreakpointClassTables = Record<ResponsiveScope, Record<KitBreakpointName, string>>;

/**
 * Classes de `align-items` por breakpoint da tela, em tabela literal (o Tailwind
 * só gera o que está escrito inteiro no fonte). A do contêiner está em
 * `flexAlignTables`.
 */
export const alignClasses: Record<"base" | KitBreakpoint, Record<FlexAlign, string>> = {
  base: {
    start: "items-start",
    center: "items-center",
    end: "items-end",
    stretch: "items-stretch",
    baseline: "items-baseline",
  },
  sm: {
    start: "sm:items-start",
    center: "sm:items-center",
    end: "sm:items-end",
    stretch: "sm:items-stretch",
    baseline: "sm:items-baseline",
  },
  md: {
    start: "md:items-start",
    center: "md:items-center",
    end: "md:items-end",
    stretch: "md:items-stretch",
    baseline: "md:items-baseline",
  },
  lg: {
    start: "lg:items-start",
    center: "lg:items-center",
    end: "lg:items-end",
    stretch: "lg:items-stretch",
    baseline: "lg:items-baseline",
  },
  xl: {
    start: "xl:items-start",
    center: "xl:items-center",
    end: "xl:items-end",
    stretch: "xl:items-stretch",
    baseline: "xl:items-baseline",
  },
};

/**
 * As tabelas de `align-items` da tela (`alignClasses`) e do contêiner
 * (`@kit-md:`), lidas pelo escopo de breakpoint em vigor.
 *
 * @internal
 */
export const flexAlignTables: ResponsiveTables<FlexAlign> = {
  screen: alignClasses,
  container: {
    base: alignClasses.base,
    sm: {
      start: "@kit-sm:items-start",
      center: "@kit-sm:items-center",
      end: "@kit-sm:items-end",
      stretch: "@kit-sm:items-stretch",
      baseline: "@kit-sm:items-baseline",
    },
    md: {
      start: "@kit-md:items-start",
      center: "@kit-md:items-center",
      end: "@kit-md:items-end",
      stretch: "@kit-md:items-stretch",
      baseline: "@kit-md:items-baseline",
    },
    lg: {
      start: "@kit-lg:items-start",
      center: "@kit-lg:items-center",
      end: "@kit-lg:items-end",
      stretch: "@kit-lg:items-stretch",
      baseline: "@kit-lg:items-baseline",
    },
    xl: {
      start: "@kit-xl:items-start",
      center: "@kit-xl:items-center",
      end: "@kit-xl:items-end",
      stretch: "@kit-xl:items-stretch",
      baseline: "@kit-xl:items-baseline",
    },
  },
};

/**
 * Classes de `justify-content` por breakpoint da tela, em tabela literal. A do
 * contêiner está em `flexJustifyTables`.
 */
export const justifyClasses: Record<"base" | KitBreakpoint, Record<FlexJustify, string>> = {
  base: {
    start: "justify-start",
    center: "justify-center",
    end: "justify-end",
    between: "justify-between",
    around: "justify-around",
    evenly: "justify-evenly",
  },
  sm: {
    start: "sm:justify-start",
    center: "sm:justify-center",
    end: "sm:justify-end",
    between: "sm:justify-between",
    around: "sm:justify-around",
    evenly: "sm:justify-evenly",
  },
  md: {
    start: "md:justify-start",
    center: "md:justify-center",
    end: "md:justify-end",
    between: "md:justify-between",
    around: "md:justify-around",
    evenly: "md:justify-evenly",
  },
  lg: {
    start: "lg:justify-start",
    center: "lg:justify-center",
    end: "lg:justify-end",
    between: "lg:justify-between",
    around: "lg:justify-around",
    evenly: "lg:justify-evenly",
  },
  xl: {
    start: "xl:justify-start",
    center: "xl:justify-center",
    end: "xl:justify-end",
    between: "xl:justify-between",
    around: "xl:justify-around",
    evenly: "xl:justify-evenly",
  },
};

/**
 * As tabelas de `justify-content` da tela (`justifyClasses`) e do contêiner
 * (`@kit-md:`), lidas pelo escopo de breakpoint em vigor.
 *
 * @internal
 */
export const flexJustifyTables: ResponsiveTables<FlexJustify> = {
  screen: justifyClasses,
  container: {
    base: justifyClasses.base,
    sm: {
      start: "@kit-sm:justify-start",
      center: "@kit-sm:justify-center",
      end: "@kit-sm:justify-end",
      between: "@kit-sm:justify-between",
      around: "@kit-sm:justify-around",
      evenly: "@kit-sm:justify-evenly",
    },
    md: {
      start: "@kit-md:justify-start",
      center: "@kit-md:justify-center",
      end: "@kit-md:justify-end",
      between: "@kit-md:justify-between",
      around: "@kit-md:justify-around",
      evenly: "@kit-md:justify-evenly",
    },
    lg: {
      start: "@kit-lg:justify-start",
      center: "@kit-lg:justify-center",
      end: "@kit-lg:justify-end",
      between: "@kit-lg:justify-between",
      around: "@kit-lg:justify-around",
      evenly: "@kit-lg:justify-evenly",
    },
    xl: {
      start: "@kit-xl:justify-start",
      center: "@kit-xl:justify-center",
      end: "@kit-xl:justify-end",
      between: "@kit-xl:justify-between",
      around: "@kit-xl:justify-around",
      evenly: "@kit-xl:justify-evenly",
    },
  },
};

/**
 * Espaço entre os itens: um token vale para os dois eixos; `{ x, y }` dá um por
 * eixo e o lado omitido herda o do breakpoint anterior.
 */
export type FlexGap = SpaceToken | { x?: SpaceToken; y?: SpaceToken };

const spaceLength = (token: SpaceToken) => `calc(var(--spacing) * ${spaceScale[token]})`;

/**
 * Traduz um `gap` responsivo em variáveis CSS por breakpoint: `--<prefixo>x-<breakpoint>`
 * e `--<prefixo>y-<breakpoint>`. O breakpoint `base` sempre sai (parte de `fallback`);
 * os demais só saem se vierem em `gap`. Um token vale para x e y; o lado
 * omitido herda o do breakpoint anterior. Cada componente liga as variáveis às
 * suas classes literais. `{ mobile: v }` vale `v` abaixo do breakpoint de
 * celular (`options.mobileBreakpoint`, padrão `md`) e, dele para cima, o
 * `fallback`.
 *
 * @example
 * gapStyle({ base: "sm", md: { x: "xl" } }, "rg");
 * // { "--rgx-base": ..2.., "--rgy-base": ..2.., "--rgx-md": ..10.., "--rgy-md": ..2.. }
 */
export function gapStyle(
  gap: Responsive<FlexGap> | undefined,
  prefix: string,
  fallback: SpaceToken = "md",
  options: Pick<ResponsiveOptions<FlexGap>, "mobileBreakpoint" | "label"> = {},
): CSSProperties {
  const entries = responsiveEntries<FlexGap>(gap, { ...options, fallback });
  const vars: Record<string, string> = {};
  let x = fallback;
  let y = fallback;
  if (entries[0]?.[0] !== "base") {
    vars[`--${prefix}x-base`] = spaceLength(x);
    vars[`--${prefix}y-base`] = spaceLength(y);
  }
  for (const [breakpoint, value] of entries) {
    if (typeof value === "string") {
      x = value;
      y = value;
    } else {
      x = value.x ?? x;
      y = value.y ?? y;
    }
    vars[`--${prefix}x-${breakpoint}`] = spaceLength(x);
    vars[`--${prefix}y-${breakpoint}`] = spaceLength(y);
  }
  return vars as CSSProperties;
}

/**
 * O `gap` de uma peça flex: as variáveis por breakpoint (`gapStyle`, com o
 * prefixo dado) e as classes de `tables` no escopo em vigor, do `base`
 * (sempre) e dos breakpoints em que o `gap` tem valor. `{ mobile: v }` volta,
 * acima do breakpoint de celular do provider, ao padrão `md`.
 */
export function useFlexGap(
  gap: Responsive<FlexGap>,
  prefix: string,
  tables: BreakpointClassTables,
  label: string,
): { classes: string[]; style: CSSProperties } {
  const scope = useResponsiveScope();
  const { mobileBreakpoint } = useKit().display;
  const options = { mobileBreakpoint, label };
  // A `base` sempre sai (o fallback a preenche); o que vem de `mobile` segue a tela.
  const entries = cssEntries<FlexGap>(gap, { ...options, fallback: "md", scope });
  return {
    classes: entries.map(([breakpoint, , at]) => tables[at][breakpoint]),
    style: gapStyle(gap, prefix, "md", options),
  };
}
