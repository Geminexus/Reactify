import { useId, useState, type ReactNode } from "react";

import { Tooltip } from "../../overlay/tooltip/tooltip";
import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../../primitives/collapsible";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import type { ClassNames } from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { NavIconBadge, NavItemLabel, navItemName, visibleCount } from "./nav-badge";
import {
  disabledReason,
  groupContains,
  isNavAction,
  isNavGroup,
  type NavAction,
  type NavChildLink,
  type NavConfig,
  type NavGroup,
  type NavLink,
} from "./nav";
import { renderNavLink } from "./render-nav-link";
import { useNavActive } from "./use-nav-active";

/**
 * As partes da lista, para `classNames`: `nav` (o `<nav>`), `sectionLabel`
 * (o título de cada seção), `item` (cada link, o botão de cada grupo e os
 * links dentro dos grupos) e `submenu` (o flyout aberto ou o painel do
 * acordeão).
 */
export const navListParts = ["nav", "sectionLabel", "item", "submenu"] as const;
export type NavListPart = (typeof navListParts)[number];

export interface NavListProps extends KitCommonProps {
  /** As seções e os itens (`NavConfig`). */
  nav: NavConfig;
  /**
   * `id` do item da página aberta; o grupo que o contém fica marcado. Sem
   * ele, vale o item cujo `href` casa o `currentPath` do `KitProvider`.
   */
  activeId?: string;
  /**
   * Como o grupo abre os filhos: menu ao lado (`flyout`) ou painel embaixo
   * (`accordion`, o padrão). Sem a prop, vale o da chave `NavList` dos padrões.
   */
  submenu?: "flyout" | "accordion";
  /**
   * Rail recolhido: só os ícones. O rótulo vira o nome acessível do link (e
   * dica no hover e no foco), com a contagem do `badge` quando passa de zero
   * (`navItemWithCount`), e o grupo abre sempre como flyout, com o rótulo
   * dele no topo.
   */
  collapsed?: boolean;
  /** Nome acessível do `<nav>`. Sem ele, o `mainNavigation` das mensagens. */
  label?: string;
  /** Classes extras da raiz (o `<nav>`); somam às do kit e às da parte `nav`. */
  className?: string;
  /** Classes por parte (`navListParts`); somam às do kit. */
  classNames?: ClassNames<NavListPart>;
}

const itemClass = cn(
  "flex h-11 w-full items-center gap-3 rounded-sm px-3 text-left text-ui text-muted-foreground md:h-9",
  "transition-[background-color,color,padding] duration-(--duration-fast) ease-enter",
  "hover:bg-sidebar-accent hover:text-foreground focus-visible:focus-outline-inset",
);

// Ativo: peso, tinta cheia e (aberto) deslocamento para dentro.
const activeLinkClass = "bg-sidebar-accent font-semibold text-foreground";
const activeGroupClass = "font-semibold text-foreground";
const collapsedClass = "justify-center px-0";

/**
 * Lista da navegação por config (uso interno da Drawer). Os links vêm do
 * `linkRenderer` do `KitProvider`, com `aria-current="page"` no ativo. O
 * grupo abre os filhos como flyout (no hover, no clique e no Enter; Esc
 * fecha e devolve o foco) ou como acordeão (aberto de início quando contém
 * a página aberta).
 */
export function NavList(allProps: NavListProps) {
  const {
    nav,
    activeId: ownActiveId,
    submenu = "accordion",
    collapsed = false,
    label,
    className,
    classNames,
  } = useKitDefaults("NavList", allProps);
  const { messages } = useKit();
  // Sem `activeId`, vale o item cujo `href` casa o `currentPath` do provider.
  const { activeId } = useNavActive(nav, ownActiveId, { useShellNav: false });
  return (
    <nav
      aria-label={label ?? messages.mainNavigation}
      className={cn("flex flex-col", classNames?.nav, className)}
    >
      {nav.map((section) => (
        <div key={section.id} className="flex flex-col gap-0.5 py-2 first:pt-0">
          {section.label && !collapsed && (
            <p
              className={cn(
                "px-3 pb-1 text-caption uppercase text-muted-foreground",
                classNames?.sectionLabel,
              )}
            >
              {section.label}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const shared = { activeId, collapsed, classNames };
              let entry: ReactNode;
              if (isNavAction(item)) entry = <NavActionEntry item={item} {...shared} />;
              else if (!isNavGroup(item)) entry = <NavLinkEntry item={item} {...shared} />;
              else if (collapsed || submenu === "flyout")
                entry = <FlyoutGroup group={item} {...shared} />;
              else entry = <AccordionGroup group={item} {...shared} />;
              return <li key={item.id}>{entry}</li>;
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

interface EntryProps {
  activeId: string | undefined;
  collapsed: boolean;
  classNames: ClassNames<NavListPart> | undefined;
}

function NavLinkEntry({ item, activeId, collapsed, classNames }: EntryProps & { item: NavLink }) {
  const { linkRenderer: renderLink, messages } = useKit();
  // Desabilitado nunca é a página aberta, nem com o `activeId` apontando para ele.
  const active = item.id === activeId && !item.disabled;
  const reason = disabledReason(item.disabled);
  const link = renderNavLink(
    renderLink,
    item,
    <ItemContent icon={item.icon} label={item.label} badge={item.badge} collapsed={collapsed} />,
    {
      className: cn(
        itemClass,
        active && activeLinkClass,
        active && !collapsed && "ps-4",
        collapsed && collapsedClass,
        classNames?.item,
      ),
      ...(active ? { "aria-current": "page" as const } : {}),
      ...(collapsed ? { "aria-label": navItemName(item.label, item.badge, messages) } : {}),
      ...(item["data-testid"] ? { "data-testid": item["data-testid"] } : {}),
    },
  );
  // A dica fica sempre na árvore e só liga recolhido: trocar a árvore
  // recriaria o link e tiraria o foco dele quando o rail expande. Com motivo,
  // a dica liga também aberta: no rail traz o rótulo e o motivo.
  return (
    <Tooltip
      content={collapsed ? <TipWithReason label={item.label} reason={reason} /> : reason}
      side="right"
      disabled={!collapsed && reason === undefined}
    >
      {link}
    </Tooltip>
  );
}

// A dica do rail: o rótulo e, num item desabilitado, o motivo embaixo.
function TipWithReason({ label, reason }: { label: string; reason: string | undefined }) {
  if (reason === undefined) return label;
  return (
    <span className="flex flex-col">
      <span>{label}</span>
      <span>{reason}</span>
    </span>
  );
}

// A ação é um `button` com o mesmo visual e a mesma dica do link no rail.
function NavActionEntry({ item, collapsed, classNames }: EntryProps & { item: NavAction }) {
  return (
    <Tooltip content={item.label} side="right" disabled={!collapsed}>
      <button
        type="button"
        data-slot="nav-action"
        onClick={item.onSelect}
        aria-label={collapsed ? item.label : undefined}
        data-testid={item["data-testid"]}
        className={cn(itemClass, collapsed && collapsedClass, classNames?.item)}
      >
        <ItemContent icon={item.icon} label={item.label} badge={undefined} collapsed={collapsed} />
      </button>
    </Tooltip>
  );
}

// O botão do grupo leva `data-nav-id`: recolhido o grupo é flyout e aberto é
// acordeão, então o botão é recriado na troca; a Drawer rail acha o novo por
// essa chave para devolver o foco.
function AccordionGroup({ group, activeId, classNames }: EntryProps & { group: NavGroup }) {
  const active = groupContains(group, activeId);
  const [open, setOpen] = useState(active);
  // O ativo passou a ser filho deste grupo (navegação por fora da lista): abre,
  // sem impedir que a pessoa o feche depois (ajuste de estado no render).
  const [wasActive, setWasActive] = useState(active);
  if (wasActive !== active) {
    setWasActive(active);
    if (active) setOpen(true);
  }
  return (
    <Collapsible open={open} onOpenChange={setOpen}>
      <CollapsibleTrigger
        data-nav-id={group.id}
        data-active={active || undefined}
        data-testid={group["data-testid"]}
        className={cn("group/nav-group", itemClass, active && activeGroupClass, classNames?.item)}
      >
        <ItemContent icon={group.icon} label={group.label} badge={group.badge} collapsed={false} />
        <KitIcon
          name="expand"
          className="transition-transform duration-(--duration-fast) group-data-panel-open/nav-group:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className={classNames?.submenu}>
        <ul className="flex flex-col gap-0.5 pt-0.5 ps-7">
          {group.children.map((child) => (
            <li key={child.id}>
              <ChildLink child={child} activeId={activeId} classNames={classNames} />
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}

function ChildLink({
  child,
  activeId,
  classNames,
}: Omit<EntryProps, "collapsed"> & { child: NavChildLink }) {
  const { linkRenderer: renderLink } = useKit();
  const active = child.id === activeId && !child.disabled;
  const reason = disabledReason(child.disabled);
  const link = renderNavLink(renderLink, child, <ChildContent child={child} />, {
    className: cn(itemClass, active && activeLinkClass, classNames?.item),
    ...(active ? { "aria-current": "page" as const } : {}),
    ...(child["data-testid"] ? { "data-testid": child["data-testid"] } : {}),
  });
  return (
    <Tooltip content={reason} side="right" disabled={reason === undefined}>
      {link}
    </Tooltip>
  );
}

function FlyoutGroup({ group, activeId, collapsed, classNames }: EntryProps & { group: NavGroup }) {
  const { linkRenderer: renderLink, messages } = useKit();
  const active = groupContains(group, activeId);
  const items = group.children.map((child) => {
    const content = <ChildContent child={child} />;
    if (child.disabled) {
      // Sem `href`: o item do menu segue focável e descrito pelo motivo, mas
      // não navega nem é ativo.
      return (
        <DisabledFlyoutItem
          key={child.id}
          child={child}
          content={content}
          className={cn("min-h-11 text-ui md:min-h-9", classNames?.item)}
        />
      );
    }
    const current = child.id === activeId;
    return (
      <DropdownMenuLinkItem
        key={child.id}
        // O mesmo conteúdo vai ao renderer e como filho: no `render`, as props
        // do elemento devolvido vencem as do item.
        render={renderNavLink(
          renderLink,
          child,
          content,
          current ? { "aria-current": "page" } : {},
        )}
        closeOnClick
        data-testid={child["data-testid"]}
        className={cn("min-h-11 text-ui md:min-h-9", current && "font-semibold", classNames?.item)}
      >
        {content}
      </DropdownMenuLinkItem>
    );
  });
  return (
    <DropdownMenu>
      {/* Recolhido, o grupo ganha a dica com o rótulo, como os links; ela
          fica sempre na árvore para o botão (e o foco) não ser recriado. */}
      <Tooltip content={group.label} side="right" disabled={!collapsed}>
        <DropdownMenuTrigger
          // Hover abre como o clique e o Enter: nunca o único caminho.
          openOnHover
          data-nav-id={group.id}
          data-active={active || undefined}
          data-testid={group["data-testid"]}
          aria-label={collapsed ? navItemName(group.label, group.badge, messages) : undefined}
          className={cn(
            itemClass,
            "data-popup-open:bg-sidebar-accent data-popup-open:text-foreground",
            active && activeGroupClass,
            collapsed && collapsedClass,
            classNames?.item,
          )}
        >
          <ItemContent
            icon={group.icon}
            label={group.label}
            badge={group.badge}
            collapsed={collapsed}
          />
          {!collapsed && <KitIcon name="submenu" />}
        </DropdownMenuTrigger>
      </Tooltip>
      <DropdownMenuContent
        side="right"
        align="start"
        className={cn("w-auto max-w-80 min-w-48", classNames?.submenu)}
      >
        {/* Recolhido, o botão não mostra o rótulo: ele vem no topo do menu. */}
        {collapsed ? (
          <DropdownMenuGroup>
            <DropdownMenuLabel>{group.label}</DropdownMenuLabel>
            {items}
          </DropdownMenuGroup>
        ) : (
          items
        )}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

// O filho desabilitado do flyout: item de menu desabilitado, com o motivo (se
// houver) como descrição acessível.
function DisabledFlyoutItem({
  child,
  content,
  className,
}: {
  child: NavChildLink;
  content: ReactNode;
  className: string;
}) {
  const reasonId = useId();
  const reason = disabledReason(child.disabled);
  return (
    <DropdownMenuItem
      disabled
      aria-describedby={reason ? reasonId : undefined}
      data-testid={child["data-testid"]}
      className={className}
    >
      {content}
      {reason && (
        <span id={reasonId} hidden>
          {reason}
        </span>
      )}
    </DropdownMenuItem>
  );
}

function ItemContent({
  icon,
  label,
  badge,
  collapsed,
}: {
  icon: ReactNode | undefined;
  label: string;
  badge: number | undefined;
  collapsed: boolean;
}) {
  // Recolhido: só o ícone (ou a inicial), com o selo sobre ele (o nome vem do `aria-label`).
  if (collapsed) return <NavIconBadge icon={icon} label={label} badge={badge} />;
  const count = visibleCount(badge);
  return (
    <>
      {icon != null && <IconSlot>{icon}</IconSlot>}
      <NavItemLabel label={label} badge={badge} className="min-w-0 flex-1 truncate" />
      {count !== undefined && <Count value={count} hidden />}
    </>
  );
}

function ChildContent({ child }: { child: NavChildLink }) {
  return (
    <>
      <span className="min-w-0 flex-1 truncate">{child.label}</span>
      {child.badge !== undefined && child.badge > 0 && <Count value={child.badge} />}
    </>
  );
}

// `hidden`: a contagem já está no nome acessível do item (`NavItemLabel`).
function Count({ value, hidden = false }: { value: number; hidden?: boolean }) {
  return (
    <span
      aria-hidden={hidden || undefined}
      className="rounded-full bg-muted px-1.5 text-meta tabular-nums text-foreground"
    >
      {value}
    </span>
  );
}
