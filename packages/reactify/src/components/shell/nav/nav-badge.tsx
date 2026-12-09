import type { ReactNode } from "react";

import { IconSlot } from "../../../lib/icon-slot";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";

/*
 * Selo de contagem e nome acessível dos itens de navegação, iguais nos três
 * modos (Drawer aberta, rail recolhido e BottomNav): a contagem positiva vai
 * no nome (`navItemWithCount`, "Pedidos, 3 pendentes"); o número visível é só
 * visual.
 */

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

/**
 * O rótulo visível do item. Com contagem, ele sai da árvore acessível e o
 * nome completo vai em `sr-only` (sem `aria-label`, que não pode divergir do
 * texto visível).
 */
export function NavItemLabel({
  label,
  badge,
  className,
}: {
  label: string;
  badge: number | undefined;
  className?: string;
}) {
  const { messages } = useKit();
  const count = visibleCount(badge);
  if (count === undefined) return <span className={className}>{label}</span>;
  return (
    <>
      <span aria-hidden className={className}>
        {label}
      </span>
      <span className="sr-only">{messages.navItemWithCount(label, count)}</span>
    </>
  );
}

/** O ícone do item com o selo da contagem por cima, no canto do fim (rail e BottomNav). */
export function NavIconBadge({
  icon,
  label,
  badge,
}: {
  icon: ReactNode | undefined;
  /** Sem `icon`, a inicial do rótulo ocupa o lugar dele. */
  label: string;
  badge: number | undefined;
}) {
  const { formatCount } = useFormat();
  const count = visibleCount(badge);
  return (
    <span className="relative inline-flex">
      <IconSlot className="[&_svg:not([class*='size-'])]:size-5">
        {icon ?? <span className="text-ui font-semibold uppercase">{label.charAt(0)}</span>}
      </IconSlot>
      {count !== undefined && (
        <span
          aria-hidden
          className={cn(
            "absolute -top-2 -end-2.5 min-w-5 rounded-full bg-foreground px-1 text-center",
            "text-caption leading-5 tabular-nums text-background",
          )}
        >
          {badgeText(count, formatCount)}
        </span>
      )}
    </span>
  );
}
