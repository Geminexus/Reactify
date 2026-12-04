import { useMediaQuery } from "./use-media-query";
import type { KitBreakpoint } from "../lib/breakpoints";

/** Largura mínima de cada corte em px (a de `breakpointQuery`, em rem de 16px). */
const BREAKPOINT_PX: Record<KitBreakpoint, number> = { sm: 640, md: 768, lg: 1024, xl: 1280 };

/** Media query do celular: abaixo do corte (padrão `md`, 768px). */
export function mobileQuery(breakpoint: KitBreakpoint = "md"): string {
  return `(max-width: ${BREAKPOINT_PX[breakpoint] - 1}px)`;
}

/** Media query do celular no corte `md`, a mesma do `useIsMobile()`. */
export const MOBILE_QUERY = mobileQuery("md");

/**
 * Leitura pontual do corte, sem assinar mudanças. Sem `window` ou `matchMedia`
 * (SSR, ambiente de teste): desktop.
 */
export function matchesMobile(breakpoint: KitBreakpoint = "md"): boolean {
  if (typeof window === "undefined" || typeof window.matchMedia !== "function") return false;
  return window.matchMedia(mobileQuery(breakpoint)).matches;
}

/** Se a tela está abaixo do corte (padrão `md`); no servidor, `false`. */
export function useIsMobile(breakpoint: KitBreakpoint = "md"): boolean {
  return useMediaQuery(mobileQuery(breakpoint));
}
