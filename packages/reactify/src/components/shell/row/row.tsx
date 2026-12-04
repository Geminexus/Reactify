import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { ComponentProps, CSSProperties } from "react";

import { responsiveEntries, type KitBreakpoint, type Responsive } from "../../../lib/breakpoints";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { spaceScale, type SpaceToken } from "../stack/stack";

/**
 * Largura de uma `Col` num corte: de 1 a 12 doze avos da `Row`, `"auto"` pela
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

export interface ContainerProps extends useRender.ComponentProps<"div"> {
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

const alignClass = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
  baseline: "items-baseline",
} as const;

const justifyClass = {
  start: "justify-start",
  center: "justify-center",
  end: "justify-end",
  between: "justify-between",
  around: "justify-around",
  evenly: "justify-evenly",
} as const;

export interface RowProps extends ComponentProps<"div"> {
  /** Espaço entre as colunas, na escala do kit (`none` a `xl`). Padrão: `md` (16px). */
  gap?: SpaceToken;
  /** Alinhamento das colunas no eixo vertical. Padrão: `stretch`. */
  align?: keyof typeof alignClass;
  /** Distribuição das colunas na linha. Padrão: `start`. */
  justify?: keyof typeof justifyClass;
}

/**
 * Linha de 12 colunas que quebra quando falta largura; os filhos são `Col`.
 * `gap` e `className` aceitam padrão pelo `KitDefaults` (chave `Row`); o
 * `className` soma ao do padrão.
 */
export function Row(allProps: RowProps) {
  const {
    gap = "md",
    align = "stretch",
    justify = "start",
    className,
    style,
    children,
    ...rest
  } = useKitDefaults("Row", allProps);
  const rowStyle = { "--row-gap": `calc(var(--spacing) * ${spaceScale[gap]})`, ...style };
  return (
    <div
      {...rest}
      data-slot="row"
      style={rowStyle as CSSProperties}
      className={cn(
        "flex min-w-0 flex-wrap gap-(--row-gap)",
        alignClass[align],
        justifyClass[justify],
        className,
      )}
    >
      {children}
    </div>
  );
}

// Classes por corte, em tabelas literais (o Tailwind só gera o que está
// escrito inteiro no fonte). A largura em doze avos vem da variável do corte.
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
  return `calc((100% + var(--row-gap, 0px)) * ${span} / 12 - var(--row-gap, 0px))`;
}

export interface ColProps extends ComponentProps<"div"> {
  /**
   * Largura a partir do menor corte (celular): 1 a 12 doze avos, `"auto"` pelo
   * conteúdo, `true` para ocupar o que sobra. Sem nenhum span, vale `true`; só
   * com `sm`, `md`, `lg` ou `xl`, vale 12 (linha inteira abaixo do primeiro corte).
   */
  cols?: ColSpan;
  /** Largura a partir de 640px (`sm`). */
  sm?: ColSpan;
  /** Largura a partir de 768px (`md`). */
  md?: ColSpan;
  /** Largura a partir de 1024px (`lg`). */
  lg?: ColSpan;
  /** Largura a partir de 1280px (`xl`). */
  xl?: ColSpan;
  /** Deslocamento à esquerda em doze avos; aceita um valor por corte. */
  offset?: Responsive<ColOffset>;
  /** Ordem visual (número, `first` ou `last`); aceita um valor por corte. */
  order?: Responsive<ColOrder>;
}

/**
 * Coluna de uma `Row`. A largura vale do corte dela para cima: `cols={12}
 * md={6} lg={4}` ocupa a linha no celular, metade a partir de 768px e um
 * terço a partir de 1024px. Para sobrescrever pelo `className` uma classe de
 * um corte, use o mesmo prefixo (`md:basis-auto`). `className` aceita padrão
 * pelo `KitDefaults` (chave `Col`).
 */
export function Col(allProps: ColProps) {
  const { cols, sm, md, lg, xl, offset, order, className, style, children, ...rest } =
    useKitDefaults("Col", allProps);
  const hasBreakpointSpan = [sm, md, lg, xl].some((span) => span !== undefined);
  const spans: Record<"base" | KitBreakpoint, ColSpan | undefined> = {
    base: cols ?? (hasBreakpointSpan ? 12 : true),
    sm,
    md,
    lg,
    xl,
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
    vars[`--col-offset-${breakpoint}`] = `calc((100% + var(--row-gap, 0px)) * ${value} / 12)`;
    classes.push(offsetClass[breakpoint]);
  }
  for (const [breakpoint, value] of responsiveEntries(order)) {
    const position = value === "first" ? firstOrder : value === "last" ? lastOrder : value;
    vars[`--col-order-${breakpoint}`] = String(position);
    classes.push(orderClass[breakpoint]);
  }
  return (
    <div
      {...rest}
      data-slot="col"
      style={{ ...vars, ...style } as CSSProperties}
      className={cn("min-w-0", classes, className)}
    >
      {children}
    </div>
  );
}
