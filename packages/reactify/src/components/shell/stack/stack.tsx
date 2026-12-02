import type { ReactNode } from "react";
import { cva, type VariantProps } from "class-variance-authority";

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

const stackVariants = cva("flex min-w-0", {
  variants: {
    direction: {
      vertical: "flex-col",
      horizontal: "flex-row flex-wrap",
    },
    gap,
    align: {
      start: "items-start",
      center: "items-center",
      end: "items-end",
      stretch: "items-stretch",
    },
    justify: {
      start: "justify-start",
      between: "justify-between",
      end: "justify-end",
    },
  },
  defaultVariants: { direction: "vertical", gap: "md", align: "stretch", justify: "start" },
});

type StackVariants = VariantProps<typeof stackVariants>;

export interface StackProps extends StackVariants {
  /** `vertical` (padrão): pilha. `horizontal`: fileira que quebra linha quando falta largura. */
  direction?: StackVariants["direction"];
  /** Espaço entre os filhos, na escala do kit (`none` a `xl`). Padrão: `md` (16px). */
  gap?: StackVariants["gap"];
  /** Alinhamento no eixo cruzado. Padrão: `stretch`. */
  align?: StackVariants["align"];
  /** Distribuição no eixo principal. Padrão: `start`. */
  justify?: StackVariants["justify"];
  /** Classes extras na raiz. */
  className?: string;
  /** Os itens empilhados. */
  children: ReactNode;
}

/** Pilha vertical ou fileira com espaço da escala. Fileira quebra linha quando falta largura. */
export function Stack({ direction, gap, align, justify, className, children }: StackProps) {
  return (
    <div
      data-slot="stack"
      className={cn(stackVariants({ direction, gap, align, justify }), className)}
    >
      {children}
    </div>
  );
}

// Colunas responsivas: uma no celular, abrindo conforme a largura.
const gridVariants = cva("grid min-w-0 grid-cols-1", {
  variants: {
    columns: {
      1: "",
      2: "sm:grid-cols-2",
      3: "sm:grid-cols-2 lg:grid-cols-3",
      4: "sm:grid-cols-2 lg:grid-cols-4",
    },
    gap,
  },
  defaultVariants: { columns: 2, gap: "md" },
});

type GridVariants = VariantProps<typeof gridVariants>;

export interface GridProps extends GridVariants {
  /**
   * Colunas na tela larga: uma no celular, duas a partir de 640px (`sm`) e,
   * com 3 ou 4, o total a partir de 1024px (`lg`). Padrão: 2.
   */
  columns?: GridVariants["columns"];
  /** Espaço entre as células, na escala do kit (`none` a `xl`). Padrão: `md` (16px). */
  gap?: GridVariants["gap"];
  /** Classes extras na raiz. */
  className?: string;
  /** As células da grade. */
  children: ReactNode;
}

/** Grade de colunas iguais; no celular, sempre uma coluna. */
export function Grid({ columns, gap, className, children }: GridProps) {
  return (
    <div data-slot="grid" className={cn(gridVariants({ columns, gap }), className)}>
      {children}
    </div>
  );
}
