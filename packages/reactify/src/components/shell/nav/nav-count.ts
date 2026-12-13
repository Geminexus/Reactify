import type { KitMessages } from "../../../lib/messages";

// Interno: não sai pela raiz do pacote.

/** O teto do selo visível: acima dele, a contagem vira "99+". O nome acessível mantém o número exato. */
export const NAV_BADGE_MAX = 99;

/** As contagens de um item: a pendência (`badge`) e o total informativo (`count`). */
export interface NavCounts {
  badge?: number;
  count?: number;
}

/** O texto do selo: a contagem formatada pelo `locale`, com teto em `NAV_BADGE_MAX`. */
export function badgeText(count: number, formatCount: (value: number) => string): string {
  return count > NAV_BADGE_MAX ? `${formatCount(NAV_BADGE_MAX)}+` : formatCount(count);
}

/** A contagem que aparece: só a positiva. */
export function visibleCount(badge: number | undefined): number | undefined {
  return badge !== undefined && badge > 0 ? badge : undefined;
}

/**
 * A contagem que o item mostra: a pendência positiva vence; sem ela, o total
 * positivo. `undefined` quando nenhuma aparece.
 */
export function shownCount(
  item: NavCounts,
): { kind: "badge" | "count"; value: number } | undefined {
  const pending = visibleCount(item.badge);
  if (pending !== undefined) return { kind: "badge", value: pending };
  const total = visibleCount(item.count);
  return total === undefined ? undefined : { kind: "count", value: total };
}

/** O sufixo acessível da contagem ("3 pendentes" ou "12"), lido depois do rótulo. */
export function countSuffix(item: NavCounts, messages: KitMessages): string | undefined {
  const shown = shownCount(item);
  if (shown === undefined) return undefined;
  return shown.kind === "badge"
    ? messages.navItemCount(shown.value)
    : messages.navItemTotal(shown.value);
}

/** O nome acessível do item, com a contagem positiva (pendência ou total). */
export function navItemName(label: string, item: NavCounts, messages: KitMessages) {
  const shown = shownCount(item);
  if (shown === undefined) return label;
  return shown.kind === "badge"
    ? messages.navItemWithCount(label, shown.value)
    : `${label}, ${messages.navItemTotal(shown.value)}`;
}
