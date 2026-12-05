import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, CSSProperties } from "react";

import {
  kitBreakpoints,
  responsiveEntries,
  type KitBreakpoint,
  type Responsive,
} from "../../../lib/breakpoints";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { spaceScale, type SpaceToken } from "../../../lib/space";

/**
 * Largura de uma `Col` num breakpoint: de 1 a 12 doze avos da `Row`, `"auto"` pela
 * largura do conteúdo e `true` para ocupar o que sobra.
 */
export type ColSpan = 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11 | 12 | "auto" | true;

/** Deslocamento da `Col` em doze avos da `Row`. */
export type ColOffset = 0 | 1 | 2 | 3 | 4 | 5 | 6 | 7 | 8 | 9 | 10 | 11;

/** Ordem visual da `Col`: um número, `first` (antes de todas) ou `last` (depois de todas). */
export type ColOrder = number | "first" | "last";

/** Largura máxima do `Container`: toda, até `max-w-6xl` ou até `max-w-3xl`. */
export type ContainerWidth = "full" | "contained" | "narrow";

// Classes por largura; as limitadas se centram (o Tailwind só gera o que está inteiro no fonte).
const containerWidthClass = {
  full: "w-full",
  contained: "mx-auto w-full max-w-6xl",
  narrow: "mx-auto w-full max-w-3xl",
} as const;

export interface ContainerProps extends useRender.ComponentProps<"div">, KitCommonProps {
  /** Largura máxima: toda, até `max-w-6xl` ou até `max-w-3xl`. Padrão: `contained`. */
  width?: ContainerWidth;
  /** Calhas laterais `px-4 md:px-8`. Padrão: `true`. */
  gutters?: boolean;
}

/**
 * Contêiner de largura: limita e centra o conteúdo (`contained` até 1152px,
 * `narrow` até 768px) e, por padrão, dá as calhas laterais do kit. `width`,
 * `gutters` e `className` aceitam padrão pelo `KitDefaults` (chave
 * `Container`); o `className` soma ao do padrão. `render` troca a tag.
 */
export function Container(allProps: ContainerProps) {
  const {
    width = "contained",
    gutters = true,
    className,
    render,
    ...rest
  } = useKitDefaults("Container", allProps);
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        className: cn("min-w-0", containerWidthClass[width], gutters && "px-4 md:px-8", className),
      },
      rest,
    ),
    render,
    state: { slot: "container", width },
  });
}

/** Alinhamento no eixo cruzado de um contêiner flex. */
export type FlexAlign = "start" | "center" | "end" | "stretch" | "baseline";

/** Distribuição no eixo principal de um contêiner flex. */
export type FlexJustify = "start" | "center" | "end" | "between" | "around" | "evenly";

/**
 * Espaço entre os itens: um token vale para os dois eixos; `{ x, y }` dá um por
 * eixo e o lado omitido herda o do breakpoint anterior.
 */
export type FlexGap = SpaceToken | { x?: SpaceToken; y?: SpaceToken };

/** Alias de `FlexAlign`, mantido para quem já importava `RowAlign`. */
export type RowAlign = FlexAlign;

/** Alias de `FlexJustify`, mantido para quem já importava `RowJustify`. */
export type RowJustify = FlexJustify;

/**
 * Classes de `align-items` por breakpoint, em tabela literal (o Tailwind só gera o
 * que está escrito inteiro no fonte).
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

/** Classes de `justify-content` por breakpoint, em tabela literal. */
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

const spaceLength = (token: SpaceToken) => `calc(var(--spacing) * ${spaceScale[token]})`;

/**
 * Traduz um `gap` responsivo em variáveis CSS por breakpoint: `--<prefixo>x-<breakpoint>`
 * e `--<prefixo>y-<breakpoint>`. O breakpoint `base` sempre sai (parte de `fallback`);
 * os demais só saem se vierem em `gap`. Um token vale para x e y; o lado
 * omitido herda o do breakpoint anterior. Cada componente liga as variáveis às
 * suas classes literais.
 *
 * @example
 * gapStyle({ base: "sm", md: { x: "xl" } }, "rg");
 * // { "--rgx-base": ..2.., "--rgy-base": ..2.., "--rgx-md": ..10.., "--rgy-md": ..2.. }
 */
export function gapStyle(
  gap: Responsive<FlexGap> | undefined,
  prefix: string,
  fallback: SpaceToken = "md",
): CSSProperties {
  const entries = responsiveEntries(gap);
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

// Liga as variáveis do `gap` por breakpoint às duas variáveis que a raiz e as `Col` leem.
const rowGapClasses = {
  base: "[--row-gap-x:var(--rgx-base)] [--row-gap-y:var(--rgy-base)]",
  sm: "sm:[--row-gap-x:var(--rgx-sm)] sm:[--row-gap-y:var(--rgy-sm)]",
  md: "md:[--row-gap-x:var(--rgx-md)] md:[--row-gap-y:var(--rgy-md)]",
  lg: "lg:[--row-gap-x:var(--rgx-lg)] lg:[--row-gap-y:var(--rgy-lg)]",
  xl: "xl:[--row-gap-x:var(--rgx-xl)] xl:[--row-gap-y:var(--rgy-xl)]",
} as const;

export interface RowProps extends Omit<useRender.ComponentProps<"div">, "align">, KitCommonProps {
  /**
   * Espaço entre as colunas, na escala do kit (`none` a `xl`). Um token vale
   * para os dois eixos; `{ x, y }` dá um por eixo; aceita um valor por breakpoint.
   * Padrão: `md` (16px).
   *
   * @example
   * <Row gap={{ x: "lg", y: "xs" }} />
   * <Row gap={{ base: "sm", md: { x: "xl" } }} />
   */
  gap?: Responsive<FlexGap>;
  /**
   * Alinhamento das colunas no eixo vertical; aceita um valor por breakpoint.
   * Padrão: `stretch`.
   *
   * @example
   * <Row align={{ base: "start", md: "center" }} />
   */
  align?: Responsive<FlexAlign>;
  /**
   * Distribuição das colunas na linha; aceita um valor por breakpoint.
   * Padrão: `start`.
   *
   * @example
   * <Row justify={{ base: "start", lg: "between" }} />
   */
  justify?: Responsive<FlexJustify>;
}

/**
 * Linha de 12 colunas que quebra quando falta largura; os filhos são `Col`.
 * `gap`, `align` e `justify` aceitam um valor por breakpoint. `gap` e `className`
 * aceitam padrão pelo `KitDefaults` (chave `Row`); o `className` soma ao do
 * padrão. `render` troca a tag (uma lista vira `render={<ul />}`).
 */
export function Row(allProps: RowProps) {
  const {
    gap = "md",
    align = "stretch",
    justify = "start",
    className,
    style,
    render,
    ...rest
  } = useKitDefaults("Row", allProps);
  const rowStyle = { ...gapStyle(gap, "rg"), ...style };
  const gapBreakpoints = ["base", ...responsiveEntries(gap).map(([breakpoint]) => breakpoint)];
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        style: rowStyle as CSSProperties,
        className: cn(
          "flex min-w-0 flex-wrap gap-x-(--row-gap-x) gap-y-(--row-gap-y)",
          [...new Set(gapBreakpoints)].map(
            (breakpoint) => rowGapClasses[breakpoint as keyof typeof rowGapClasses],
          ),
          responsiveEntries(align).map(([breakpoint, value]) => alignClasses[breakpoint][value]),
          responsiveEntries(justify).map(
            ([breakpoint, value]) => justifyClasses[breakpoint][value],
          ),
          className,
        ),
      },
      rest,
    ),
    render,
    state: { slot: "row" },
  });
}

// Classes por breakpoint, em tabelas literais (o Tailwind só gera o que está
// escrito inteiro no fonte). A largura em doze avos vem da variável do breakpoint.
const spanClass = {
  base: "basis-(--col-base) max-w-(--col-base) grow-0 shrink-0",
  sm: "sm:basis-(--col-sm) sm:max-w-(--col-sm) sm:grow-0 sm:shrink-0",
  md: "md:basis-(--col-md) md:max-w-(--col-md) md:grow-0 md:shrink-0",
  lg: "lg:basis-(--col-lg) lg:max-w-(--col-lg) lg:grow-0 lg:shrink-0",
  xl: "xl:basis-(--col-xl) xl:max-w-(--col-xl) xl:grow-0 xl:shrink-0",
} as const;

const autoClass = {
  base: "basis-auto max-w-full grow-0 shrink-0 w-auto",
  sm: "sm:basis-auto sm:max-w-full sm:grow-0 sm:shrink-0 sm:w-auto",
  md: "md:basis-auto md:max-w-full md:grow-0 md:shrink-0 md:w-auto",
  lg: "lg:basis-auto lg:max-w-full lg:grow-0 lg:shrink-0 lg:w-auto",
  xl: "xl:basis-auto xl:max-w-full xl:grow-0 xl:shrink-0 xl:w-auto",
} as const;

const fillClass = {
  base: "basis-0 max-w-full grow shrink",
  sm: "sm:basis-0 sm:max-w-full sm:grow sm:shrink",
  md: "md:basis-0 md:max-w-full md:grow md:shrink",
  lg: "lg:basis-0 lg:max-w-full lg:grow lg:shrink",
  xl: "xl:basis-0 xl:max-w-full xl:grow xl:shrink",
} as const;

const offsetClass = {
  base: "ms-(--col-offset-base)",
  sm: "sm:ms-(--col-offset-sm)",
  md: "md:ms-(--col-offset-md)",
  lg: "lg:ms-(--col-offset-lg)",
  xl: "xl:ms-(--col-offset-xl)",
} as const;

const orderClass = {
  base: "order-(--col-order-base)",
  sm: "sm:order-(--col-order-sm)",
  md: "md:order-(--col-order-md)",
  lg: "lg:order-(--col-order-lg)",
  xl: "xl:order-(--col-order-xl)",
} as const;

const firstOrder = -9999;
const lastOrder = 9999;

// Largura de `n` doze avos descontando os espaços entre as colunas, para que
// `n` colunas somem 12 doze avos exatos com o gap da `Row`.
function spanWidth(span: number) {
  return `calc((100% + var(--row-gap-x, 0px)) * ${span} / 12 - var(--row-gap-x, 0px))`;
}

const selfClass = {
  base: {
    auto: "self-auto",
    start: "self-start",
    center: "self-center",
    end: "self-end",
    stretch: "self-stretch",
    baseline: "self-baseline",
  },
  sm: {
    auto: "sm:self-auto",
    start: "sm:self-start",
    center: "sm:self-center",
    end: "sm:self-end",
    stretch: "sm:self-stretch",
    baseline: "sm:self-baseline",
  },
  md: {
    auto: "md:self-auto",
    start: "md:self-start",
    center: "md:self-center",
    end: "md:self-end",
    stretch: "md:self-stretch",
    baseline: "md:self-baseline",
  },
  lg: {
    auto: "lg:self-auto",
    start: "lg:self-start",
    center: "lg:self-center",
    end: "lg:self-end",
    stretch: "lg:self-stretch",
    baseline: "lg:self-baseline",
  },
  xl: {
    auto: "xl:self-auto",
    start: "xl:self-start",
    center: "xl:self-center",
    end: "xl:self-end",
    stretch: "xl:self-stretch",
    baseline: "xl:self-baseline",
  },
} as const;

export interface ColProps extends useRender.ComponentProps<"div">, KitCommonProps {
  /**
   * Largura a partir do menor breakpoint (celular): 1 a 12 doze avos, `"auto"` pelo
   * conteúdo, `true` para ocupar o que sobra. Sem nenhum span, vale `true`; só
   * com `sm`, `md`, `lg` ou `xl`, vale 12 (linha inteira abaixo do primeiro breakpoint).
   * Aceita um valor por breakpoint: `cols={{ base: 12, md: 6 }}` equivale a
   * `cols={12} md={6}`. Se o atalho e o objeto dizem o mesmo breakpoint, o atalho
   * vence e o desenvolvimento avisa.
   */
  cols?: Responsive<ColSpan>;
  /** Largura a partir de 640px (`sm`). */
  sm?: ColSpan;
  /** Largura a partir de 768px (`md`). */
  md?: ColSpan;
  /** Largura a partir de 1024px (`lg`). */
  lg?: ColSpan;
  /** Largura a partir de 1280px (`xl`). */
  xl?: ColSpan;
  /** Deslocamento à esquerda em doze avos; aceita um valor por breakpoint. */
  offset?: Responsive<ColOffset>;
  /** Ordem visual (número, `first` ou `last`); aceita um valor por breakpoint. */
  order?: Responsive<ColOrder>;
  /**
   * Alinhamento desta coluna no eixo vertical, sobre o `align` da `Row`;
   * `"auto"` volta ao da `Row`. Aceita um valor por breakpoint.
   *
   * @example
   * <Col alignSelf={{ base: "stretch", lg: "end" }} />
   */
  alignSelf?: Responsive<FlexAlign | "auto">;
}

/**
 * Coluna de uma `Row`. A largura vale do breakpoint dela para cima: `cols={12}
 * md={6} lg={4}` ocupa a linha no celular, metade a partir de 768px e um
 * terço a partir de 1024px. Para sobrescrever pelo `className` uma classe de
 * um breakpoint, use o mesmo prefixo (`md:basis-auto`). `className` aceita padrão
 * pelo `KitDefaults` (chave `Col`).
 */
export function Col(allProps: ColProps) {
  const { cols, sm, md, lg, xl, offset, order, alignSelf, className, style, render, ...rest } =
    useKitDefaults("Col", allProps);
  const shortcuts = { sm, md, lg, xl };
  const colsByBreakpoint = Object.fromEntries(responsiveEntries(cols)) as Partial<
    Record<"base" | KitBreakpoint, ColSpan>
  >;
  if (process.env.NODE_ENV !== "production") {
    for (const breakpoint of kitBreakpoints) {
      if (shortcuts[breakpoint] !== undefined && colsByBreakpoint[breakpoint] !== undefined) {
        warnOnce(
          `Col: \`${breakpoint}\` aparece em \`cols\` e como atalho; o atalho \`${breakpoint}\` vence.`,
        );
      }
    }
  }
  const hasBreakpointSpan = kitBreakpoints.some(
    (breakpoint) => (shortcuts[breakpoint] ?? colsByBreakpoint[breakpoint]) !== undefined,
  );
  const spans: Record<"base" | KitBreakpoint, ColSpan | undefined> = {
    base: colsByBreakpoint.base ?? (hasBreakpointSpan ? 12 : true),
    sm: sm ?? colsByBreakpoint.sm,
    md: md ?? colsByBreakpoint.md,
    lg: lg ?? colsByBreakpoint.lg,
    xl: xl ?? colsByBreakpoint.xl,
  };
  const vars: Record<string, string> = {};
  const classes: string[] = [];
  for (const [breakpoint, span] of Object.entries(spans) as [
    "base" | KitBreakpoint,
    ColSpan | undefined,
  ][]) {
    if (span === undefined) continue;
    if (span === true) classes.push(fillClass[breakpoint]);
    else if (span === "auto") classes.push(autoClass[breakpoint]);
    else {
      vars[`--col-${breakpoint}`] = spanWidth(span);
      classes.push(spanClass[breakpoint]);
    }
  }
  for (const [breakpoint, value] of responsiveEntries(offset)) {
    vars[`--col-offset-${breakpoint}`] = `calc((100% + var(--row-gap-x, 0px)) * ${value} / 12)`;
    classes.push(offsetClass[breakpoint]);
  }
  for (const [breakpoint, value] of responsiveEntries(order)) {
    const position = value === "first" ? firstOrder : value === "last" ? lastOrder : value;
    vars[`--col-order-${breakpoint}`] = String(position);
    classes.push(orderClass[breakpoint]);
  }
  for (const [breakpoint, value] of responsiveEntries(alignSelf)) {
    classes.push(selfClass[breakpoint][value]);
  }
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        style: { ...vars, ...style } as CSSProperties,
        className: cn("min-w-0", classes, className),
      },
      rest,
    ),
    render,
    state: { slot: "col" },
  });
}
