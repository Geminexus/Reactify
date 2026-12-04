import { useMediaQuery } from "./use-media-query";
import { breakpointQuery, type KitBreakpoint } from "../lib/breakpoints";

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
