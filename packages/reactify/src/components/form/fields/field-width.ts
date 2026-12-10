import { cssEntries, type Responsive } from "../../../lib/breakpoints";
import { resolveCssLength } from "../../../lib/css-length";
import { warnOnce } from "../../../lib/dev-warning";
import type { BreakpointClassTables } from "../../../lib/flex-tables";
import { useKit } from "../../../lib/kit-provider";
import { useResponsiveScope } from "../../../lib/responsive-scope";
import { cn } from "../../../lib/utils";

/**
 * A largura do campo (`width`): liga a variável por breakpoint (`--fw-*`, na
 * raiz) à largura da raiz, com tabelas estáticas de tela e de contêiner.
 */
const fieldWidthTables: BreakpointClassTables = {
  screen: {
    base: "w-(--fw-base)",
    sm: "sm:w-(--fw-sm)",
    md: "md:w-(--fw-md)",
    lg: "lg:w-(--fw-lg)",
    xl: "xl:w-(--fw-xl)",
  },
  container: {
    base: "w-(--fw-base)",
    sm: "@kit-sm:w-(--fw-sm)",
    md: "@kit-md:w-(--fw-md)",
    lg: "@kit-lg:w-(--fw-lg)",
    xl: "@kit-xl:w-(--fw-xl)",
  },
};

/**
 * Um valor do `width` em CSS: `full` é a linha toda, `auto` mede o controle
 * (o tamanho natural dele), número é token de espaço e o resto, valor CSS.
 * Inválido avisa em dev e vale a linha toda, sem derrubar a tela.
 */
function fieldWidthValue(value: string, label: string): string {
  if (value === "full") return "100%";
  if (value === "auto") return "fit-content";
  try {
    return resolveCssLength(value, label);
  } catch {
    warnOnce(
      `${label}: width inválido (${JSON.stringify(value)}); o campo ocupa a linha toda. ` +
        'Use "auto", "full", um token de espaço ("64") ou um valor CSS como "16rem" ou "40%".',
    );
    return "100%";
  }
}

/**
 * O `width` do campo convencional em variáveis por breakpoint (`--fw-<bp>`) e
 * nas classes da raiz que as leem, no escopo em vigor (tela ou contêiner).
 * Abaixo do primeiro breakpoint dado, a linha toda. Sem `width`, nada: a raiz
 * segue com a linha toda do kit.
 */
export function useFieldWidth(
  width: Responsive<string> | undefined,
  label: string,
): { style: Record<string, string> | undefined; className: string | undefined } {
  const scope = useResponsiveScope();
  const { mobileBreakpoint } = useKit().display;
  if (width === undefined) return { style: undefined, className: undefined };
  const entries = cssEntries<string>(width, { scope, mobileBreakpoint, fallback: "full", label });
  const style: Record<string, string> = {};
  const classes: string[] = [];
  for (const [name, value, at] of entries) {
    style[`--fw-${name}`] = fieldWidthValue(value, label);
    classes.push(fieldWidthTables[at][name]);
  }
  return { style, className: cn(classes) };
}
