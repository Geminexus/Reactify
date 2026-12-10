import type { DensityStep, KitDensity } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { SUBTREE_DENSITY } from "../../../lib/use-density-class";

/*
 * As tabelas da moldura do campo que dependem da densidade, além da altura
 * (`densityClass`, escala `field`): o raio do traço de carregamento na pílula
 * e a largura da casa do código (`otp`). Mesma forma das de
 * `lib/density-tables.ts`: `inherit` lê a variável da subárvore; a densidade
 * pedida lê a variável dela. Texto inteiro no fonte, para o Tailwind gerar.
 */

// Raio do traço da borda de carregamento na pílula (`rounded="full"`): metade
// da altura mínima da densidade, pela mesma variável que a altura lê.
const pillLoadingRadiusTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
    sm: {
      inherit: "sm:[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "sm:[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "sm:[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "sm:[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
    md: {
      inherit: "md:[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "md:[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "md:[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "md:[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
    lg: {
      inherit: "lg:[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "lg:[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "lg:[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "lg:[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
    xl: {
      inherit: "xl:[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "xl:[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "xl:[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "xl:[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
  },
  container: {
    base: {
      inherit: "[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
    sm: {
      inherit: "@kit-sm:[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "@kit-sm:[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "@kit-sm:[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "@kit-sm:[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
    md: {
      inherit: "@kit-md:[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "@kit-md:[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "@kit-md:[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "@kit-md:[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
    lg: {
      inherit: "@kit-lg:[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "@kit-lg:[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "@kit-lg:[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "@kit-lg:[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
    xl: {
      inherit: "@kit-xl:[--loading-radius:calc(var(--density-field-height)/2)]",
      default: "@kit-xl:[--loading-radius:calc(var(--density-default-field-height)/2)]",
      comfortable: "@kit-xl:[--loading-radius:calc(var(--density-comfortable-field-height)/2)]",
      compact: "@kit-xl:[--loading-radius:calc(var(--density-compact-field-height)/2)]",
    },
  },
};

// Largura da casa do código: a altura da moldura, para a casa ficar quadrada.
const cellWidthTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "w-(--density-field-height)",
      default: "w-(--density-default-field-height)",
      comfortable: "w-(--density-comfortable-field-height)",
      compact: "w-(--density-compact-field-height)",
    },
    sm: {
      inherit: "sm:w-(--density-field-height)",
      default: "sm:w-(--density-default-field-height)",
      comfortable: "sm:w-(--density-comfortable-field-height)",
      compact: "sm:w-(--density-compact-field-height)",
    },
    md: {
      inherit: "md:w-(--density-field-height)",
      default: "md:w-(--density-default-field-height)",
      comfortable: "md:w-(--density-comfortable-field-height)",
      compact: "md:w-(--density-compact-field-height)",
    },
    lg: {
      inherit: "lg:w-(--density-field-height)",
      default: "lg:w-(--density-default-field-height)",
      comfortable: "lg:w-(--density-comfortable-field-height)",
      compact: "lg:w-(--density-compact-field-height)",
    },
    xl: {
      inherit: "xl:w-(--density-field-height)",
      default: "xl:w-(--density-default-field-height)",
      comfortable: "xl:w-(--density-comfortable-field-height)",
      compact: "xl:w-(--density-compact-field-height)",
    },
  },
  container: {
    base: {
      inherit: "w-(--density-field-height)",
      default: "w-(--density-default-field-height)",
      comfortable: "w-(--density-comfortable-field-height)",
      compact: "w-(--density-compact-field-height)",
    },
    sm: {
      inherit: "@kit-sm:w-(--density-field-height)",
      default: "@kit-sm:w-(--density-default-field-height)",
      comfortable: "@kit-sm:w-(--density-comfortable-field-height)",
      compact: "@kit-sm:w-(--density-compact-field-height)",
    },
    md: {
      inherit: "@kit-md:w-(--density-field-height)",
      default: "@kit-md:w-(--density-default-field-height)",
      comfortable: "@kit-md:w-(--density-comfortable-field-height)",
      compact: "@kit-md:w-(--density-compact-field-height)",
    },
    lg: {
      inherit: "@kit-lg:w-(--density-field-height)",
      default: "@kit-lg:w-(--density-default-field-height)",
      comfortable: "@kit-lg:w-(--density-comfortable-field-height)",
      compact: "@kit-lg:w-(--density-compact-field-height)",
    },
    xl: {
      inherit: "@kit-xl:w-(--density-field-height)",
      default: "@kit-xl:w-(--density-default-field-height)",
      comfortable: "@kit-xl:w-(--density-comfortable-field-height)",
      compact: "@kit-xl:w-(--density-compact-field-height)",
    },
  },
};

/**
 * O raio do traço de carregamento da moldura em pílula, por breakpoint, para
 * a densidade já resolvida (prop ou padrão). Sem densidade, segue a da
 * subárvore.
 */
export function usePillLoadingRadiusClass(density: Responsive<KitDensity> | undefined): string {
  return useResponsiveClasses<DensityStep>(
    density ?? SUBTREE_DENSITY,
    pillLoadingRadiusTables,
    SUBTREE_DENSITY,
    "Field.density",
  );
}

/**
 * A largura da casa do código (`otp`): a altura da moldura na densidade da
 * casa, resolvida como a `FieldBox` resolve (a config e, sem ela, a chave
 * `Field` dos padrões), para a casa ficar quadrada em toda densidade.
 */
export function useFieldCellWidthClass(density: Responsive<KitDensity> | undefined): string {
  const resolved = useKitDefaults("Field", { density }, { density: SUBTREE_DENSITY }).density;
  return useResponsiveClasses<DensityStep>(
    resolved ?? SUBTREE_DENSITY,
    cellWidthTables,
    SUBTREE_DENSITY,
    "Field.density",
  );
}
