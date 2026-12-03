import type { ComponentProps, ReactNode } from "react";

import { responsiveEntries, type Responsive } from "../../../lib/breakpoints";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";

// Escala de espaço do kit: grupos apertados (`xs`, `sm`), separação generosa (`lg`, `xl`).
const gap = {
  none: "gap-0",
  xs: "gap-1",
  sm: "gap-2",
  md: "gap-4",
  lg: "gap-6",
  xl: "gap-10",
} as const;

/** Direção da `Stack`: `vertical` empilha, `horizontal` enfileira. */
export type StackDirection = "vertical" | "horizontal";

/** Escala de espaço do kit: 0, 1, 2, 4, 6 e 10 vezes o `--spacing`. */
export type SpaceToken = keyof typeof gap;

/**
 * A escala de espaço em vezes o `--spacing`: fonte única do número (a `Row`
 * a usa). As classes de `gap` acima seguem literais, que o Tailwind exige.
 */
export const spaceScale = { none: 0, xs: 1, sm: 2, md: 4, lg: 6, xl: 10 } as const satisfies Record<
  SpaceToken,
  number
>;

// Classes por corte, em tabela literal (o Tailwind só gera o que está escrito
// inteiro no fonte). Cada corte traz a direção e a quebra de linha: a fileira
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

const alignClass = {
  start: "items-start",
  center: "items-center",
  end: "items-end",
  stretch: "items-stretch",
} as const;

const justifyClass = {
  start: "justify-start",
  between: "justify-between",
  end: "justify-end",
} as const;

export interface StackProps extends Omit<ComponentProps<"div">, "children"> {
  /**
   * `vertical` (padrão): pilha. `horizontal`: fileira. Aceita um valor por
   * corte, `{ base: "vertical", md: "horizontal" }`: pilha no celular, fileira
   * a partir de 768px (`md`). Sem `base`, abaixo do primeiro corte vale
   * `vertical`. Para sobrescrever pelo `className` uma classe de
   * direção de um corte, use o mesmo prefixo (`md:flex-col`).
   */
  direction?: Responsive<StackDirection>;
  /** Espaço entre os filhos, na escala do kit (`none` a `xl`). Padrão: `md` (16px). */
  gap?: SpaceToken;
  /** Alinhamento no eixo cruzado. Padrão: `stretch`. */
  align?: keyof typeof alignClass;
  /** Distribuição no eixo principal. Padrão: `start`. */
  justify?: keyof typeof justifyClass;
  /** Quebra linha na fileira quando falta largura. Padrão: `true`. */
  wrap?: boolean;
  /** Os itens empilhados. */
  children: ReactNode;
}

/**
 * Pilha vertical ou fileira com espaço da escala; a direção pode mudar por
 * breakpoint. `gap` e `className` aceitam padrão pelo `KitDefaults` (chave
 * `Stack`); o `className` soma ao do padrão.
 */
export function Stack(allProps: StackProps) {
  const {
    direction = "vertical",
    gap: gapToken = "md",
    align = "stretch",
    justify = "start",
    wrap = true,
    className,
    children,
    ...rest
  } = useKitDefaults("Stack", allProps);
  const directions = responsiveEntries(direction);
  // Objeto sem `base`: abaixo do primeiro corte vale o padrão, `vertical`
  // (sem classe, o `flex` cairia em fileira).
  if (directions[0]?.[0] !== "base") directions.unshift(["base", "vertical"]);
  const directionClasses = directions.map(([breakpoint, value]) =>
    cn(
      directionClass[breakpoint][value],
      wrapClass[breakpoint][value === "horizontal" && wrap ? "wrap" : "nowrap"],
    ),
  );
  return (
    <div
      {...rest}
      data-slot="stack"
      className={cn(
        "flex min-w-0",
        directionClasses,
        gap[gapToken],
        alignClass[align],
        justifyClass[justify],
        className,
      )}
    >
      {children}
    </div>
  );
}
