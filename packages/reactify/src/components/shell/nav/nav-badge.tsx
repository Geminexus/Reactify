import type { ReactNode } from "react";

import { IconSlot } from "../../../lib/icon-slot";
import { initials } from "../../../lib/initials";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { badgeText } from "./nav-count";

/*
 * Selo de contagem e nome acessível dos itens de navegação, iguais nos três
 * modos (Drawer aberta, rail recolhido e BottomNav): a contagem positiva vai
 * no nome ("Pedidos, 3 pendentes"), pelo `aria-label` no rail
 * (`navItemWithCount`) e pelo sufixo oculto do rótulo nos demais
 * (`navItemCount`); o número visível é só visual.
 */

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
 * O rótulo visível do item, num nó só: o texto fica na árvore acessível e só a
 * contagem positiva vai em `sr-only`, como sufixo (`messages.navItemCount`):
 * o nome sai "Pedidos, 3 pendentes" sem repetir o rótulo no DOM. Vale também
 * para o rótulo em nó, que dá o nome pelo próprio conteúdo.
 */
export function NavItemLabel({
  label,
  badge,
  className,
}: {
  label: ReactNode;
  badge: number | undefined;
  className?: string;
}) {
  const { messages } = useKit();
  const count = visibleCount(badge);
  return (
    <span className={className}>
      {label}
      {/* A vírgula separa o sufixo do rótulo na leitura, como no `navItemWithCount`. */}
      {count !== undefined && <span className="sr-only">, {messages.navItemCount(count)}</span>}
    </span>
  );
}

/** O ícone do item com o selo da contagem por cima, no canto do fim (rail e BottomNav). */
export function NavIconBadge({
  icon,
  label,
  badge,
}: {
  icon: ReactNode | undefined;
  /** Sem `icon`, a inicial do texto do rótulo ocupa o lugar dele. */
  label: string | undefined;
  badge: number | undefined;
}) {
  const { formatCount } = useFormat();
  const { locale } = useKit();
  const count = visibleCount(badge);
  return (
    <span className="relative inline-flex">
      <IconSlot className="[&_svg:not([class*='size-'])]:size-5">
        {/* O monograma: o primeiro grafema de letra, em caixa alta no locale. */}
        {icon ?? (
          <span className="text-ui font-semibold">{initials(label ?? "", locale, { max: 1 })}</span>
        )}
      </IconSlot>
      {count !== undefined && (
        <span
          aria-hidden
          className={cn(
            "absolute -top-2 -end-2.5 min-w-5 rounded-full bg-foreground px-1 text-center",
            "text-count leading-5 text-background",
          )}
        >
          {badgeText(count, formatCount)}
        </span>
      )}
    </span>
  );
}
