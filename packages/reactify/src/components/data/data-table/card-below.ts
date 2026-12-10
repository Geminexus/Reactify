import type { KitBreakpoint } from "../../../lib/breakpoints";

/** O modo cartão: o breakpoint de contêiner abaixo do qual a tabela vira cartões, ou `false` (nunca). */
export type CardBelow = KitBreakpoint | false;

/**
 * O `data-card-below` que a variante `table-card:` (`foundations/breakpoints.css`)
 * lê no ancestral: o breakpoint, ou `none` com `false` (nunca vira cartão).
 */
export function cardBelowAttribute(cardBelow: CardBelow): KitBreakpoint | "none" {
  return cardBelow === false ? "none" : cardBelow;
}
