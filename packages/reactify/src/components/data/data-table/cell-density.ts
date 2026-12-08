import type { DensityStep, KitDensity } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";

/**
 * Respiro vertical das células na tabela larga, por densidade. A tabela não usa
 * a escala `row` do vocabulário: lá o `compact` é `py-1`, e aqui o `compact` é
 * a linha de antes da densidade existir (`py-2`). A célula de ações tem um
 * degrau a menos, porque o botão de 36px já dá altura à linha. No cartão
 * (abaixo de `@2xl`), as células zeram o recuo e a densidade não pesa. Cada
 * breakpoint repete o degrau com a variante dele (`md:`, `@kit-md:`): texto
 * inteiro no fonte, para o Tailwind gerar.
 */
const cellDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "py-(--density-cell-padding-y)",
      compact: "py-(--density-compact-cell-padding-y)",
      default: "py-(--density-default-cell-padding-y)",
      comfortable: "py-(--density-comfortable-cell-padding-y)",
    },
    sm: {
      inherit: "sm:py-(--density-cell-padding-y)",
      compact: "sm:py-(--density-compact-cell-padding-y)",
      default: "sm:py-(--density-default-cell-padding-y)",
      comfortable: "sm:py-(--density-comfortable-cell-padding-y)",
    },
    md: {
      inherit: "md:py-(--density-cell-padding-y)",
      compact: "md:py-(--density-compact-cell-padding-y)",
      default: "md:py-(--density-default-cell-padding-y)",
      comfortable: "md:py-(--density-comfortable-cell-padding-y)",
    },
    lg: {
      inherit: "lg:py-(--density-cell-padding-y)",
      compact: "lg:py-(--density-compact-cell-padding-y)",
      default: "lg:py-(--density-default-cell-padding-y)",
      comfortable: "lg:py-(--density-comfortable-cell-padding-y)",
    },
    xl: {
      inherit: "xl:py-(--density-cell-padding-y)",
      compact: "xl:py-(--density-compact-cell-padding-y)",
      default: "xl:py-(--density-default-cell-padding-y)",
      comfortable: "xl:py-(--density-comfortable-cell-padding-y)",
    },
  },
  container: {
    base: {
      inherit: "py-(--density-cell-padding-y)",
      compact: "py-(--density-compact-cell-padding-y)",
      default: "py-(--density-default-cell-padding-y)",
      comfortable: "py-(--density-comfortable-cell-padding-y)",
    },
    // O `sm` do contêiner (640px) começa antes do cartão acabar (`@2xl`,
    // 672px): sem o `@2xl:`, o recuo dele venceria o `@max-2xl:p-0` do
    // cartão, que sai antes no CSS.
    sm: {
      inherit: "@kit-sm:@2xl:py-(--density-cell-padding-y)",
      compact: "@kit-sm:@2xl:py-(--density-compact-cell-padding-y)",
      default: "@kit-sm:@2xl:py-(--density-default-cell-padding-y)",
      comfortable: "@kit-sm:@2xl:py-(--density-comfortable-cell-padding-y)",
    },
    md: {
      inherit: "@kit-md:py-(--density-cell-padding-y)",
      compact: "@kit-md:py-(--density-compact-cell-padding-y)",
      default: "@kit-md:py-(--density-default-cell-padding-y)",
      comfortable: "@kit-md:py-(--density-comfortable-cell-padding-y)",
    },
    lg: {
      inherit: "@kit-lg:py-(--density-cell-padding-y)",
      compact: "@kit-lg:py-(--density-compact-cell-padding-y)",
      default: "@kit-lg:py-(--density-default-cell-padding-y)",
      comfortable: "@kit-lg:py-(--density-comfortable-cell-padding-y)",
    },
    xl: {
      inherit: "@kit-xl:py-(--density-cell-padding-y)",
      compact: "@kit-xl:py-(--density-compact-cell-padding-y)",
      default: "@kit-xl:py-(--density-default-cell-padding-y)",
      comfortable: "@kit-xl:py-(--density-comfortable-cell-padding-y)",
    },
  },
};

const actionsCellDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "py-(--density-actions-padding-y)",
      compact: "py-(--density-compact-actions-padding-y)",
      default: "py-(--density-default-actions-padding-y)",
      comfortable: "py-(--density-comfortable-actions-padding-y)",
    },
    sm: {
      inherit: "sm:py-(--density-actions-padding-y)",
      compact: "sm:py-(--density-compact-actions-padding-y)",
      default: "sm:py-(--density-default-actions-padding-y)",
      comfortable: "sm:py-(--density-comfortable-actions-padding-y)",
    },
    md: {
      inherit: "md:py-(--density-actions-padding-y)",
      compact: "md:py-(--density-compact-actions-padding-y)",
      default: "md:py-(--density-default-actions-padding-y)",
      comfortable: "md:py-(--density-comfortable-actions-padding-y)",
    },
    lg: {
      inherit: "lg:py-(--density-actions-padding-y)",
      compact: "lg:py-(--density-compact-actions-padding-y)",
      default: "lg:py-(--density-default-actions-padding-y)",
      comfortable: "lg:py-(--density-comfortable-actions-padding-y)",
    },
    xl: {
      inherit: "xl:py-(--density-actions-padding-y)",
      compact: "xl:py-(--density-compact-actions-padding-y)",
      default: "xl:py-(--density-default-actions-padding-y)",
      comfortable: "xl:py-(--density-comfortable-actions-padding-y)",
    },
  },
  container: {
    base: {
      inherit: "py-(--density-actions-padding-y)",
      compact: "py-(--density-compact-actions-padding-y)",
      default: "py-(--density-default-actions-padding-y)",
      comfortable: "py-(--density-comfortable-actions-padding-y)",
    },
    sm: {
      inherit: "@kit-sm:@2xl:py-(--density-actions-padding-y)",
      compact: "@kit-sm:@2xl:py-(--density-compact-actions-padding-y)",
      default: "@kit-sm:@2xl:py-(--density-default-actions-padding-y)",
      comfortable: "@kit-sm:@2xl:py-(--density-comfortable-actions-padding-y)",
    },
    md: {
      inherit: "@kit-md:py-(--density-actions-padding-y)",
      compact: "@kit-md:py-(--density-compact-actions-padding-y)",
      default: "@kit-md:py-(--density-default-actions-padding-y)",
      comfortable: "@kit-md:py-(--density-comfortable-actions-padding-y)",
    },
    lg: {
      inherit: "@kit-lg:py-(--density-actions-padding-y)",
      compact: "@kit-lg:py-(--density-compact-actions-padding-y)",
      default: "@kit-lg:py-(--density-default-actions-padding-y)",
      comfortable: "@kit-lg:py-(--density-comfortable-actions-padding-y)",
    },
    xl: {
      inherit: "@kit-xl:py-(--density-actions-padding-y)",
      compact: "@kit-xl:py-(--density-compact-actions-padding-y)",
      default: "@kit-xl:py-(--density-default-actions-padding-y)",
      comfortable: "@kit-xl:py-(--density-comfortable-actions-padding-y)",
    },
  },
};

/** As classes de densidade das células, já resolvidas por breakpoint pela `DataTable`. */
export interface CellDensity {
  /** A célula de dados (e a de expandir e a de seleção). */
  cell: string;
  /** A célula de ações, um degrau abaixo. */
  actions: string;
}

/**
 * As classes de densidade das células para a `density` da tabela (valor
 * simples ou por breakpoint), pelo escopo e o breakpoint de celular em vigor.
 * Sem densidade, valem as variáveis da subárvore (`data-density` do ancestral).
 */
export function useCellDensity(density: Responsive<KitDensity> | undefined): CellDensity {
  const value = density ?? "inherit";
  const cell = useResponsiveClasses(value, cellDensityTables, "inherit", "DataTable.density");
  const actions = useResponsiveClasses(
    value,
    actionsCellDensityTables,
    "inherit",
    "DataTable.density",
  );
  return { cell, actions };
}
