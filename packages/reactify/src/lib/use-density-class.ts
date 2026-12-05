import type { Responsive } from "./breakpoints";
import { useKit } from "./kit-provider";
import { useResponsiveScope } from "./responsive-scope";
import {
  densityClass,
  type DensityStep,
  type KitDensity,
  type KitDensityScale,
} from "../foundations/vocabulary";

/**
 * O padrão das peças que seguem a densidade da subárvore (`Card`, `ListItem`),
 * para o `pieceDefaults` do `useKitDefaults`: no `{ mobile: v }` da instância,
 * é o que vale acima do breakpoint de celular quando o `KitDefaults` não tem
 * valor ali. Só o `densityClass` (escalas `field`, `row`, `block`) e a tabela
 * da variável do Card o entendem; não passe a outra peça.
 */
export const SUBTREE_DENSITY = "inherit" as DensityStep as KitDensity;

/**
 * O `densityClass` com o escopo (`ResponsiveScopeProvider`) e o breakpoint de
 * celular (`display.mobileBreakpoint`) em vigor (interno: as peças o usam pela
 * prop `density`). `fallback` é o padrão da peça acima do breakpoint de
 * celular no `{ mobile: v }`; `label` (`"Card.density"`) abre os avisos de dev.
 */
export function useDensityClass(
  density: Responsive<KitDensity> | undefined,
  scale: KitDensityScale,
  label: string,
  fallback?: DensityStep,
): string {
  const scope = useResponsiveScope();
  const { mobileBreakpoint } = useKit().display;
  return densityClass(density, scale, { scope, mobileBreakpoint, label, fallback });
}
