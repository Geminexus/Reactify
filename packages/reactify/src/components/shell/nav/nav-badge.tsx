import type { ReactNode } from "react";

import { IconSlot } from "../../../lib/icon-slot";
import { initials } from "../../../lib/initials";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { badgeText, countSuffix, shownCount } from "./nav-count";

/*
 * Selo de contagem e nome acessível dos itens de navegação, iguais nos três
 * modos (Drawer aberta, rail recolhido e BottomNav): a contagem positiva vai
 * no nome ("Pedidos, 3 pendentes"; o total, "Artistas, 12"), pelo
 * `aria-label` no rail (`navItemName`) e pelo sufixo oculto do rótulo nos
 * demais (`navItemCount`, `navItemTotal`); o número visível é só visual. A
 * pendência (`badge`) vence o total (`count`) quando os dois passam de zero.
 */

/**
 * O rótulo visível do item, num nó só: o texto fica na árvore acessível e só a
 * contagem positiva vai em `sr-only`, como sufixo (`messages.navItemCount` ou
 * `messages.navItemTotal`): o nome sai "Pedidos, 3 pendentes" sem repetir o
 * rótulo no DOM. Vale também para o rótulo em nó, que dá o nome pelo próprio
 * conteúdo.
 */
export function NavItemLabel({
  label,
  badge,
  count,
  className,
}: {
  label: ReactNode;
  badge: number | undefined;
  count?: number;
  className?: string;
}) {
  const { messages } = useKit();
  const suffix = countSuffix({ badge, count }, messages);
  return (
    <span className={className}>
      {label}
      {/* A vírgula separa o sufixo do rótulo na leitura, como no `navItemWithCount`. */}
      {suffix !== undefined && <span className="sr-only">, {suffix}</span>}
    </span>
  );
}

// O selo fica na quina do fim do ícone, como nos navegadores inferiores: começa
// um pouco depois do centro e sobe metade da própria altura (16px), cobrindo
// só o canto. Com mais dígitos, cresce para o fim, sem cobrir mais o ícone. A
// fonte é a do `text-count`, reduzida para caber no selo.
const iconBadgeClass =
  "absolute -top-2 start-[60%] h-4 min-w-4 rounded-full bg-foreground px-1 text-center text-count text-[length:calc(var(--text-count)*0.8)]! leading-4! text-background";

/**
 * O ícone do item com o selo da contagem por cima, no canto do fim (rail e
 * BottomNav). A pendência (`badge`) vence o total (`count`).
 */
export function NavIconBadge({
  icon,
  label,
  badge,
  count,
}: {
  icon: ReactNode | undefined;
  /** Sem `icon`, a inicial do texto do rótulo ocupa o lugar dele. */
  label: string | undefined;
  badge: number | undefined;
  count?: number;
}) {
  const { formatCount } = useFormat();
  const { locale } = useKit();
  const shown = shownCount({ badge, count });
  return (
    <span className="relative inline-flex">
      <IconSlot className="[&_svg:not([class*='size-'])]:size-5">
        {/* O monograma: o primeiro grafema de letra, em caixa alta no locale. */}
        {icon ?? (
          <span className="text-ui font-semibold">{initials(label ?? "", locale, { max: 1 })}</span>
        )}
      </IconSlot>
      {shown !== undefined && (
        <span aria-hidden className={iconBadgeClass}>
          {badgeText(shown.value, formatCount)}
        </span>
      )}
    </span>
  );
}
