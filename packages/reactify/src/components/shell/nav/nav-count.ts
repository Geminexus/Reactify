import type { KitMessages } from "../../../lib/messages";

// Interno: não sai pela raiz do pacote.

/** O teto do selo visível: acima dele, a contagem vira "99+". O nome acessível mantém o número exato. */
export const NAV_BADGE_MAX = 99;

/** O texto do selo: a contagem formatada pelo `locale`, com teto em `NAV_BADGE_MAX`. */
export function badgeText(count: number, formatCount: (value: number) => string): string {
  return count > NAV_BADGE_MAX ? `${formatCount(NAV_BADGE_MAX)}+` : formatCount(count);
}

/** A contagem que aparece: só a positiva. */
export function visibleCount(badge: number | undefined): number | undefined {
  return badge !== undefined && badge > 0 ? badge : undefined;
}

/** O nome acessível do item, com a contagem positiva. */
export function navItemName(label: string, badge: number | undefined, messages: KitMessages) {
  const count = visibleCount(badge);
  return count === undefined ? label : messages.navItemWithCount(label, count);
}
