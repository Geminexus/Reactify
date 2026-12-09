import {
  useEffect,
  useId,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type ReactNode,
} from "react";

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
  DropdownMenuLabel,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import { resolvePartClass, type ClassNames, type StateAttribute } from "../../../lib/customization";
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
} from "./nav";
import {
  ChildContent,
  Count,
  FlyoutChild,
  itemText,
  labelClass,
  stateMarks,
  type MenuItemProps,
} from "./nav-menu-items";
import { renderNavLink, withItemProps } from "./render-nav-link";
import { useNavActive } from "./use-nav-active";

/**
 * As partes da lista, para `classNames`: `nav` (o `<nav>`), `sectionLabel`
 * (o título de cada seção), `item` (cada link, o botão de cada grupo e os
 * links dentro dos grupos) e `submenu` (o flyout aberto ou o painel do
 * acordeão).
 */
export const navListParts = ["nav", "sectionLabel", "item", "submenu"] as const;
export type NavListPart = (typeof navListParts)[number];

/**
 * O estado que a função de cada parte em `classNames` recebe, com os mesmos
 * nomes dos `data-*` do item (`navListStates`). No `item`, o do próprio item
 * (o grupo é `active` quando contém a página aberta); no `submenu`, o do grupo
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
   * dica no hover e no foco), com a contagem do `badge` quando passa de zero
   * (`navItemWithCount`), e o grupo abre sempre como flyout, com o rótulo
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
}

// Altura mínima, não fixa: o rótulo longo quebra em linhas (nunca corta em
// silêncio), e a linha única segue com 44px no celular e 36px na tela larga.
const itemClass = cn(
  "flex min-h-11 w-full items-center gap-3 rounded-sm px-3 py-2 text-left text-ui text-muted-foreground md:min-h-9",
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
    ...rest
  } = useKitDefaults("NavList", allProps);
  const { messages } = useKit();
  // Sem `activeId`, vale o item cujo `href` casa o `currentPath` do provider.
  const { activeId } = useNavActive(nav, ownActiveId, { useShellNav: false });
  return (
    <nav
      data-slot="nav-list"
      aria-label={label ?? messages.mainNavigation}
      {...rest}
      className={cn("flex flex-col", resolvePartClass(classNames?.nav, idle), className)}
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
                "px-3 pb-1 text-caption uppercase text-muted-foreground",
                resolvePartClass(classNames?.sectionLabel, idle),
              )}
            >
              {section.label}
            </p>
          )}
          <ul className="flex flex-col gap-0.5">
            {section.items.map((item) => {
              const shared = { activeId, collapsed, classNames, itemProps };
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
}

function NavLinkEntry({
  item,
  activeId,
  collapsed,
  classNames,
  itemProps,
}: EntryProps & { item: NavLink }) {
  const { linkRenderer: renderLink, messages } = useKit();
  // Desabilitado nunca é a página aberta, nem com o `activeId` apontando para ele.
  const active = item.id === activeId && !item.disabled;
  const state = { active, disabled: Boolean(item.disabled) };
  const reason = disabledReason(item.disabled);
  const text = itemText(item);
  const link = renderNavLink(
    renderLink,
    item,
    <ItemContent
      icon={item.icon}
      label={item.label}
      text={text}
      badge={item.badge}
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
          ? { "aria-label": navItemName(text, item.badge, messages) }
          : {}),
        ...(item["data-testid"] ? { "data-testid": item["data-testid"] } : {}),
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
    <Tooltip
      content={collapsed ? <TipWithReason label={text} reason={reason} /> : reason}
      side="right"
      disabled={!collapsed && reason === undefined}
    >
      {link}
    </Tooltip>
  );
}

// A dica do rail: o texto do rótulo e, num item desabilitado, o motivo embaixo.
function TipWithReason({
  label,
  reason,
}: {
  label: string | undefined;
  reason: string | undefined;
}) {
  if (reason === undefined) return label;
  return (
    <span className="flex flex-col">
      <span>{label}</span>
      <span>{reason}</span>
    </span>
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
  const text = itemText(item);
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
      ...(rail && text !== undefined
        ? { "aria-label": navItemName(text, item.badge, messages) }
        : {}),
      ...(item["data-testid"] ? { "data-testid": item["data-testid"] } : {}),
    },
    itemProps,
    item,
    { ...state, level },
  );
  return (
    <Tooltip
      content={rail ? <TipWithReason label={text} reason={reason} /> : reason}
      side="right"
      disabled={!rail && reason === undefined}
    >
      <ActionButton
        {...props}
        action={item}
        reason={reason}
        body={
          level === 1 ? (
            <ItemContent
              icon={item.icon}
              label={item.label}
              text={text}
              badge={item.badge}
              collapsed={rail}
            />
          ) : (
            <ChildContent child={item} />
          )
        }
      />
    </Tooltip>
  );
}

// Componente (e não elemento solto) para ter o `useId` do motivo e receber do
// Tooltip a ref e os ouvintes. O kit chama o `onSelect` primeiro; o `onClick`
// do `itemProps` vem depois.
function ActionButton({
  action,
  reason,
  body,
  onClick,
  ...rest
}: ComponentPropsWithRef<"button"> & {
  action: NavAction;
  reason: string | undefined;
  body: ReactNode;
}) {
  const reasonId = useId();
  const disabled = Boolean(action.disabled);
  return (
    <button
      type="button"
      {...rest}
      data-slot="nav-list-action"
      aria-disabled={disabled || undefined}
      aria-describedby={disabled && reason ? reasonId : undefined}
      onClick={(event) => {
        if (!disabled) action.onSelect();
        onClick?.(event);
      }}
    >
      {body}
      {disabled && reason && (
        <span id={reasonId} hidden>
          {reason}
        </span>
      )}
    </button>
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
}: Omit<EntryProps, "collapsed"> & { group: NavGroup | NavChildGroup; level: 1 | 2 }) {
  const nested = level === 2;
  const active = groupContains(group, activeId);
  const disabled = Boolean(group.disabled);
  const reason = disabledReason(group.disabled);
  const reasonId = useId();
  const state = { active, disabled };
  const [open, setOpen] = useState(active);
  // O ativo passou a ser filho deste grupo (navegação por fora da lista): abre,
  // sem impedir que a pessoa o feche depois (ajuste de estado no render).
  const [wasActive, setWasActive] = useState(active);
  if (wasActive !== active) {
    setWasActive(active);
    if (active) setOpen(true);
  }
  const text = itemText(group);
  const props = withItemProps(
    {
      "data-nav-id": group.id,
      ...stateMarks(state),
      "data-testid": group["data-testid"],
      ...(disabled ? { "aria-disabled": "true" as const } : {}),
      ...(disabled && reason ? { "aria-describedby": reasonId } : {}),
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
    <Collapsible open={open && !disabled} onOpenChange={(next) => !disabled && setOpen(next)}>
      <Tooltip content={reason} side="right" disabled={reason === undefined}>
        <CollapsibleTrigger {...props}>
          <ItemContent
            icon={"icon" in group ? group.icon : undefined}
            label={group.label}
            text={text}
            badge={group.badge}
            collapsed={false}
          />
          <KitIcon
            name="expand"
            className="transition-transform duration-(--duration-fast) group-data-panel-open/nav-group:rotate-180 motion-reduce:transition-none"
          />
          {disabled && reason && (
            <span id={reasonId} hidden>
              {reason}
            </span>
          )}
        </CollapsibleTrigger>
      </Tooltip>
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
    <ChildContent child={child} />,
    withItemProps(
      {
        className: cn(
          itemClass,
          active && activeLinkClass,
          resolvePartClass(classNames?.item, state),
        ),
        ...stateMarks(state),
        ...(active ? { "aria-current": "page" as const } : {}),
        ...(child["data-testid"] ? { "data-testid": child["data-testid"] } : {}),
      },
      itemProps,
      child,
      { ...state, level },
    ),
  );
  return (
    <Tooltip content={reason} side="right" disabled={reason === undefined}>
      {link}
    </Tooltip>
  );
}

function FlyoutGroup({
  group,
  activeId,
  collapsed,
  classNames,
  itemProps,
}: EntryProps & { group: NavGroup }) {
  const { messages } = useKit();
  const active = groupContains(group, activeId);
  const disabled = Boolean(group.disabled);
  const reason = disabledReason(group.disabled);
  const reasonId = useId();
  const state = { active, disabled };
  const text = itemText(group);
  const items = group.children.map((child) => (
    <FlyoutChild
      key={child.id}
      child={child}
      level={2}
      activeId={activeId}
      classNames={classNames}
      itemProps={itemProps}
    />
  ));
  const hover = useHoverClose();
  const props = withItemProps(
    {
      "data-nav-id": group.id,
      ...stateMarks(state),
      "data-testid": group["data-testid"],
      ...(disabled ? { "aria-disabled": "true" as const } : {}),
      ...(disabled && reason ? { "aria-describedby": reasonId } : {}),
      ...(collapsed && text !== undefined
        ? { "aria-label": navItemName(text, group.badge, messages) }
        : {}),
      className: cn(
        itemClass,
        "data-popup-open:bg-sidebar-accent data-popup-open:text-foreground",
        // Os filhos ficam no flyout, fora da vista: o grupo do caminho
        // ganha o fundo do item ativo (recolhido, sem rótulo, o peso
        // sozinho não aparece).
        active && activeLinkClass,
        collapsed && collapsedClass,
        disabled && disabledClass,
        resolvePartClass(classNames?.item, state),
      ),
    },
    itemProps,
    group,
    { ...state, level: 1 },
  );
  return (
    // Desabilitado, o menu não abre (nem no hover, no clique ou no Enter).
    <DropdownMenu
      open={!disabled && hover.open}
      onOpenChange={(next, details) => !disabled && hover.onOpenChange(next, details)}
    >
      {/* Recolhido, o grupo ganha a dica com o rótulo, como os links; ela
          fica sempre na árvore para o botão (e o foco) não ser recriado. */}
      <Tooltip
        content={collapsed ? <TipWithReason label={text} reason={reason} /> : reason}
        side="right"
        disabled={!collapsed && reason === undefined}
      >
        <DropdownMenuTrigger
          // Hover abre como o clique e o Enter: nunca o único caminho.
          openOnHover
          onPointerEnter={hover.cancel}
          {...props}
        >
          <ItemContent
            icon={group.icon}
            label={group.label}
            text={text}
            badge={group.badge}
            collapsed={collapsed}
          />
          {!collapsed && <KitIcon name="submenu" />}
          {disabled && reason && (
            <span id={reasonId} hidden>
              {reason}
            </span>
          )}
        </DropdownMenuTrigger>
      </Tooltip>
      <DropdownMenuContent
        side="right"
        align="start"
        onPointerEnter={hover.cancel}
        onPointerLeave={hover.leave}
        finalFocus={hover.finalFocus}
        className={cn("w-auto max-w-80 min-w-48", resolvePartClass(classNames?.submenu, state))}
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

// Tempo para o ponteiro atravessar o vão entre o botão e o menu.
const hoverCloseDelay = 150;

/**
 * O flyout aberto pelo hover fecha quando o ponteiro sai do botão e de todos
 * os menus dele. Com um submenu do terceiro nível aberto, o Base UI segura o
 * menu de cima aberto, e ele ficaria na tela sem ninguém em cima. A saída
 * vale para a árvore inteira: o React leva o `pointerleave` do submenu (em
 * portal) ao menu de cima só quando o ponteiro sai dos dois. Aberto pelo
 * clique ou pelo teclado, o menu segue aberto até Esc ou clique fora.
 */
function useHoverClose() {
  const [open, setOpen] = useState(false);
  const byHover = useRef(false);
  // Fechado pela saída do ponteiro, o foco não volta ao botão: voltaria a
  // segurar aberto o rail da Drawer, que se abre com o foco dentro.
  const closedByLeave = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  const cancel = () => clearTimeout(timer.current);
  useEffect(() => cancel, []);
  return {
    open,
    cancel,
    onOpenChange: (next: boolean, details: { reason: string }) => {
      cancel();
      if (next) {
        byHover.current = details.reason === "trigger-hover";
        closedByLeave.current = false;
      }
      setOpen(next);
    },
    leave: () => {
      if (!byHover.current) return;
      cancel();
      timer.current = setTimeout(() => {
        closedByLeave.current = true;
        setOpen(false);
      }, hoverCloseDelay);
    },
    finalFocus: () => !closedByLeave.current,
  };
}

function ItemContent({
  icon,
  label,
  text,
  badge,
  collapsed,
}: {
  icon: ReactNode | undefined;
  label: ReactNode;
  text: string | undefined;
  badge: number | undefined;
  collapsed: boolean;
}) {
  // Recolhido: só o ícone (ou a inicial), com o selo sobre ele (o nome vem do `aria-label`).
  if (collapsed) return <NavIconBadge icon={icon} label={text} badge={badge} />;
  const count = visibleCount(badge);
  return (
    <>
      {icon != null && <IconSlot>{icon}</IconSlot>}
      <NavItemLabel label={label} text={text} badge={badge} className={labelClass} />
      {count !== undefined && <Count value={count} hidden />}
    </>
  );
}
