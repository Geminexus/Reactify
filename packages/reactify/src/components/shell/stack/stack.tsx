import { mergeProps } from "@base-ui/react/merge-props";
import { useRender } from "@base-ui/react/use-render";
import type { CSSProperties, ReactNode } from "react";

import { isByBreakpoint, type Responsive } from "../../../lib/breakpoints";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { cn } from "../../../lib/utils";
import {
  flexAlignTables,
  flexJustifyTables,
  useFlexGap,
  type BreakpointClassTables,
  type FlexAlign,
  type FlexGap,
  type FlexJustify,
} from "../row/row";

// Mantido aqui para quem já importava a escala deste caminho.
export { spaceScale, type SpaceToken } from "../../../lib/space";

/** Direção da `Stack`: `vertical` empilha, `horizontal` enfileira. */
export type StackDirection = "vertical" | "horizontal";

// Classes por breakpoint, da tela e do contêiner, em tabela literal (o Tailwind
// só gera o que está escrito inteiro no fonte). Cada breakpoint traz a direção e
// a quebra de linha: a fileira quebra (`wrap`), a pilha e a fileira sem `wrap`
// não. Uma tabela com quebra e outra sem.
const directionWrapTables: ResponsiveTables<StackDirection> = {
  screen: {
    base: { vertical: "flex-col flex-nowrap", horizontal: "flex-row flex-wrap" },
    sm: { vertical: "sm:flex-col sm:flex-nowrap", horizontal: "sm:flex-row sm:flex-wrap" },
    md: { vertical: "md:flex-col md:flex-nowrap", horizontal: "md:flex-row md:flex-wrap" },
    lg: { vertical: "lg:flex-col lg:flex-nowrap", horizontal: "lg:flex-row lg:flex-wrap" },
    xl: { vertical: "xl:flex-col xl:flex-nowrap", horizontal: "xl:flex-row xl:flex-wrap" },
  },
  container: {
    base: { vertical: "flex-col flex-nowrap", horizontal: "flex-row flex-wrap" },
    sm: {
      vertical: "@kit-sm:flex-col @kit-sm:flex-nowrap",
      horizontal: "@kit-sm:flex-row @kit-sm:flex-wrap",
    },
    md: {
      vertical: "@kit-md:flex-col @kit-md:flex-nowrap",
      horizontal: "@kit-md:flex-row @kit-md:flex-wrap",
    },
    lg: {
      vertical: "@kit-lg:flex-col @kit-lg:flex-nowrap",
      horizontal: "@kit-lg:flex-row @kit-lg:flex-wrap",
    },
    xl: {
      vertical: "@kit-xl:flex-col @kit-xl:flex-nowrap",
      horizontal: "@kit-xl:flex-row @kit-xl:flex-wrap",
    },
  },
};

const directionNoWrapTables: ResponsiveTables<StackDirection> = {
  screen: {
    base: { vertical: "flex-col flex-nowrap", horizontal: "flex-row flex-nowrap" },
    sm: { vertical: "sm:flex-col sm:flex-nowrap", horizontal: "sm:flex-row sm:flex-nowrap" },
    md: { vertical: "md:flex-col md:flex-nowrap", horizontal: "md:flex-row md:flex-nowrap" },
    lg: { vertical: "lg:flex-col lg:flex-nowrap", horizontal: "lg:flex-row lg:flex-nowrap" },
    xl: { vertical: "xl:flex-col xl:flex-nowrap", horizontal: "xl:flex-row xl:flex-nowrap" },
  },
  container: {
    base: { vertical: "flex-col flex-nowrap", horizontal: "flex-row flex-nowrap" },
    sm: {
      vertical: "@kit-sm:flex-col @kit-sm:flex-nowrap",
      horizontal: "@kit-sm:flex-row @kit-sm:flex-nowrap",
    },
    md: {
      vertical: "@kit-md:flex-col @kit-md:flex-nowrap",
      horizontal: "@kit-md:flex-row @kit-md:flex-nowrap",
    },
    lg: {
      vertical: "@kit-lg:flex-col @kit-lg:flex-nowrap",
      horizontal: "@kit-lg:flex-row @kit-lg:flex-nowrap",
    },
    xl: {
      vertical: "@kit-xl:flex-col @kit-xl:flex-nowrap",
      horizontal: "@kit-xl:flex-row @kit-xl:flex-nowrap",
    },
  },
};

// Liga as variáveis do `gap` por breakpoint (`--sgx-*`, `--sgy-*`) ao espaço entre os filhos.
const gapClass: BreakpointClassTables = {
  screen: {
    base: "gap-x-(--sgx-base) gap-y-(--sgy-base)",
    sm: "sm:gap-x-(--sgx-sm) sm:gap-y-(--sgy-sm)",
    md: "md:gap-x-(--sgx-md) md:gap-y-(--sgy-md)",
    lg: "lg:gap-x-(--sgx-lg) lg:gap-y-(--sgy-lg)",
    xl: "xl:gap-x-(--sgx-xl) xl:gap-y-(--sgy-xl)",
  },
  container: {
    base: "gap-x-(--sgx-base) gap-y-(--sgy-base)",
    sm: "@kit-sm:gap-x-(--sgx-sm) @kit-sm:gap-y-(--sgy-sm)",
    md: "@kit-md:gap-x-(--sgx-md) @kit-md:gap-y-(--sgy-md)",
    lg: "@kit-lg:gap-x-(--sgx-lg) @kit-lg:gap-y-(--sgy-lg)",
    xl: "@kit-xl:gap-x-(--sgx-xl) @kit-xl:gap-y-(--sgy-xl)",
  },
};

/** As props da Stack que aceitam valor por breakpoint. */
export const stackResponsiveProps = ["direction", "gap", "align", "justify"] as const;

export interface StackProps
  extends Omit<useRender.ComponentProps<"div">, "children" | "align">, KitCommonProps {
  /**
   * `vertical` (padrão): pilha. `horizontal`: fileira. Aceita um valor por
   * breakpoint, `{ base: "vertical", md: "horizontal" }`: pilha no celular, fileira
   * a partir de 768px (`md`). Sem `base`, abaixo do primeiro breakpoint vale
   * `vertical`; com `{ mobile: v }`, acima do celular volta a `vertical`. Para
   * sobrescrever pelo `className` uma classe de direção de um breakpoint, use o
   * mesmo prefixo (`md:flex-col`; no escopo de contêiner, `@kit-md:flex-col`).
   */
  direction?: Responsive<StackDirection>;
  /**
   * Espaço entre os filhos, na escala do kit (`none` a `xl`). Um token vale
   * para os dois eixos; `{ x, y }` dá um por eixo; aceita um valor por breakpoint.
   * Com `{ mobile: v }`, acima do celular volta ao padrão (o do `KitDefaults`
   * ou `md`). Padrão: `md` (16px).
   *
   * @example
   * <Stack gap={{ base: "sm", md: "lg" }} />
   */
  gap?: Responsive<FlexGap>;
  /**
   * Alinhamento no eixo cruzado; aceita um valor por breakpoint
   * (`{ mobile: v }` volta a `stretch` acima do celular). Padrão: `stretch`.
   *
   * @example
   * <Stack align={{ base: "start", md: "baseline" }} />
   */
  align?: Responsive<FlexAlign>;
  /**
   * Distribuição no eixo principal; aceita um valor por breakpoint
   * (`{ mobile: v }` volta a `start` acima do celular). Padrão: `start`.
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
 * `align` e o `justify` podem mudar por breakpoint (`stackResponsiveProps`),
 * resolvidos por CSS: da tela (`md:`) ou, dentro de um escopo de contêiner
 * (painel do `SplitLayout`, `Drawer`; `Card` e `Dialog` por opt-in), do contêiner (`@kit-md:`).
 * `gap` e `className` aceitam padrão pelo `KitDefaults` (chave `Stack`); o
 * `className` soma ao do padrão. `render` troca a tag (uma lista vira
 * `render={<ul />}`).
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
  } = useKitDefaults("Stack", allProps, { gap: "md" });
  // Objeto sem `base` (nem `mobile`): abaixo do primeiro breakpoint vale o
  // padrão, `vertical` (sem classe, o `flex` cairia em fileira).
  const withBase =
    isByBreakpoint(direction) && direction.base === undefined && direction.mobile === undefined
      ? { ...direction, base: "vertical" as const }
      : direction;
  const directionClasses = useResponsiveClasses(
    withBase,
    wrap ? directionWrapTables : directionNoWrapTables,
    "vertical",
    "Stack.direction",
  );
  const gapParts = useFlexGap(gap, "sg", gapClass, "Stack.gap");
  const alignClass = useResponsiveClasses(align, flexAlignTables, "stretch", "Stack.align");
  const justifyClass = useResponsiveClasses(justify, flexJustifyTables, "start", "Stack.justify");
  return useRender({
    defaultTagName: "div",
    props: mergeProps<"div">(
      {
        style: { ...gapParts.style, ...style } as CSSProperties,
        className: cn(
          "flex min-w-0",
          directionClasses,
          gapParts.classes,
          alignClass,
          justifyClass,
          className,
        ),
      },
      rest,
    ),
    render,
    state: { slot: "stack" },
  });
}
