import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, CSSProperties } from "react";

import {
  cssEntries,
  entryScope,
  isByBreakpoint,
  kitBreakpoints,
  mobileOrigin,
  responsiveEntries,
  type KitBreakpoint,
  type Responsive,
  type ResponsiveOptions,
} from "../../../lib/breakpoints";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import {
  responsiveClasses,
  useResponsiveClasses,
  type ResponsiveTables,
} from "../../../lib/responsive-classes";
import { useResponsiveScope } from "../../../lib/responsive-scope";
import { cn } from "../../../lib/utils";
import { spaceScale, type SpaceToken } from "../../../lib/space";
import {
  flexAlignTables,
  flexJustifyTables,
  type BreakpointClassTables,
  type FlexAlign,
  type FlexJustify,
} from "./flex-tables";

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

export { alignClasses, justifyClasses, type FlexAlign, type FlexJustify } from "./flex-tables";
export { flexAlignTables, flexJustifyTables, type BreakpointClassTables } from "./flex-tables";

/**
 * Espaço entre os itens: um token vale para os dois eixos; `{ x, y }` dá um por
 * eixo e o lado omitido herda o do breakpoint anterior.
 */
export type FlexGap = SpaceToken | { x?: SpaceToken; y?: SpaceToken };

/** Alias de `FlexAlign`, mantido para quem já importava `RowAlign`. */
export type RowAlign = FlexAlign;

/** Alias de `FlexJustify`, mantido para quem já importava `RowJustify`. */
export type RowJustify = FlexJustify;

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
  const entries = gapEntries(gap, fallback, options);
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

// Os breakpoints do `gap`, com o `mobile` já trocado pelo padrão acima do celular.
function gapEntries(
  gap: Responsive<FlexGap> | undefined,
  fallback: SpaceToken,
  options: Pick<ResponsiveOptions<FlexGap>, "mobileBreakpoint" | "label">,
) {
  return responsiveEntries<FlexGap>(gap, { ...options, fallback });
}

/**
 * O `gap` de uma peça flex: as variáveis por breakpoint (`gapStyle`, com o
 * prefixo dado) e as classes de `tables` no escopo em vigor, do `base`
 * (sempre) e dos breakpoints em que o `gap` tem valor. `{ mobile: v }` volta,
 * acima do breakpoint de celular do provider, ao padrão `md`.
 *
 * @internal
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

// Liga as variáveis do `gap` por breakpoint às duas variáveis que a raiz e as `Col` leem.
const rowGapClasses: BreakpointClassTables = {
  screen: {
    base: "[--row-gap-x:var(--rgx-base)] [--row-gap-y:var(--rgy-base)]",
    sm: "sm:[--row-gap-x:var(--rgx-sm)] sm:[--row-gap-y:var(--rgy-sm)]",
    md: "md:[--row-gap-x:var(--rgx-md)] md:[--row-gap-y:var(--rgy-md)]",
    lg: "lg:[--row-gap-x:var(--rgx-lg)] lg:[--row-gap-y:var(--rgy-lg)]",
    xl: "xl:[--row-gap-x:var(--rgx-xl)] xl:[--row-gap-y:var(--rgy-xl)]",
  },
  container: {
    base: "[--row-gap-x:var(--rgx-base)] [--row-gap-y:var(--rgy-base)]",
    sm: "@kit-sm:[--row-gap-x:var(--rgx-sm)] @kit-sm:[--row-gap-y:var(--rgy-sm)]",
    md: "@kit-md:[--row-gap-x:var(--rgx-md)] @kit-md:[--row-gap-y:var(--rgy-md)]",
    lg: "@kit-lg:[--row-gap-x:var(--rgx-lg)] @kit-lg:[--row-gap-y:var(--rgy-lg)]",
    xl: "@kit-xl:[--row-gap-x:var(--rgx-xl)] @kit-xl:[--row-gap-y:var(--rgy-xl)]",
  },
};

export interface RowProps extends Omit<useRender.ComponentProps<"div">, "align">, KitCommonProps {
  /**
   * Espaço entre as colunas, na escala do kit (`none` a `xl`). Um token vale
   * para os dois eixos; `{ x, y }` dá um por eixo; aceita um valor por breakpoint,
   * resolvido por CSS. Com `{ mobile: v }`, acima do celular volta ao padrão
   * (o do `KitDefaults` ou `md`). Padrão: `md` (16px).
   *
   * @example
   * <Row gap={{ x: "lg", y: "xs" }} />
   * <Row gap={{ base: "sm", md: { x: "xl" } }} />
   */
  gap?: Responsive<FlexGap>;
  /**
   * Alinhamento das colunas no eixo vertical; aceita um valor por breakpoint
   * (`{ mobile: v }` volta a `stretch` acima do celular). Padrão: `stretch`.
   *
   * @example
   * <Row align={{ base: "start", md: "center" }} />
   */
  align?: Responsive<FlexAlign>;
  /**
   * Distribuição das colunas na linha; aceita um valor por breakpoint
   * (`{ mobile: v }` volta a `start` acima do celular). Padrão: `start`.
   *
   * @example
   * <Row justify={{ base: "start", lg: "between" }} />
   */
  justify?: Responsive<FlexJustify>;
}

/** As props da Row que aceitam valor por breakpoint. */
export const rowResponsiveProps = ["gap", "align", "justify"] as const;

/**
 * Linha de 12 colunas que quebra quando falta largura; os filhos são `Col`.
 * `gap`, `align` e `justify` aceitam um valor por breakpoint
 * (`rowResponsiveProps`), resolvido por CSS: da tela (`md:`) ou, dentro de um
 * escopo de contêiner (painel do `SplitLayout`, `Drawer`; `Card` e `Dialog` por opt-in), do
 * contêiner (`@kit-md:`). `gap` e `className` aceitam padrão pelo
 * `KitDefaults` (chave `Row`); o `className` soma ao do padrão. `render` troca
 * a tag (uma lista vira `render={<ul />}`).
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
  } = useKitDefaults("Row", allProps, { gap: "md" });
  const gapParts = useFlexGap(gap, "rg", rowGapClasses, "Row.gap");
  const alignClass = useResponsiveClasses(align, flexAlignTables, "stretch", "Row.align");
  const justifyClass = useResponsiveClasses(justify, flexJustifyTables, "start", "Row.justify");
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        style: { ...gapParts.style, ...style } as CSSProperties,
        className: cn(
          "flex min-w-0 flex-wrap gap-x-(--row-gap-x) gap-y-(--row-gap-y)",
          gapParts.classes,
          alignClass,
          justifyClass,
          className,
        ),
      },
      rest,
    ),
    render,
    state: { slot: "row" },
  });
}

// Classes por breakpoint, da tela e do contêiner, em tabelas literais (o
// Tailwind só gera o que está escrito inteiro no fonte). A largura em doze
// avos vem da variável do breakpoint.
const spanClass: BreakpointClassTables = {
  screen: {
    base: "basis-(--col-base) max-w-(--col-base) grow-0 shrink-0",
    sm: "sm:basis-(--col-sm) sm:max-w-(--col-sm) sm:grow-0 sm:shrink-0",
    md: "md:basis-(--col-md) md:max-w-(--col-md) md:grow-0 md:shrink-0",
    lg: "lg:basis-(--col-lg) lg:max-w-(--col-lg) lg:grow-0 lg:shrink-0",
    xl: "xl:basis-(--col-xl) xl:max-w-(--col-xl) xl:grow-0 xl:shrink-0",
  },
  container: {
    base: "basis-(--col-base) max-w-(--col-base) grow-0 shrink-0",
    sm: "@kit-sm:basis-(--col-sm) @kit-sm:max-w-(--col-sm) @kit-sm:grow-0 @kit-sm:shrink-0",
    md: "@kit-md:basis-(--col-md) @kit-md:max-w-(--col-md) @kit-md:grow-0 @kit-md:shrink-0",
    lg: "@kit-lg:basis-(--col-lg) @kit-lg:max-w-(--col-lg) @kit-lg:grow-0 @kit-lg:shrink-0",
    xl: "@kit-xl:basis-(--col-xl) @kit-xl:max-w-(--col-xl) @kit-xl:grow-0 @kit-xl:shrink-0",
  },
};

const autoClass: BreakpointClassTables = {
  screen: {
    base: "basis-auto max-w-full grow-0 shrink-0 w-auto",
    sm: "sm:basis-auto sm:max-w-full sm:grow-0 sm:shrink-0 sm:w-auto",
    md: "md:basis-auto md:max-w-full md:grow-0 md:shrink-0 md:w-auto",
    lg: "lg:basis-auto lg:max-w-full lg:grow-0 lg:shrink-0 lg:w-auto",
    xl: "xl:basis-auto xl:max-w-full xl:grow-0 xl:shrink-0 xl:w-auto",
  },
  container: {
    base: "basis-auto max-w-full grow-0 shrink-0 w-auto",
    sm: "@kit-sm:basis-auto @kit-sm:max-w-full @kit-sm:grow-0 @kit-sm:shrink-0 @kit-sm:w-auto",
    md: "@kit-md:basis-auto @kit-md:max-w-full @kit-md:grow-0 @kit-md:shrink-0 @kit-md:w-auto",
    lg: "@kit-lg:basis-auto @kit-lg:max-w-full @kit-lg:grow-0 @kit-lg:shrink-0 @kit-lg:w-auto",
    xl: "@kit-xl:basis-auto @kit-xl:max-w-full @kit-xl:grow-0 @kit-xl:shrink-0 @kit-xl:w-auto",
  },
};

const fillClass: BreakpointClassTables = {
  screen: {
    base: "basis-0 max-w-full grow shrink",
    sm: "sm:basis-0 sm:max-w-full sm:grow sm:shrink",
    md: "md:basis-0 md:max-w-full md:grow md:shrink",
    lg: "lg:basis-0 lg:max-w-full lg:grow lg:shrink",
    xl: "xl:basis-0 xl:max-w-full xl:grow xl:shrink",
  },
  container: {
    base: "basis-0 max-w-full grow shrink",
    sm: "@kit-sm:basis-0 @kit-sm:max-w-full @kit-sm:grow @kit-sm:shrink",
    md: "@kit-md:basis-0 @kit-md:max-w-full @kit-md:grow @kit-md:shrink",
    lg: "@kit-lg:basis-0 @kit-lg:max-w-full @kit-lg:grow @kit-lg:shrink",
    xl: "@kit-xl:basis-0 @kit-xl:max-w-full @kit-xl:grow @kit-xl:shrink",
  },
};

const offsetClass: BreakpointClassTables = {
  screen: {
    base: "ms-(--col-offset-base)",
    sm: "sm:ms-(--col-offset-sm)",
    md: "md:ms-(--col-offset-md)",
    lg: "lg:ms-(--col-offset-lg)",
    xl: "xl:ms-(--col-offset-xl)",
  },
  container: {
    base: "ms-(--col-offset-base)",
    sm: "@kit-sm:ms-(--col-offset-sm)",
    md: "@kit-md:ms-(--col-offset-md)",
    lg: "@kit-lg:ms-(--col-offset-lg)",
    xl: "@kit-xl:ms-(--col-offset-xl)",
  },
};

const orderClass: BreakpointClassTables = {
  screen: {
    base: "order-(--col-order-base)",
    sm: "sm:order-(--col-order-sm)",
    md: "md:order-(--col-order-md)",
    lg: "lg:order-(--col-order-lg)",
    xl: "xl:order-(--col-order-xl)",
  },
  container: {
    base: "order-(--col-order-base)",
    sm: "@kit-sm:order-(--col-order-sm)",
    md: "@kit-md:order-(--col-order-md)",
    lg: "@kit-lg:order-(--col-order-lg)",
    xl: "@kit-xl:order-(--col-order-xl)",
  },
};

const firstOrder = -9999;
const lastOrder = 9999;

// Largura de `n` doze avos descontando os espaços entre as colunas, para que
// `n` colunas somem 12 doze avos exatos com o gap da `Row`.
function spanWidth(span: number) {
  return `calc((100% + var(--row-gap-x, 0px)) * ${span} / 12 - var(--row-gap-x, 0px))`;
}

const selfBase = {
  auto: "self-auto",
  start: "self-start",
  center: "self-center",
  end: "self-end",
  stretch: "self-stretch",
  baseline: "self-baseline",
} as const;

const selfTables: ResponsiveTables<FlexAlign | "auto"> = {
  screen: {
    base: selfBase,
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
  },
  container: {
    base: selfBase,
    sm: {
      auto: "@kit-sm:self-auto",
      start: "@kit-sm:self-start",
      center: "@kit-sm:self-center",
      end: "@kit-sm:self-end",
      stretch: "@kit-sm:self-stretch",
      baseline: "@kit-sm:self-baseline",
    },
    md: {
      auto: "@kit-md:self-auto",
      start: "@kit-md:self-start",
      center: "@kit-md:self-center",
      end: "@kit-md:self-end",
      stretch: "@kit-md:self-stretch",
      baseline: "@kit-md:self-baseline",
    },
    lg: {
      auto: "@kit-lg:self-auto",
      start: "@kit-lg:self-start",
      center: "@kit-lg:self-center",
      end: "@kit-lg:self-end",
      stretch: "@kit-lg:self-stretch",
      baseline: "@kit-lg:self-baseline",
    },
    xl: {
      auto: "@kit-xl:self-auto",
      start: "@kit-xl:self-start",
      center: "@kit-xl:self-center",
      end: "@kit-xl:self-end",
      stretch: "@kit-xl:self-stretch",
      baseline: "@kit-xl:self-baseline",
    },
  },
};

/** As props da Col que aceitam valor por breakpoint. */
export const colResponsiveProps = ["cols", "offset", "order", "alignSelf"] as const;

export interface ColProps extends useRender.ComponentProps<"div">, KitCommonProps {
  /**
   * Largura a partir do menor breakpoint (celular): 1 a 12 doze avos, `"auto"` pelo
   * conteúdo, `true` para ocupar o que sobra. Sem nenhum span, vale `true`; só
   * com `sm`, `md`, `lg` ou `xl`, vale 12 (linha inteira abaixo do primeiro breakpoint).
   * Aceita um valor por breakpoint: `cols={{ base: 12, md: 6 }}` equivale a
   * `cols={12} md={6}`. Se o atalho e o objeto dizem o mesmo breakpoint, o atalho
   * vence e o desenvolvimento avisa. Com `{ mobile: v }`, acima do celular a
   * coluna volta a ocupar o que sobra (`true`), ou ao atalho que vier.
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
  /**
   * Deslocamento à esquerda em doze avos; aceita um valor por breakpoint
   * (`{ mobile: v }` volta a 0 acima do celular).
   */
  offset?: Responsive<ColOffset>;
  /**
   * Ordem visual (número, `first` ou `last`); aceita um valor por breakpoint
   * (`{ mobile: v }` volta a 0, a ordem do fonte, acima do celular).
   */
  order?: Responsive<ColOrder>;
  /**
   * Alinhamento desta coluna no eixo vertical, sobre o `align` da `Row`;
   * `"auto"` volta ao da `Row`. Aceita um valor por breakpoint
   * (`{ mobile: v }` volta a `auto` acima do celular).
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
 * um breakpoint, use o mesmo prefixo (`md:basis-auto`; no escopo de contêiner,
 * `@kit-md:basis-auto`). `cols`, os atalhos, `offset`, `order` e `alignSelf`
 * aceitam valor por breakpoint (`colResponsiveProps`), resolvido por CSS: da
 * tela ou, dentro de um escopo de contêiner (painel do `SplitLayout`,
 * `Drawer`; `Card` e `Dialog` por opt-in), do contêiner. `className` aceita padrão pelo
 * `KitDefaults` (chave `Col`).
 */
export function Col(allProps: ColProps) {
  const { cols, sm, md, lg, xl, offset, order, alignSelf, className, style, render, ...rest } =
    useKitDefaults("Col", allProps);
  const scope = useResponsiveScope();
  const { mobileBreakpoint } = useKit().display;
  const entriesOf = <T,>(value: Responsive<T> | undefined, fallback: T, prop: string) =>
    responsiveEntries(value, { mobileBreakpoint, fallback, label: `Col.${prop}` });
  const shortcuts = { sm, md, lg, xl };
  const colsByBreakpoint = Object.fromEntries(entriesOf<ColSpan>(cols, true, "cols")) as Partial<
    Record<"base" | KitBreakpoint, ColSpan>
  >;
  // Só o breakpoint escrito no objeto conflita com o atalho: o que o `mobile`
  // preenche acima do celular cede ao atalho sem aviso.
  const written = (isByBreakpoint(cols) ? cols : {}) as Partial<Record<KitBreakpoint, ColSpan>>;
  if (process.env.NODE_ENV !== "production") {
    for (const breakpoint of kitBreakpoints) {
      if (shortcuts[breakpoint] !== undefined && written[breakpoint] !== undefined) {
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
  // `mobile` é o aparelho: o que vem dele segue a tela mesmo no contêiner; o
  // breakpoint de celular que um atalho (`md={6}`) reescreve segue o escopo.
  const colsOrigin = mobileOrigin(cols, mobileBreakpoint);
  const spanScope = (breakpoint: "base" | KitBreakpoint) =>
    breakpoint !== "base" && shortcuts[breakpoint] !== undefined
      ? scope
      : entryScope(breakpoint, colsOrigin, scope);
  for (const [breakpoint, span] of Object.entries(spans) as [
    "base" | KitBreakpoint,
    ColSpan | undefined,
  ][]) {
    if (span === undefined) continue;
    const at = spanScope(breakpoint);
    if (span === true) classes.push(fillClass[at][breakpoint]);
    else if (span === "auto") classes.push(autoClass[at][breakpoint]);
    else {
      vars[`--col-${breakpoint}`] = spanWidth(span);
      classes.push(spanClass[at][breakpoint]);
    }
  }
  const offsetOrigin = mobileOrigin(offset, mobileBreakpoint);
  for (const [breakpoint, value] of entriesOf<ColOffset>(offset, 0, "offset")) {
    vars[`--col-offset-${breakpoint}`] = `calc((100% + var(--row-gap-x, 0px)) * ${value} / 12)`;
    classes.push(offsetClass[entryScope(breakpoint, offsetOrigin, scope)][breakpoint]);
  }
  const orderOrigin = mobileOrigin(order, mobileBreakpoint);
  for (const [breakpoint, value] of entriesOf<ColOrder>(order, 0, "order")) {
    const position = value === "first" ? firstOrder : value === "last" ? lastOrder : value;
    vars[`--col-order-${breakpoint}`] = String(position);
    classes.push(orderClass[entryScope(breakpoint, orderOrigin, scope)][breakpoint]);
  }
  classes.push(
    responsiveClasses(alignSelf, selfTables, {
      scope,
      mobileBreakpoint,
      fallback: "auto",
      label: "Col.alignSelf",
    }),
  );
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
