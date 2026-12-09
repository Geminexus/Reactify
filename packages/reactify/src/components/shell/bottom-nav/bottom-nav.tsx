import { Fragment, type ComponentProps, type ReactNode } from "react";

import { textOf } from "../../../lib/item-text";

import { useAppShell } from "../app-shell/app-shell-context";
import { isNavLink, type NavConfig, type NavLink } from "../nav/nav";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { renderNavLink, withItemProps } from "../nav/render-nav-link";
import { NavIconBadge, NavItemLabel } from "../nav/nav-badge";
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

// A coluna parte da largura do rótulo (`flex-auto`) e divide a sobra: o
// rótulo longo (Entregas) leva mais que o curto (Mais), e cinco itens cabem
// inteiros mesmo na tela de 360px. A largura do rótulo já reserva o negrito
// (`BottomNavLabel`), então nada pula ao navegar. Só sem espaço nem para os
// rótulos o texto quebra em até duas linhas (e só então corta com reticências);
// o nome acessível segue inteiro. O rótulo segue a escala do breakpoint, mas
// não cresce com o degrau de tamanho da pessoa (o teto é `--kit-scale-app`, sem
// `--kit-size`: `large` e `x-large` não o aumentam, `small` ainda o reduz).
// Medido em 390px com cinco rótulos: sem o teto, ou com um teto de 1,125 do
// padrão, `Pedidos` e `Clientes` quebravam no meio da palavra; só o texto no
// tamanho padrão cabe inteiro. A margem, o respiro lateral, o vão e a
// distância do fim da tela seguem a mesma regra (`min` entre o `--spacing` e o
// valor com só `--kit-scale-app`): não crescem com `large` e `x-large`, e
// `small` ainda os reduz. Com um rótulo de duas palavras na barra, `Pedidos` em
// negrito só cabe sem o respiro extra do degrau. Sem degrau, o visual é o
// mesmo. O ícone fica no topo (`justify-start`): com um rótulo de duas linhas,
// os ícones seguem na mesma linha.
const itemClass = cn(
  "flex min-h-11 min-w-11 flex-auto flex-col items-center justify-start gap-0.5 rounded-full px-[min(var(--spacing),calc(0.25rem*var(--kit-scale-app)))] py-1 text-[length:min(var(--text-meta),calc(0.875rem*var(--kit-scale-app)))] leading-[min(var(--text-meta--line-height),calc(1.25rem*var(--kit-scale-app)))] text-muted-foreground",
  "transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline-inset",
);

/**
 * Barra de navegação do celular, uma pílula flutuante com os links
 * `mobile: true` da config. Dentro de um `AppShell` com drawer `start`, e
 * sobrando item navegável sem `mobile` (link ou grupo), o último botão
 * "Mais" abre a drawer. Fixa no fim da tela, respeitando a área segura. O
 * rótulo segue a escala do breakpoint, mas não cresce com o degrau de tamanho
 * da pessoa (`large` e `x-large` não o aumentam; `small` ainda o reduz), e
 * quebra em até duas linhas. O espaçamento da barra (margem, respiro lateral,
 * vão e distância do fim da tela) segue a mesma regra.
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
  const { messages, icons, linkRenderer: renderLink } = useKit();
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
        "fixed inset-x-[min(calc(var(--spacing)*2),calc(0.5rem*var(--kit-scale-app)))] bottom-[calc(min(calc(var(--spacing)*2),calc(0.5rem*var(--kit-scale-app)))+env(safe-area-inset-bottom))] z-30 flex items-stretch gap-[min(calc(var(--spacing)*0.5),calc(0.125rem*var(--kit-scale-app)))]",
        "rounded-full border border-border bg-card p-[min(calc(var(--spacing)*1.5),calc(0.375rem*var(--kit-scale-app)))] text-card-foreground shadow-lg",
        className,
      )}
    >
      {links.map((link) => {
        const active = link.id === activeId && !link.disabled;
        const element = renderNavLink(
          renderLink,
          link,
          <>
            <NavIconBadge
              icon={link.icon}
              label={textOf(link.label, link.textValue, "BottomNav")}
              badge={link.badge}
            />
            <BottomNavLabel
              label={link.label}
              text={textOf(link.label, link.textValue, "BottomNav")}
              badge={link.badge}
            />
          </>,
          // O `withItemProps` leva o `onSelect` do link ao clique.
          withItemProps(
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
            undefined,
            link,
            { active, disabled: Boolean(link.disabled), level: 1 },
          ),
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
          {/* A mesma casa de ícone dos links (20px): com a casa do `KitIcon`, o
              ícone saía no tamanho da biblioteca e o rótulo descia ~2px. */}
          <NavIconBadge icon={icons.menu} label={messages.navMore} badge={undefined} />
          <BottomNavLabel label={messages.navMore} text={messages.navMore} badge={undefined} />
        </button>
      )}
    </nav>
  );
}

/**
 * O rótulo do item com a largura do negrito reservada: uma cópia invisível em
 * negrito, empilhada na mesma célula da grade, dá a largura, e o item ativo
 * não cresce ao ganhar o negrito. A cópia sai da árvore acessível.
 */
function BottomNavLabel({
  label,
  text,
  badge,
}: {
  label: ReactNode;
  text: string | undefined;
  badge: number | undefined;
}) {
  return (
    <span className="grid max-w-full min-w-0">
      <NavItemLabel
        label={label}
        text={text}
        badge={badge}
        className="col-start-1 row-start-1 line-clamp-2 min-w-0 text-center wrap-anywhere"
      />
      <span
        aria-hidden
        className="invisible col-start-1 row-start-1 h-0 overflow-hidden font-semibold whitespace-nowrap"
      >
        {text}
      </span>
    </span>
  );
}
