import type { DensityStep, KitDensityScale } from "../foundations/vocabulary";
import type { ResponsiveTables } from "./responsive-classes";

/*
 * As tabelas estáticas do `densityClass` (interno; a função pública mora em
 * `foundations/vocabulary`).
 */

// Os valores vivem em `density.css`: campo como a moldura dos campos de
// formulário (44px no celular, altura de mesa a partir de `md`, como diz o
// DESIGN.md), linha como a célula da DataTable, bloco como o espaçamento do
// cartão. O campo usa altura mínima: o de várias linhas (textarea, chips)
// cresce com o conteúdo.
//
// Sem densidade pedida (`inherit`), a classe lê a variável da subárvore
// (`data-density` num ancestral, ou `default` no `:root`). Com densidade
// pedida, lê a variável daquela densidade: vence o ancestral e não muda o que
// está dentro da peça. Cada breakpoint repete a classe com a variante dele
// (`md:`, `@kit-md:`); texto inteiro no fonte, para o Tailwind gerar.
const fieldDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "min-h-(--density-field-height)",
      default: "min-h-(--density-default-field-height)",
      comfortable: "min-h-(--density-comfortable-field-height)",
      compact: "min-h-(--density-compact-field-height)",
    },
    sm: {
      inherit: "sm:min-h-(--density-field-height)",
      default: "sm:min-h-(--density-default-field-height)",
      comfortable: "sm:min-h-(--density-comfortable-field-height)",
      compact: "sm:min-h-(--density-compact-field-height)",
    },
    md: {
      inherit: "md:min-h-(--density-field-height)",
      default: "md:min-h-(--density-default-field-height)",
      comfortable: "md:min-h-(--density-comfortable-field-height)",
      compact: "md:min-h-(--density-compact-field-height)",
    },
    lg: {
      inherit: "lg:min-h-(--density-field-height)",
      default: "lg:min-h-(--density-default-field-height)",
      comfortable: "lg:min-h-(--density-comfortable-field-height)",
      compact: "lg:min-h-(--density-compact-field-height)",
    },
    xl: {
      inherit: "xl:min-h-(--density-field-height)",
      default: "xl:min-h-(--density-default-field-height)",
      comfortable: "xl:min-h-(--density-comfortable-field-height)",
      compact: "xl:min-h-(--density-compact-field-height)",
    },
  },
  container: {
    base: {
      inherit: "min-h-(--density-field-height)",
      default: "min-h-(--density-default-field-height)",
      comfortable: "min-h-(--density-comfortable-field-height)",
      compact: "min-h-(--density-compact-field-height)",
    },
    sm: {
      inherit: "@kit-sm:min-h-(--density-field-height)",
      default: "@kit-sm:min-h-(--density-default-field-height)",
      comfortable: "@kit-sm:min-h-(--density-comfortable-field-height)",
      compact: "@kit-sm:min-h-(--density-compact-field-height)",
    },
    md: {
      inherit: "@kit-md:min-h-(--density-field-height)",
      default: "@kit-md:min-h-(--density-default-field-height)",
      comfortable: "@kit-md:min-h-(--density-comfortable-field-height)",
      compact: "@kit-md:min-h-(--density-compact-field-height)",
    },
    lg: {
      inherit: "@kit-lg:min-h-(--density-field-height)",
      default: "@kit-lg:min-h-(--density-default-field-height)",
      comfortable: "@kit-lg:min-h-(--density-comfortable-field-height)",
      compact: "@kit-lg:min-h-(--density-compact-field-height)",
    },
    xl: {
      inherit: "@kit-xl:min-h-(--density-field-height)",
      default: "@kit-xl:min-h-(--density-default-field-height)",
      comfortable: "@kit-xl:min-h-(--density-comfortable-field-height)",
      compact: "@kit-xl:min-h-(--density-compact-field-height)",
    },
  },
};

const rowDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "py-(--density-row-padding-y)",
      default: "py-(--density-default-row-padding-y)",
      comfortable: "py-(--density-comfortable-row-padding-y)",
      compact: "py-(--density-compact-row-padding-y)",
    },
    sm: {
      inherit: "sm:py-(--density-row-padding-y)",
      default: "sm:py-(--density-default-row-padding-y)",
      comfortable: "sm:py-(--density-comfortable-row-padding-y)",
      compact: "sm:py-(--density-compact-row-padding-y)",
    },
    md: {
      inherit: "md:py-(--density-row-padding-y)",
      default: "md:py-(--density-default-row-padding-y)",
      comfortable: "md:py-(--density-comfortable-row-padding-y)",
      compact: "md:py-(--density-compact-row-padding-y)",
    },
    lg: {
      inherit: "lg:py-(--density-row-padding-y)",
      default: "lg:py-(--density-default-row-padding-y)",
      comfortable: "lg:py-(--density-comfortable-row-padding-y)",
      compact: "lg:py-(--density-compact-row-padding-y)",
    },
    xl: {
      inherit: "xl:py-(--density-row-padding-y)",
      default: "xl:py-(--density-default-row-padding-y)",
      comfortable: "xl:py-(--density-comfortable-row-padding-y)",
      compact: "xl:py-(--density-compact-row-padding-y)",
    },
  },
  container: {
    base: {
      inherit: "py-(--density-row-padding-y)",
      default: "py-(--density-default-row-padding-y)",
      comfortable: "py-(--density-comfortable-row-padding-y)",
      compact: "py-(--density-compact-row-padding-y)",
    },
    sm: {
      inherit: "@kit-sm:py-(--density-row-padding-y)",
      default: "@kit-sm:py-(--density-default-row-padding-y)",
      comfortable: "@kit-sm:py-(--density-comfortable-row-padding-y)",
      compact: "@kit-sm:py-(--density-compact-row-padding-y)",
    },
    md: {
      inherit: "@kit-md:py-(--density-row-padding-y)",
      default: "@kit-md:py-(--density-default-row-padding-y)",
      comfortable: "@kit-md:py-(--density-comfortable-row-padding-y)",
      compact: "@kit-md:py-(--density-compact-row-padding-y)",
    },
    lg: {
      inherit: "@kit-lg:py-(--density-row-padding-y)",
      default: "@kit-lg:py-(--density-default-row-padding-y)",
      comfortable: "@kit-lg:py-(--density-comfortable-row-padding-y)",
      compact: "@kit-lg:py-(--density-compact-row-padding-y)",
    },
    xl: {
      inherit: "@kit-xl:py-(--density-row-padding-y)",
      default: "@kit-xl:py-(--density-default-row-padding-y)",
      comfortable: "@kit-xl:py-(--density-comfortable-row-padding-y)",
      compact: "@kit-xl:py-(--density-compact-row-padding-y)",
    },
  },
};

const blockDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "p-(--density-block-padding)",
      default: "p-(--density-default-block-padding)",
      comfortable: "p-(--density-comfortable-block-padding)",
      compact: "p-(--density-compact-block-padding)",
    },
    sm: {
      inherit: "sm:p-(--density-block-padding)",
      default: "sm:p-(--density-default-block-padding)",
      comfortable: "sm:p-(--density-comfortable-block-padding)",
      compact: "sm:p-(--density-compact-block-padding)",
    },
    md: {
      inherit: "md:p-(--density-block-padding)",
      default: "md:p-(--density-default-block-padding)",
      comfortable: "md:p-(--density-comfortable-block-padding)",
      compact: "md:p-(--density-compact-block-padding)",
    },
    lg: {
      inherit: "lg:p-(--density-block-padding)",
      default: "lg:p-(--density-default-block-padding)",
      comfortable: "lg:p-(--density-comfortable-block-padding)",
      compact: "lg:p-(--density-compact-block-padding)",
    },
    xl: {
      inherit: "xl:p-(--density-block-padding)",
      default: "xl:p-(--density-default-block-padding)",
      comfortable: "xl:p-(--density-comfortable-block-padding)",
      compact: "xl:p-(--density-compact-block-padding)",
    },
  },
  container: {
    base: {
      inherit: "p-(--density-block-padding)",
      default: "p-(--density-default-block-padding)",
      comfortable: "p-(--density-comfortable-block-padding)",
      compact: "p-(--density-compact-block-padding)",
    },
    sm: {
      inherit: "@kit-sm:p-(--density-block-padding)",
      default: "@kit-sm:p-(--density-default-block-padding)",
      comfortable: "@kit-sm:p-(--density-comfortable-block-padding)",
      compact: "@kit-sm:p-(--density-compact-block-padding)",
    },
    md: {
      inherit: "@kit-md:p-(--density-block-padding)",
      default: "@kit-md:p-(--density-default-block-padding)",
      comfortable: "@kit-md:p-(--density-comfortable-block-padding)",
      compact: "@kit-md:p-(--density-compact-block-padding)",
    },
    lg: {
      inherit: "@kit-lg:p-(--density-block-padding)",
      default: "@kit-lg:p-(--density-default-block-padding)",
      comfortable: "@kit-lg:p-(--density-comfortable-block-padding)",
      compact: "@kit-lg:p-(--density-compact-block-padding)",
    },
    xl: {
      inherit: "@kit-xl:p-(--density-block-padding)",
      default: "@kit-xl:p-(--density-default-block-padding)",
      comfortable: "@kit-xl:p-(--density-comfortable-block-padding)",
      compact: "@kit-xl:p-(--density-compact-block-padding)",
    },
  },
};

// A altura de controle repete a dos tamanhos do Button (`compact` é o `sm`,
// `default` o `md`, `comfortable` o `lg`; um teste confere): o botão de
// alternar (`ButtonToggle`) se alinha aos botões. Sem densidade (`inherit`),
// lê as variáveis da subárvore (`--density-control-*`: altura, respiro e
// texto), cujo `default` repete o do `md`. Na base, a altura de toque do
// celular; nos breakpoints acima, a de mesa, com a proporção e o texto
// reescritos para valer sobre o que veio antes.
const controlDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit:
        "h-(--density-control-height) px-(--density-control-padding-x) text-(length:--density-control-font-size) leading-(--density-control-line-height) font-(--density-control-font-weight)",
      default: "h-11 sm:h-9 px-4",
      comfortable: "h-12 sm:h-10 px-5 text-title",
      compact: "h-8 px-3",
    },
    sm: {
      inherit:
        "sm:h-(--density-control-height) sm:px-(--density-control-padding-x) sm:aspect-auto sm:text-(length:--density-control-font-size) sm:leading-(--density-control-line-height) sm:font-(--density-control-font-weight)",
      default: "sm:h-9 sm:px-4 sm:aspect-auto sm:text-ui",
      comfortable: "sm:h-10 sm:px-5 sm:aspect-auto sm:text-title",
      compact: "sm:h-8 sm:px-3 sm:aspect-auto sm:text-ui",
    },
    md: {
      inherit:
        "md:h-(--density-control-height) md:px-(--density-control-padding-x) md:aspect-auto md:text-(length:--density-control-font-size) md:leading-(--density-control-line-height) md:font-(--density-control-font-weight)",
      default: "md:h-9 md:px-4 md:aspect-auto md:text-ui",
      comfortable: "md:h-10 md:px-5 md:aspect-auto md:text-title",
      compact: "md:h-8 md:px-3 md:aspect-auto md:text-ui",
    },
    lg: {
      inherit:
        "lg:h-(--density-control-height) lg:px-(--density-control-padding-x) lg:aspect-auto lg:text-(length:--density-control-font-size) lg:leading-(--density-control-line-height) lg:font-(--density-control-font-weight)",
      default: "lg:h-9 lg:px-4 lg:aspect-auto lg:text-ui",
      comfortable: "lg:h-10 lg:px-5 lg:aspect-auto lg:text-title",
      compact: "lg:h-8 lg:px-3 lg:aspect-auto lg:text-ui",
    },
    xl: {
      inherit:
        "xl:h-(--density-control-height) xl:px-(--density-control-padding-x) xl:aspect-auto xl:text-(length:--density-control-font-size) xl:leading-(--density-control-line-height) xl:font-(--density-control-font-weight)",
      default: "xl:h-9 xl:px-4 xl:aspect-auto xl:text-ui",
      comfortable: "xl:h-10 xl:px-5 xl:aspect-auto xl:text-title",
      compact: "xl:h-8 xl:px-3 xl:aspect-auto xl:text-ui",
    },
  },
  container: {
    base: {
      inherit:
        "h-(--density-control-height) px-(--density-control-padding-x) text-(length:--density-control-font-size) leading-(--density-control-line-height) font-(--density-control-font-weight)",
      default: "h-11 sm:h-9 px-4",
      comfortable: "h-12 sm:h-10 px-5 text-title",
      compact: "h-8 px-3",
    },
    sm: {
      inherit:
        "@kit-sm:h-(--density-control-height) @kit-sm:px-(--density-control-padding-x) @kit-sm:aspect-auto @kit-sm:text-(length:--density-control-font-size) @kit-sm:leading-(--density-control-line-height) @kit-sm:font-(--density-control-font-weight)",
      default: "@kit-sm:h-9 @kit-sm:px-4 @kit-sm:aspect-auto @kit-sm:text-ui",
      comfortable: "@kit-sm:h-10 @kit-sm:px-5 @kit-sm:aspect-auto @kit-sm:text-title",
      compact: "@kit-sm:h-8 @kit-sm:px-3 @kit-sm:aspect-auto @kit-sm:text-ui",
    },
    md: {
      inherit:
        "@kit-md:h-(--density-control-height) @kit-md:px-(--density-control-padding-x) @kit-md:aspect-auto @kit-md:text-(length:--density-control-font-size) @kit-md:leading-(--density-control-line-height) @kit-md:font-(--density-control-font-weight)",
      default: "@kit-md:h-9 @kit-md:px-4 @kit-md:aspect-auto @kit-md:text-ui",
      comfortable: "@kit-md:h-10 @kit-md:px-5 @kit-md:aspect-auto @kit-md:text-title",
      compact: "@kit-md:h-8 @kit-md:px-3 @kit-md:aspect-auto @kit-md:text-ui",
    },
    lg: {
      inherit:
        "@kit-lg:h-(--density-control-height) @kit-lg:px-(--density-control-padding-x) @kit-lg:aspect-auto @kit-lg:text-(length:--density-control-font-size) @kit-lg:leading-(--density-control-line-height) @kit-lg:font-(--density-control-font-weight)",
      default: "@kit-lg:h-9 @kit-lg:px-4 @kit-lg:aspect-auto @kit-lg:text-ui",
      comfortable: "@kit-lg:h-10 @kit-lg:px-5 @kit-lg:aspect-auto @kit-lg:text-title",
      compact: "@kit-lg:h-8 @kit-lg:px-3 @kit-lg:aspect-auto @kit-lg:text-ui",
    },
    xl: {
      inherit:
        "@kit-xl:h-(--density-control-height) @kit-xl:px-(--density-control-padding-x) @kit-xl:aspect-auto @kit-xl:text-(length:--density-control-font-size) @kit-xl:leading-(--density-control-line-height) @kit-xl:font-(--density-control-font-weight)",
      default: "@kit-xl:h-9 @kit-xl:px-4 @kit-xl:aspect-auto @kit-xl:text-ui",
      comfortable: "@kit-xl:h-10 @kit-xl:px-5 @kit-xl:aspect-auto @kit-xl:text-title",
      compact: "@kit-xl:h-8 @kit-xl:px-3 @kit-xl:aspect-auto @kit-xl:text-ui",
    },
  },
};

/**
 * A densidade das linhas da `List`, da tela e do contêiner: a classe vai no
 * `ul` e define `--density-row-padding-y` no degrau pedido (a escala da célula
 * da `DataTable`); os itens, sem densidade, herdam. `inherit` aponta para a
 * variável da lista, que segue a subárvore. Fora do `KitDensityScale` público.
 *
 * @internal
 */
export const listRowDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
    sm: {
      inherit: "sm:[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "sm:[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "sm:[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "sm:[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
    md: {
      inherit: "md:[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "md:[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "md:[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "md:[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
    lg: {
      inherit: "lg:[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "lg:[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "lg:[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "lg:[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
    xl: {
      inherit: "xl:[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "xl:[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "xl:[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "xl:[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
  },
  container: {
    base: {
      inherit: "[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
    sm: {
      inherit: "@kit-sm:[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "@kit-sm:[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "@kit-sm:[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "@kit-sm:[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
    md: {
      inherit: "@kit-md:[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "@kit-md:[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "@kit-md:[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "@kit-md:[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
    lg: {
      inherit: "@kit-lg:[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "@kit-lg:[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "@kit-lg:[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "@kit-lg:[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
    xl: {
      inherit: "@kit-xl:[--density-row-padding-y:var(--density-list-row-padding-y)]",
      default: "@kit-xl:[--density-row-padding-y:var(--density-default-cell-padding-y)]",
      comfortable: "@kit-xl:[--density-row-padding-y:var(--density-comfortable-cell-padding-y)]",
      compact: "@kit-xl:[--density-row-padding-y:var(--density-compact-cell-padding-y)]",
    },
  },
};

/**
 * As tabelas da densidade por escala, da tela e do contêiner: a classe de cada
 * densidade em cada breakpoint. A base de cada uma é a classe do valor simples.
 *
 * @internal
 */
export const densityTables: Record<KitDensityScale, ResponsiveTables<DensityStep>> = {
  field: fieldDensityTables,
  row: rowDensityTables,
  block: blockDensityTables,
  control: controlDensityTables,
};
