import { useRef, type ComponentProps, type ReactNode } from "react";

import { useAppShellBase } from "../app-shell/app-shell-context";
import { ScrollRow } from "../scroll-row/scroll-row";
import { NavItemLabel } from "../nav/nav-badge";
import { NavFlyout } from "../nav/nav-flyout";
import { NavPanelEntry, type NavPanelClassNames } from "../nav/nav-panel";
import { ActionButton, ItemCount, ItemTip, stateMarks, testId } from "../nav/nav-menu-items";
import { renderNavLink, withItemProps } from "../nav/render-nav-link";
import {
  disabledReason,
  groupContains,
  isNavAction,
  isNavGroup,
  type NavAction,
  type NavConfig,
  type NavGroup,
  type NavItem,
  type NavItemPropsFn,
  type NavItemIcons,
  type NavLink,
  navItemIcon,
} from "../nav/nav";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { hideClass, type HideValue } from "../../../lib/responsive-classes";
import { cn } from "../../../lib/utils";
import {
  NavigationMenu,
  NavigationMenuList,
  NavigationMenuPositioner,
} from "../../../primitives/navigation-menu";

/*
 * A navegação em linha da `AppBar`: as seções da `NavConfig` numa fila só,
 * sem o título da seção, dentro da `ScrollRow` (a fila cheia rola com
 * esmaecimento nas pontas, sem setas). Interno: sai pela prop `nav`.
 */

/** As props do `<nav>` da fila (`slotProps.nav`), com o `hide` por breakpoint. */
export interface AppBarNavProps extends Omit<ComponentProps<"nav">, "children"> {
  /**
   * Quando a fila some, por CSS. Padrão: `"mobile"` (abaixo do breakpoint de
   * celular, onde a `BottomNav` e a drawer cuidam). Ex.: `{ base: true, lg: false }`.
   */
  hide?: HideValue;
}

// Alvo na altura do item da densidade (44px no toque; a fila à vista no celular, com `hide` próprio);
// o rótulo não quebra: a fila rola quando não cabe.
const itemClass = cn(
  "inline-flex min-h-(--density-item-height) items-center gap-2 rounded-md px-3 whitespace-nowrap text-ui text-muted-foreground",
  "transition-colors duration-(--duration-fast) ease-enter",
  "hover:bg-muted hover:text-foreground focus-visible:focus-outline-inset",
);
// Ativo como na `BottomNav`: fundo de destaque, tinta cheia e peso.
const activeClass = "bg-accent font-semibold text-foreground hover:bg-accent";
const disabledClass = "cursor-not-allowed opacity-50 hover:bg-transparent";

interface EntryProps {
  activeId: string | undefined;
  itemProps: NavItemPropsFn | undefined;
  /** O `classNames.navItem` da barra. */
  itemClassName: string | undefined;
  /** O `classNames.navMenu` da barra (o menu do grupo). */
  menuClassName: string | undefined;
  /** As partes `navPanel`, `navPanelItem` e `navPanelFeatured` da barra. */
  panelClassNames: NavPanelClassNames;
  /** Fecha o painel aberto (a ação de dentro dele). */
  closePanel: () => void;
}

/** O grupo abre em painel (`layout: "panel"`)? */
function isPanelGroup(item: NavItem): boolean {
  return isNavGroup(item) && item.layout === "panel";
}

export function AppBarNav({
  nav,
  activeId,
  itemProps,
  itemClassName,
  menuClassName,
  panelClassNames,
  navClassName,
  navProps,
}: Omit<EntryProps, "closePanel"> & {
  nav: NavConfig;
  /** O `classNames.nav` da barra. */
  navClassName: string | undefined;
  navProps: AppBarNavProps | undefined;
}) {
  const { messages, display } = useKit();
  // O breakpoint de celular é o da casca (o mesmo do botão de menu e da
  // `BottomNav`); fora dela, o do provider.
  const shell = useAppShellBase();
  const mobileBreakpoint = shell?.mobileBreakpoint ?? display.mobileBreakpoint;
  const { hide = "mobile", className, ...rest } = navProps ?? {};
  const actionsRef = useRef<{ unmount: () => void; close: () => void }>(null);
  const closePanel = () => actionsRef.current?.close();
  const entry = { activeId, itemProps, itemClassName, menuClassName, panelClassNames, closePanel };
  const items = nav.flatMap((section) => section.items);
  const navAttributes = {
    "aria-label": messages.mainNavigation,
    ...rest,
    "data-slot": "app-bar-nav",
    className: cn(
      "min-w-0",
      hideClass(hide, {
        mobileBreakpoint,
        label: "AppBar.slotProps.nav.hide",
      }),
      navClassName,
      className,
    ),
  };
  const row = (
    // Um Tab por item (navegação de site, não `toolbar`); sem setas na fila: o
    // gesto, a roda e o foco a rolam, e o esmaecimento marca a ponta.
    <ScrollRow arrows="never" gap="xs" step="item">
      {items.map((item) => (
        <AppBarNavEntry key={item.id} item={item} {...entry} />
      ))}
    </ScrollRow>
  );
  // Sem grupo em painel, a fila é a de sempre: o `NavigationMenu` só entra
  // quando há painel a abrir.
  if (!items.some(isPanelGroup)) return <nav {...navAttributes}>{row}</nav>;
  return (
    <NavigationMenu {...navAttributes} actionsRef={actionsRef}>
      {/* A lista do menu fica em volta da fila (que desenha o próprio `ul`):
          é ela que fecha o painel no clique fora e na saída do ponteiro. */}
      <NavigationMenuList render={<div />} className="block min-w-0">
        {row}
      </NavigationMenuList>
      <NavigationMenuPositioner />
    </NavigationMenu>
  );
}

function AppBarNavEntry({ item, ...entry }: EntryProps & { item: NavItem }) {
  if (isNavAction(item)) return <ActionEntry action={item} {...entry} />;
  if (isNavGroup(item) && item.layout === "panel") {
    return (
      <NavPanelEntry
        group={item}
        activeId={entry.activeId}
        itemProps={entry.itemProps}
        slot="app-bar-nav-item"
        classNames={entry.panelClassNames}
        onClose={entry.closePanel}
        triggerClassName={(state) =>
          cn(
            "group/app-bar-item",
            itemClass,
            "data-popup-open:bg-muted data-popup-open:text-foreground",
            state.active && activeClass,
            state.disabled && disabledClass,
            entry.itemClassName,
          )
        }
        body={<GroupBody group={item} activeId={entry.activeId} />}
      />
    );
  }
  if (isNavGroup(item)) {
    return (
      <NavFlyout
        group={item}
        side="bottom"
        tipSide="bottom"
        activeId={entry.activeId}
        // O `navItem` da barra não vale para o menu; o `navMenu` vai à caixa dele.
        classNames={{ submenu: entry.menuClassName }}
        itemProps={entry.itemProps}
        where="AppBar"
        slot="app-bar-nav-item"
        triggerClassName={(state) =>
          cn(
            "group/app-bar-item",
            itemClass,
            "data-popup-open:bg-muted data-popup-open:text-foreground",
            state.active && activeClass,
            state.disabled && disabledClass,
            entry.itemClassName,
          )
        }
        body={<GroupBody group={item} activeId={entry.activeId} />}
      />
    );
  }
  return <LinkEntry link={item} {...entry} />;
}

// O corpo do botão do grupo (menu ou painel): o item e a seta, que gira com
// ele aberto.
function GroupBody({ group, activeId }: { group: NavGroup; activeId: string | undefined }) {
  return (
    <>
      <ItemBody item={group} active={groupContains(group, activeId)} />
      <KitIcon
        name="expand"
        className="transition-transform duration-(--duration-fast) group-data-popup-open/app-bar-item:rotate-180 motion-reduce:transition-none"
      />
    </>
  );
}

// Ícone opcional (o `activeIcon` no ativo, pelo `navItemIcon`), rótulo (com a
// contagem no nome acessível) e a contagem visível.
function ItemBody({
  item,
  active,
}: {
  item: NavItemIcons & { label: ReactNode; badge?: number; count?: number };
  active: boolean;
}) {
  const icon = navItemIcon(item, { active });
  return (
    <>
      {icon != null && <IconSlot>{icon}</IconSlot>}
      <NavItemLabel label={item.label} badge={item.badge} count={item.count} />
      <ItemCount item={item} />
    </>
  );
}

function LinkEntry({ link, activeId, itemProps, itemClassName }: EntryProps & { link: NavLink }) {
  const { linkRenderer: renderLink } = useKit();
  const disabled = Boolean(link.disabled);
  // Desabilitado nunca é a página aberta, nem com o `activeId` apontando para ele.
  const active = link.id === activeId && !disabled;
  const state = { active, disabled };
  const element = renderNavLink(
    renderLink,
    link,
    <ItemBody item={link} active={active} />,
    withItemProps(
      {
        "data-slot": "app-bar-nav-item",
        className: cn(itemClass, active && activeClass, itemClassName),
        ...stateMarks(state),
        ...(active ? { "aria-current": "page" as const } : {}),
        ...testId(link),
      },
      itemProps,
      link,
      { ...state, level: 1 },
    ),
  );
  return (
    <ItemTip reason={disabledReason(link.disabled)} side="bottom">
      {element}
    </ItemTip>
  );
}

// A ação é um `button` que chama o `onSelect`. Desabilitada, segue focável (a
// dica abre no foco), descrita pelo motivo, e não chama o `onSelect`.
function ActionEntry({ action, itemProps, itemClassName }: EntryProps & { action: NavAction }) {
  const disabled = Boolean(action.disabled);
  const reason = disabledReason(action.disabled);
  const state = { active: false, disabled };
  const props = withItemProps(
    {
      "data-slot": "app-bar-nav-item",
      className: cn(itemClass, disabled && disabledClass, itemClassName),
      ...stateMarks(state),
      ...testId(action),
    },
    itemProps,
    action,
    { ...state, level: 1 },
  );
  return (
    <ItemTip reason={reason} side="bottom">
      <ActionButton
        {...props}
        action={action}
        reason={reason}
        body={<ItemBody item={action} active={false} />}
      />
    </ItemTip>
  );
}
