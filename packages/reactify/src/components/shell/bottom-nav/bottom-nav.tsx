import { Fragment, type ComponentProps } from "react";

import { useAppShell } from "../app-shell/app-shell-context";
import { isNavLink, type NavConfig, type NavLink } from "../nav/nav";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { renderNavLink } from "../nav/render-nav-link";
import { NavIconBadge, NavItemLabel } from "../nav/nav-badge";
import { KitIcon } from "../../../lib/kit-icon";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import { useNavActive } from "../nav/use-nav-active";
import { cn } from "../../../lib/utils";

/** As partes da BottomNav, para `classNames`: `item` (cada link) e `more` (o botão Mais). */
export const bottomNavParts = ["item", "more"] as const;
export type BottomNavPart = (typeof bottomNavParts)[number];

/** Os atributos `data-*` estáveis da BottomNav (`StateAttribute`), no `item`. */
export const bottomNavStates = [
  {
    part: "item",
    attr: "data-active",
    when: "A página aberta (o link também traz `aria-current`).",
  },
  { part: "item", attr: "data-disabled", when: "Item indisponível (`disabled`)." },
] as const satisfies readonly StateAttribute<BottomNavPart>[];

/**
 * Folga que a barra inferior ocupa (altura da pílula, margem e a área segura
 * do aparelho). O `AppShell` a reserva no fim do conteúdo.
 */
export const BOTTOM_NAV_INSET = "calc(var(--spacing) * 20 + env(safe-area-inset-bottom))";

export interface BottomNavProps extends Omit<ComponentProps<"nav">, "children">, KitCommonProps {
  /**
   * A mesma config da Drawer: entram os links com `mobile: true`. Sem ela, a
   * `nav` do `AppShell`; sem nenhuma das duas, a barra não desenha nada (e
   * avisa no console, em desenvolvimento).
   */
  nav?: NavConfig;
  /**
   * `id` do item da página aberta. Sem ele, o do `AppShell` (quando a `nav`
   * vem dele) ou o item cujo `href` casa o `currentPath` do `KitProvider`.
   */
  activeId?: string;
  /** Nome acessível do `<nav>`. Padrão: a mensagem `mainNavigation` do kit. */
  label?: string;
  /** Classes por parte (`bottomNavParts`); somam às do kit. */
  classNames?: ClassNames<BottomNavPart>;
}

// Colunas iguais (`flex-1`, base 0): a largura não depende do rótulo nem do
// negrito do ativo, e nada pula ao navegar. O recuo curto (`px-1`) e o vão de
// 2px deixam os cinco rótulos comuns (Entregas, Pedidos) inteiros em 390px;
// mais estreito que isso, o rótulo corta com reticências.
const itemClass = cn(
  "flex min-h-11 min-w-11 flex-1 flex-col items-center justify-center gap-0.5 rounded-full px-1 py-1 text-meta text-muted-foreground",
  "transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline-inset",
);

/**
 * Barra de navegação do celular, uma pílula flutuante com os links
 * `mobile: true` da config. Dentro de um `AppShell` com drawer `start`, e
 * sobrando item navegável sem `mobile` (link ou grupo), o último botão
 * "Mais" abre a drawer. Fixa no fim da tela, respeitando a área segura.
 * `className` e `classNames` aceitam padrão pelo `KitDefaults` (chave
 * `BottomNav`).
 */
export function BottomNav(allProps: BottomNavProps) {
  const {
    nav: ownNav,
    activeId: ownActiveId,
    label,
    className,
    classNames,
    ...rest
  } = useKitDefaults("BottomNav", allProps);
  const { messages, linkRenderer: renderLink } = useKit();
  const shell = useAppShell();
  const { nav, activeId } = useNavActive(ownNav, ownActiveId);
  if (nav === undefined) {
    warnOnce(
      "BottomNav: sem `nav`. Passe a `nav` na BottomNav ou no AppShell; nada foi desenhado.",
    );
    return null;
  }
  const items = nav.flatMap((section) => section.items);
  // Só link `mobile` entra na barra; grupo e ação ficam na drawer (o "Mais").
  const links = items.filter((item): item is NavLink => isNavLink(item) && item.mobile === true);
  const hasLeftover = items.some((item) => !isNavLink(item) || item.mobile !== true);
  const showMore = shell !== null && shell.hasStart && hasLeftover;

  return (
    <nav
      data-slot="bottom-nav"
      aria-label={label ?? messages.mainNavigation}
      {...rest}
      className={cn(
        "fixed inset-x-2 bottom-[calc(var(--spacing)*2+env(safe-area-inset-bottom))] z-30 flex items-stretch gap-0.5",
        "rounded-full border border-border bg-card p-1.5 text-card-foreground shadow-lg",
        className,
      )}
    >
      {links.map((link) => {
        const active = link.id === activeId && !link.disabled;
        const element = renderNavLink(
          renderLink,
          link,
          <>
            <NavIconBadge icon={link.icon} label={link.label} badge={link.badge} />
            <NavItemLabel label={link.label} badge={link.badge} className="max-w-full truncate" />
          </>,
          {
            className: cn(
              itemClass,
              active && "bg-accent font-semibold text-foreground",
              classNames?.item,
            ),
            ...(active ? { "aria-current": "page" as const, "data-active": "" } : {}),
            ...(link.disabled ? { "data-disabled": "" } : {}),
            ...(link["data-testid"] ? { "data-testid": link["data-testid"] } : {}),
          },
        );
        return <Fragment key={link.id}>{element}</Fragment>;
      })}
      {showMore && (
        <button
          type="button"
          aria-haspopup="dialog"
          aria-expanded={shell.open}
          onClick={() => shell.setOpen(true)}
          className={cn(itemClass, classNames?.more)}
        >
          <KitIcon name="menu" />
          <span className="max-w-full truncate">{messages.navMore}</span>
        </button>
      )}
    </nav>
  );
}
