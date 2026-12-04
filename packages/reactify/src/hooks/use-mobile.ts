import { breakpointQuery, type KitBreakpoint } from "../lib/breakpoints";
import { readBreakpoint } from "../lib/display-store";
import { useBreakpoint } from "../lib/use-display";

/**
 * Media query do celular: a negação exata da consulta do corte
 * (`breakpointQuery`), em rem como ela, para o AppShell, o `useDisplay`, o
 * Dialog e o Sidebar concordarem em qualquer fonte-base e largura fracionária.
 */
export function mobileQuery(breakpoint: KitBreakpoint = "md"): string {
  return `not all and ${breakpointQuery(breakpoint)}`;
}

/** Media query do celular no corte `md`, a mesma do `useIsMobile()`. */
export const MOBILE_QUERY = mobileQuery("md");

/**
 * Leitura pontual do corte, sem assinar mudanças: pelo store da tela, sem
 * abrir consulta nova quando ele já está assinado. Sem `window` ou
 * `matchMedia` (SSR, ambiente de teste): desktop.
 */
export function matchesMobile(breakpoint: KitBreakpoint = "md"): boolean {
  return !readBreakpoint(breakpoint);
}

/** Se a tela está abaixo do corte (padrão `md`); no servidor, `false`. */
export function useIsMobile(breakpoint: KitBreakpoint = "md"): boolean {
  return !useBreakpoint(breakpoint);
}
