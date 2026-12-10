import { useState, type ComponentPropsWithRef, type ReactNode } from "react";

import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "../../../primitives/collapsible";
import { resolvePartClass, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import type { KitRounded } from "../../../foundations/vocabulary";
import { NavIconBadge, NavItemLabel } from "./nav-badge";
import { navItemName } from "./nav-count";
import {
  disabledReason,
  groupContains,
  isNavAction,
  isNavChildGroup,
  isNavGroup,
  type NavAction,
  type NavChildGroup,
  type NavChildItem,
  type NavChildLink,
  type NavConfig,
  type NavGroup,
  type NavItem,
  type NavItemPropsFn,
  type NavLink,
  navItemIcon,
} from "./nav";
import {
  ActionButton,
  ChildContent,
  ItemCount,
  ItemTip,
  itemText,
  useReasonDescription,
  labelClass,
  stateMarks,
  testId,
  type MenuItemProps,
} from "./nav-menu-items";
import { NavFlyout } from "./nav-flyout";
import { renderNavLink, withItemProps } from "./render-nav-link";
import { useNavActive } from "./use-nav-active";

/**
 * As partes da lista, para `classNames`: `nav` (o `<nav>`), `sectionLabel`
 * (o título de cada seção), `item` (cada link, o botão de cada grupo e os
 * links dentro dos grupos) e `submenu` (o flyout aberto ou o painel do
 * acordeão) e `count` (o total informativo do item, `count`, na lista aberta:
 * o número discreto à direita; a pílula da pendência, `badge`, não muda).
 */
export const navListParts = ["nav", "sectionLabel", "item", "submenu", "count"] as const;
export type NavListPart = (typeof navListParts)[number];

/**
 * O estado que a função de cada parte em `classNames` recebe, com os mesmos
 * nomes dos `data-*` do item (`navListStates`). No `item` e no `count`, o do
 * próprio item (o grupo é `active` quando contém a página aberta); no `submenu`, o do grupo
 * dono; no `nav` e no `sectionLabel`, os dois são sempre `false`.
 */
export interface NavListClassState {
  active: boolean;
  disabled: boolean;
}

/** Os atributos `data-*` estáveis da NavList (`StateAttribute`), no `item`. */
export const navListStates = [
  {
    part: "item",
    attr: "data-active",
    when: "A página aberta, ou o grupo que a contém (o link também traz `aria-current`).",
  },
  {
    part: "item",
    attr: "data-disabled",
    when: "Item indisponível (`disabled`), focável e sem navegar.",
  },
] as const satisfies readonly StateAttribute<NavListPart>[];

const idle: NavListClassState = { active: false, disabled: false };

export interface NavListProps
  extends Omit<ComponentPropsWithRef<"nav">, "children">, KitCommonProps {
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
   * dica no hover e no foco), com a contagem do `badge` (ou, sem ela, do
   * `count`) quando passa de zero (`navItemWithCount`, `navItemTotal`), e o grupo abre sempre como flyout, com o rótulo
   * dele no topo.
   */
  collapsed?: boolean;
  /** Nome acessível do `<nav>`. Sem ele, o `mainNavigation` das mensagens. */
  label?: string;
  /** Classes extras da raiz (o `<nav>`); somam às do kit e às da parte `nav`. */
  className?: string;
  /**
   * Classes por parte (`navListParts`); somam às do kit. Cada parte aceita
   * texto ou função do estado (`NavListClassState`):
   * `{ item: ({ active }) => (active ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<NavListPart, NavListClassState>;
  /**
   * Props do elemento interativo de cada item (o link, o botão do grupo ou da
   * ação, o item do flyout): pré-carregar a rota no hover, marcar para teste.
   * Recebe o item e o estado (`active`, `disabled`, `level`). Ver `NavItemPropsFn`.
   *
   * @example
   * itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })}
   */
  itemProps?: NavItemPropsFn;
  /**
   * Troca o `icon` pelo `activeIcon` no item ativo (ver `NavItemIcons`).
   * `false` mantém o ícone normal. Padrão: `true`; sem a prop, vale o da
   * chave `NavList` dos padrões.
   *
   * @example
   * <NavList nav={nav} activeIcon={false} />
   */
  activeIcon?: boolean;
  /**
   * Raio dos itens (o fundo do ativo e do hover). Sem a prop, vale o da chave
   * `NavList` dos padrões e, depois, `sm`. O flyout em portal segue o padrão.
   *
   * @example
   * <NavList nav={nav} itemRounded="full" />
   */
  itemRounded?: KitRounded;
}

// O raio do item sai de uma variável da raiz (texto inteiro no fonte, para o
// Tailwind gerar): cada item lê `--nav-item-radius` e, sem ela, o raio `sm`.
const itemRadiusVars: Record<KitRounded, string> = {
  none: "[--nav-item-radius:0px]",
  xs: "[--nav-item-radius:var(--radius-xs)]",
  sm: "[--nav-item-radius:var(--radius-sm)]",
  md: "[--nav-item-radius:var(--radius-md)]",
  lg: "[--nav-item-radius:var(--radius-lg)]",
  xl: "[--nav-item-radius:var(--radius-xl)]",
  full: "[--nav-item-radius:calc(infinity*1px)]",
};

// Altura mínima, não fixa: o rótulo longo quebra em linhas (nunca corta em
// silêncio), e a linha única segue a altura do item da densidade (44px no toque).
const itemClass = cn(
  "flex min-h-(--density-item-height) w-full items-center gap-3 rounded-[var(--nav-item-radius,var(--radius-sm))] px-3 py-2 text-left text-ui text-muted-foreground",
  "transition-[background-color,color,padding] duration-(--duration-fast) ease-enter",
  "hover:bg-sidebar-accent hover:text-foreground focus-visible:focus-outline-inset",
);

// Ativo: peso, tinta cheia e (aberto) deslocamento para dentro.
const activeLinkClass = "bg-sidebar-accent font-semibold text-foreground";
// O grupo do acordeão mostra o filho ativo logo abaixo: ele marca só o peso.
const activeGroupClass = "font-semibold text-foreground";
const collapsedClass = "justify-center px-0";
const disabledClass = "cursor-not-allowed opacity-50 hover:bg-transparent";

/**
 * Lista da navegação por config (uso interno da Drawer). Os links vêm do
 * `linkRenderer` do `KitProvider`, com `aria-current="page"` no ativo. O
 * grupo abre os filhos como flyout (no hover, no clique e no Enter; Esc
 * fecha e devolve o foco) ou como acordeão (aberto de início quando contém
 * a página aberta). Props nativas e eventos do `<nav>` chegam à raiz.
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
    itemProps,
    activeIcon = true,
    itemRounded,
    ...rest
  } = useKitDefaults("NavList", allProps);
  const { messages } = useKit();
  // Sem `activeId`, vale o item cujo `href` casa o `currentPath` do provider.
  const { activeId } = useNavActive(nav, ownActiveId, { useShellNav: false });
  return (
    <nav
      aria-label={label ?? messages.mainNavigation}
      {...rest}
      data-slot="nav-list"
      className={cn(
        "flex flex-col",
        itemRounded && itemRadiusVars[itemRounded],
        resolvePartClass(classNames?.nav, idle),
        className,
      )}
    >
      {nav.map((section) => (
        // A seção com título abre espaço antes e depois dele; a sem título não
        // marca a divisa: os itens seguem o mesmo ritmo de uma seção à outra.
        <div
          key={section.id}
          className={cn(
            "flex flex-col gap-0.5",
            section.label ? "py-2 first:pt-0" : "pt-0.5 first:pt-0",
          )}
        >
          {section.label && !collapsed && (
            <p
              className={cn(
                "px-3 pb-1 text-label text-muted-foreground",
                resolvePartClass(classNames?.sectionLabel, idle),
              )}
            >
              {section.label}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const shared = { activeId, collapsed, classNames, itemProps, activeIcon };
              let entry: ReactNode;
              if (isNavAction(item)) entry = <ActionEntry item={item} level={1} {...shared} />;
              else if (!isNavGroup(item)) entry = <NavLinkEntry item={item} {...shared} />;
              else if (collapsed || submenu === "flyout")
                entry = <FlyoutGroup group={item} {...shared} />;
              else entry = <AccordionGroup group={item} level={1} {...shared} />;
              return <li key={item.id}>{entry}</li>;
            })}
          </ul>
        </div>
      ))}
    </nav>
  );
}

interface EntryProps extends MenuItemProps {
  collapsed: boolean;
  /** Se o item ativo troca para o `activeIcon` (a prop `activeIcon` da lista). */
  activeIcon?: boolean;
}

function NavLinkEntry({
  item,
  activeId,
  collapsed,
  classNames,
  itemProps,
  activeIcon,
}: EntryProps & { item: NavLink }) {
  const { linkRenderer: renderLink, messages } = useKit();
  // Desabilitado nunca é a página aberta, nem com o `activeId` apontando para ele.
  const active = item.id === activeId && !item.disabled;
  const state = { active, disabled: Boolean(item.disabled) };
  const reason = disabledReason(item.disabled);
  const text = itemText(item, "NavList");
  const link = renderNavLink(
    renderLink,
    item,
    <ItemContent
      icon={navItemIcon(item, { active, activeIcon })}
      label={item.label}
      text={text}
      shortLabel={item.shortLabel}
      badge={item.badge}
      count={item.count}
      countClassName={resolvePartClass(classNames?.count, state)}
      collapsed={collapsed}
    />,
    withItemProps(
      {
        className: cn(
          itemClass,
          active && activeLinkClass,
          active && !collapsed && "ps-4",
          collapsed && collapsedClass,
          resolvePartClass(classNames?.item, state),
        ),
        ...stateMarks(state),
        ...(active ? { "aria-current": "page" as const } : {}),
        ...(collapsed && text !== undefined
          ? { "aria-label": navItemName(text, item, messages) }
          : {}),
        ...testId(item),
      },
      itemProps,
      item,
      { ...state, level: 1 },
    ),
  );
  // A dica fica sempre na árvore e só liga recolhido: trocar a árvore
  // recriaria o link e tiraria o foco dele quando o rail expande. Com motivo,
  // a dica liga também aberta: no rail traz o rótulo e o motivo.
  return (
    <ItemTip reason={reason} railText={text} collapsed={collapsed}>
      {link}
    </ItemTip>
  );
}

// A ação é um `button` com o mesmo visual e a mesma dica do link, em qualquer
// nível. Desabilitada, segue focável (a dica abre no foco), descrita pelo
// motivo, e não chama o `onSelect`. O marcador `data-slot` é interno: a Drawer
// temporária o lê para fechar no clique.
function ActionEntry({
  item,
  level,
  collapsed,
  classNames,
  itemProps,
}: Omit<EntryProps, "activeId"> & { item: NavAction; level: 1 | 2 | 3 }) {
  const { messages } = useKit();
  const text = itemText(item, "NavList");
  const reason = disabledReason(item.disabled);
  const disabled = Boolean(item.disabled);
  const state = { active: false, disabled };
  const rail = collapsed && level === 1;
  const props = withItemProps(
    {
      className: cn(
        itemClass,
        rail && collapsedClass,
        disabled && disabledClass,
        resolvePartClass(classNames?.item, state),
      ),
      ...stateMarks(state),
      ...(rail && text !== undefined ? { "aria-label": navItemName(text, item, messages) } : {}),
      ...testId(item),
    },
    itemProps,
    item,
    { ...state, level },
  );
  return (
    <ItemTip reason={reason} railText={text} collapsed={rail}>
      <ActionButton
        {...props}
        action={item}
        reason={reason}
        slot="nav-list-action"
        body={
          level === 1 ? (
            <ItemContent
              icon={item.icon}
              label={item.label}
              text={text}
              shortLabel={item.shortLabel}
              badge={item.badge}
              count={item.count}
              countClassName={resolvePartClass(classNames?.count, state)}
              collapsed={rail}
            />
          ) : (
            <ChildContent
              child={item}
              countClassName={resolvePartClass(classNames?.count, state)}
            />
          )
        }
      />
    </ItemTip>
  );
}

// O botão do grupo leva `data-nav-id`: recolhido o grupo é flyout e aberto é
// acordeão, então o botão é recriado na troca; a Drawer rail acha o novo por
// essa chave para devolver o foco. O grupo de dentro (`NavChildGroup`, o
// terceiro nível) usa o mesmo acordeão, sem ícone e com o recuo do filho.
// Desabilitado, o grupo não abre e segue focável, descrito pelo motivo.
function AccordionGroup({
  group,
  level,
  activeId,
  classNames,
  itemProps,
  activeIcon,
}: Omit<EntryProps, "collapsed"> & { group: NavGroup | NavChildGroup; level: 1 | 2 }) {
  const nested = level === 2;
  const active = groupContains(group, activeId);
  const disabled = Boolean(group.disabled);
  const reason = disabledReason(group.disabled);
  const description = useReasonDescription(reason);
  const state = { active, disabled };
  const [open, setOpen] = useState(active);
  // O ativo passou a ser filho deste grupo (navegação por fora da lista): abre,
  // sem impedir que a pessoa o feche depois (ajuste de estado no render).
  const [wasActive, setWasActive] = useState(active);
  if (wasActive !== active) {
    setWasActive(active);
    if (active) setOpen(true);
  }
  const text = itemText(group, "NavList");
  const props = withItemProps(
    {
      "data-nav-id": group.id,
      ...stateMarks(state),
      ...testId(group),
      ...(disabled ? { "aria-disabled": "true" as const } : {}),
      ...(disabled && reason ? { "aria-describedby": description.describedBy } : {}),
      className: cn(
        "group/nav-group",
        itemClass,
        active && activeGroupClass,
        disabled && disabledClass,
        resolvePartClass(classNames?.item, state),
      ),
    },
    itemProps,
    group,
    { ...state, level },
  );
  return (
    <Collapsible
      data-slot="nav-list-group"
      open={open && !disabled}
      onOpenChange={(next) => !disabled && setOpen(next)}
    >
      <ItemTip reason={reason}>
        <CollapsibleTrigger {...props}>
          <ItemContent
            icon={navItemIcon(group, { active, activeIcon })}
            label={group.label}
            text={text}
            badge={group.badge}
            count={group.count}
            countClassName={resolvePartClass(classNames?.count, state)}
            collapsed={false}
          />
          <KitIcon
            name="expand"
            className="transition-transform duration-(--duration-fast) group-data-panel-open/nav-group:rotate-180 motion-reduce:transition-none"
          />
          {disabled && description.text}
        </CollapsibleTrigger>
      </ItemTip>
      <CollapsibleContent className={resolvePartClass(classNames?.submenu, state)}>
        {/* O primeiro nível recua até o rótulo do grupo (depois do ícone); o
            terceiro, um passo a mais, com um fio que liga os netos ao grupo. */}
        <ul
          className={cn(
            "flex flex-col gap-0.5 pt-0.5",
            nested ? "ms-3 border-s border-sidebar-border ps-2" : "ps-7",
          )}
        >
          {group.children.map((child: NavChildItem) => (
            <li key={child.id}>
              {isNavChildGroup(child) ? (
                <AccordionGroup
                  group={child}
                  level={2}
                  activeId={activeId}
                  classNames={classNames}
                  itemProps={itemProps}
                  activeIcon={activeIcon}
                />
              ) : isNavAction(child) ? (
                <ActionEntry
                  item={child}
                  level={nested ? 3 : 2}
                  collapsed={false}
                  classNames={classNames}
                  itemProps={itemProps}
                />
              ) : (
                <ChildLink
                  child={child}
                  level={nested ? 3 : 2}
                  activeId={activeId}
                  classNames={classNames}
                  itemProps={itemProps}
                />
              )}
            </li>
          ))}
        </ul>
      </CollapsibleContent>
    </Collapsible>
  );
}

function ChildLink({
  child,
  level,
  activeId,
  classNames,
  itemProps,
}: Omit<EntryProps, "collapsed"> & { child: NavChildLink; level: 2 | 3 }) {
  const { linkRenderer: renderLink } = useKit();
  const active = child.id === activeId && !child.disabled;
  const state = { active, disabled: Boolean(child.disabled) };
  const reason = disabledReason(child.disabled);
  const link = renderNavLink(
    renderLink,
    child,
    <ChildContent child={child} countClassName={resolvePartClass(classNames?.count, state)} />,
    withItemProps(
      {
        className: cn(
          itemClass,
          active && activeLinkClass,
          resolvePartClass(classNames?.item, state),
        ),
        ...stateMarks(state),
        ...(active ? { "aria-current": "page" as const } : {}),
        ...testId(child),
      },
      itemProps,
      child,
      { ...state, level },
    ),
  );
  return <ItemTip reason={reason}>{link}</ItemTip>;
}

// O grupo como flyout ao lado (`NavFlyout`), com o visual do item da lista.
function FlyoutGroup({
  group,
  activeId,
  collapsed,
  classNames,
  itemProps,
  activeIcon,
}: EntryProps & { group: NavGroup }) {
  const { messages } = useKit();
  const text = itemText(group, "NavList");
  const state = {
    active: groupContains(group, activeId),
    disabled: Boolean(group.disabled),
  };
  return (
    <NavFlyout
      group={group}
      side="right"
      activeId={activeId}
      classNames={classNames}
      itemProps={itemProps}
      collapsed={collapsed}
      railText={text}
      triggerLabel={
        collapsed && text !== undefined ? navItemName(text, group, messages) : undefined
      }
      triggerClassName={(state) =>
        cn(
          itemClass,
          "data-popup-open:bg-sidebar-accent data-popup-open:text-foreground",
          // Os filhos ficam no flyout, fora da vista: o grupo do caminho
          // ganha o fundo do item ativo (recolhido, sem rótulo, o peso
          // sozinho não aparece).
          state.active && activeLinkClass,
          collapsed && collapsedClass,
          state.disabled && disabledClass,
          resolvePartClass(classNames?.item, state),
        )
      }
      body={
        <>
          <ItemContent
            icon={navItemIcon(group, { active: state.active, activeIcon })}
            label={group.label}
            text={text}
            shortLabel={group.shortLabel}
            badge={group.badge}
            count={group.count}
            countClassName={resolvePartClass(classNames?.count, state)}
            collapsed={collapsed}
          />
          {!collapsed && <KitIcon name="submenu" />}
        </>
      }
    />
  );
}

function ItemContent({
  icon,
  label,
  text,
  shortLabel,
  badge,
  count,
  countClassName,
  collapsed,
}: {
  icon: ReactNode | undefined;
  label: ReactNode;
  text: string | undefined;
  /** O rótulo curto: no rail, dá a inicial do item sem ícone, como na `BottomNav`. */
  shortLabel?: string;
  badge: number | undefined;
  count: number | undefined;
  /** Classes do total (`count`), da parte `count` do `classNames`. */
  countClassName?: string;
  collapsed: boolean;
}) {
  // Recolhido: só o ícone (ou a inicial), com o selo sobre ele. O nome vem do
  // `aria-label` e a dica traz o rótulo inteiro; só a inicial sai do curto.
  if (collapsed)
    return <NavIconBadge icon={icon} label={shortLabel ?? text} badge={badge} count={count} />;
  return (
    <>
      {icon != null && <IconSlot>{icon}</IconSlot>}
      <NavItemLabel label={label} badge={badge} count={count} className={labelClass} />
      <ItemCount item={{ badge, count }} className={countClassName} />
    </>
  );
}
