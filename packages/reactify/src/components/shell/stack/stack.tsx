import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { CSSProperties, ReactNode } from "react";

import { responsiveEntries, type Responsive } from "../../../lib/breakpoints";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import type { SpaceToken } from "../../../lib/space";
import { cn } from "../../../lib/utils";
import {
  alignClasses,
  gapStyle,
  justifyClasses,
  type FlexAlign,
  type FlexGap,
  type FlexJustify,
} from "../row/row";

// Mantido aqui para quem já importava a escala deste caminho.
export { spaceScale, type SpaceToken } from "../../../lib/space";

/** Direção da `Stack`: `vertical` empilha, `horizontal` enfileira. */
export type StackDirection = "vertical" | "horizontal";

// Classes por breakpoint, em tabela literal (o Tailwind só gera o que está escrito
// inteiro no fonte). Cada breakpoint traz a direção e a quebra de linha: a fileira
// quebra (`wrap`), a pilha e a fileira sem `wrap` não.
const directionClass = {
  base: { vertical: "flex-col", horizontal: "flex-row" },
  sm: { vertical: "sm:flex-col", horizontal: "sm:flex-row" },
  md: { vertical: "md:flex-col", horizontal: "md:flex-row" },
  lg: { vertical: "lg:flex-col", horizontal: "lg:flex-row" },
  xl: { vertical: "xl:flex-col", horizontal: "xl:flex-row" },
} as const;

const wrapClass = {
  base: { wrap: "flex-wrap", nowrap: "flex-nowrap" },
  sm: { wrap: "sm:flex-wrap", nowrap: "sm:flex-nowrap" },
  md: { wrap: "md:flex-wrap", nowrap: "md:flex-nowrap" },
  lg: { wrap: "lg:flex-wrap", nowrap: "lg:flex-nowrap" },
  xl: { wrap: "xl:flex-wrap", nowrap: "xl:flex-nowrap" },
} as const;

// Liga as variáveis do `gap` por breakpoint (`--sgx-*`, `--sgy-*`) ao espaço entre os filhos.
const gapClass = {
  base: "gap-x-(--sgx-base) gap-y-(--sgy-base)",
  sm: "sm:gap-x-(--sgx-sm) sm:gap-y-(--sgy-sm)",
  md: "md:gap-x-(--sgx-md) md:gap-y-(--sgy-md)",
  lg: "lg:gap-x-(--sgx-lg) lg:gap-y-(--sgy-lg)",
  xl: "xl:gap-x-(--sgx-xl) xl:gap-y-(--sgy-xl)",
} as const;

export interface StackProps
  extends Omit<useRender.ComponentProps<"div">, "children" | "align">, KitCommonProps {
  /**
   * `vertical` (padrão): pilha. `horizontal`: fileira. Aceita um valor por
   * breakpoint, `{ base: "vertical", md: "horizontal" }`: pilha no celular, fileira
   * a partir de 768px (`md`). Sem `base`, abaixo do primeiro breakpoint vale
   * `vertical`. Para sobrescrever pelo `className` uma classe de
   * direção de um breakpoint, use o mesmo prefixo (`md:flex-col`).
   */
  direction?: Responsive<StackDirection>;
  /**
   * Espaço entre os filhos, na escala do kit (`none` a `xl`). Um token vale
   * para os dois eixos; `{ x, y }` dá um por eixo; aceita um valor por breakpoint.
   * Padrão: `md` (16px).
   *
   * @example
   * <Stack gap={{ base: "sm", md: "lg" }} />
   */
  gap?: Responsive<FlexGap>;
  /**
   * Alinhamento no eixo cruzado; aceita um valor por breakpoint.
   * Padrão: `stretch`.
   *
   * @example
   * <Stack align={{ base: "start", md: "baseline" }} />
   */
  align?: Responsive<FlexAlign>;
  /**
   * Distribuição no eixo principal; aceita um valor por breakpoint.
   * Padrão: `start`.
   *
   * @example
   * <Stack justify={{ base: "start", md: "between" }} />
   */
  justify?: Responsive<FlexJustify>;
  /** Quebra linha na fileira quando falta largura. Padrão: `true`. */
  wrap?: boolean;
  /** Os itens empilhados. */
  children?: ReactNode;
}

/**
 * Pilha vertical ou fileira com espaço da escala; a direção, o `gap`, o
 * `align` e o `justify` podem mudar por breakpoint. `gap` e `className`
 * aceitam padrão pelo `KitDefaults` (chave `Stack`); o `className` soma ao do
 * padrão. `render` troca a tag (uma lista vira `render={<ul />}`).
 */
export function Stack(allProps: StackProps) {
  const {
    direction = "vertical",
    gap = "md",
    align = "stretch",
    justify = "start",
    wrap = true,
    className,
    style,
    render,
    ...rest
  } = useKitDefaults("Stack", allProps);
  const directions = responsiveEntries(direction);
  // Objeto sem `base`: abaixo do primeiro breakpoint vale o padrão, `vertical`
  // (sem classe, o `flex` cairia em fileira).
  if (directions[0]?.[0] !== "base") directions.unshift(["base", "vertical"]);
  const directionClasses = directions.map(([breakpoint, value]) =>
    cn(
      directionClass[breakpoint][value],
      wrapClass[breakpoint][value === "horizontal" && wrap ? "wrap" : "nowrap"],
    ),
  );
  // O `base` sempre sai; os demais só nos breakpoints que o `gap` traz.
  const gapBreakpoints = new Set([
    "base",
    ...responsiveEntries(gap).map(([breakpoint]) => breakpoint),
  ]);
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        style: { ...gapStyle(gap, "sg"), ...style } as CSSProperties,
        className: cn(
          "flex min-w-0",
          directionClasses,
          [...gapBreakpoints].map((breakpoint) => gapClass[breakpoint as keyof typeof gapClass]),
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
    state: { slot: "stack" },
  });
}
