import { useEffect, useId, useRef, useState, type ReactNode } from "react";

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
  DropdownMenuSub,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import { resolvePartClass, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { IconSlot } from "../../../lib/icon-slot";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { NavIconBadge, NavItemLabel, navItemName, visibleCount } from "./nav-badge";
import { badgeText } from "./nav-count";
import {
  disabledReason,
  groupContains,
  isNavAction,
  isNavChildGroup,
  isNavGroup,
  type NavAction,
  type NavChildGroup,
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
  /**
   * Classes por parte (`navListParts`); somam às do kit. Cada parte aceita
   * texto ou função do estado (`NavListClassState`):
   * `{ item: ({ active }) => (active ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<NavListPart, NavListClassState>;
}

// O rótulo quebra em linhas (`whitespace-normal`: o painel do rail herda
// `nowrap`). No rail, que anima a largura, a quebra faria a lista pular durante
// a animação: ali o rótulo fica numa linha, com reticência, e o nome inteiro
// segue no nome acessível do item.
const labelClass =
  "min-w-0 flex-1 whitespace-normal break-words group-data-[mode=rail]/drawer:truncate";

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
// O item ativo dentro do flyout (link ou subgrupo do caminho): peso e um
// fundo de destaque mais leve que o do foco do menu (`bg-accent`), para o
// item focado seguir distinto do atual.
const activeFlyoutClass = "bg-accent/60 font-semibold text-accent-foreground";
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
  classNames: NavListProps["classNames"];
}

// As marcas de estado do item (`navListStates`), presentes só quando verdadeiras.
function stateMarks({ active, disabled }: NavListClassState) {
  return {
    ...(active ? { "data-active": "" } : {}),
    ...(disabled ? { "data-disabled": "" } : {}),
  };
}

function NavLinkEntry({ item, activeId, collapsed, classNames }: EntryProps & { item: NavLink }) {
  const { linkRenderer: renderLink, messages } = useKit();
  // Desabilitado nunca é a página aberta, nem com o `activeId` apontando para ele.
  const active = item.id === activeId && !item.disabled;
  const state = { active, disabled: Boolean(item.disabled) };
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
        resolvePartClass(classNames?.item, state),
      ),
      ...stateMarks(state),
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
        className={cn(
          itemClass,
          collapsed && collapsedClass,
          resolvePartClass(classNames?.item, idle),
        )}
      >
        <ItemContent icon={item.icon} label={item.label} badge={undefined} collapsed={collapsed} />
      </button>
    </Tooltip>
  );
}

// O botão do grupo leva `data-nav-id`: recolhido o grupo é flyout e aberto é
// acordeão, então o botão é recriado na troca; a Drawer rail acha o novo por
// essa chave para devolver o foco. O grupo de dentro (`NavChildGroup`, o
// terceiro nível) usa o mesmo acordeão, sem ícone e com o recuo do filho.
function AccordionGroup({
  group,
  nested = false,
  activeId,
  classNames,
}: Omit<EntryProps, "collapsed"> & { group: NavGroup | NavChildGroup; nested?: boolean }) {
  const active = groupContains(group, activeId);
  const state = { active, disabled: false };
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
        className={cn(
          "group/nav-group",
          itemClass,
          active && activeGroupClass,
          resolvePartClass(classNames?.item, state),
        )}
      >
        <ItemContent
          icon={"icon" in group ? group.icon : undefined}
          label={group.label}
          badge={group.badge}
          collapsed={false}
        />
        <KitIcon
          name="expand"
          className="transition-transform duration-(--duration-fast) group-data-panel-open/nav-group:rotate-180 motion-reduce:transition-none"
        />
      </CollapsibleTrigger>
      <CollapsibleContent className={resolvePartClass(classNames?.submenu, state)}>
        {/* O primeiro nível recua até o rótulo do grupo (depois do ícone); o
            terceiro, um passo a mais, com um fio que liga os netos ao grupo. */}
        <ul
          className={cn(
            "flex flex-col gap-0.5 pt-0.5",
            nested ? "ms-3 border-s border-sidebar-border ps-2" : "ps-7",
          )}
        >
          {group.children.map((child) => (
            <li key={child.id}>
              {isNavChildGroup(child) ? (
                <AccordionGroup group={child} nested activeId={activeId} classNames={classNames} />
              ) : (
                <ChildLink child={child} activeId={activeId} classNames={classNames} />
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
  activeId,
  classNames,
}: Omit<EntryProps, "collapsed"> & { child: NavChildLink }) {
  const { linkRenderer: renderLink } = useKit();
  const active = child.id === activeId && !child.disabled;
  const state = { active, disabled: Boolean(child.disabled) };
  const reason = disabledReason(child.disabled);
  const link = renderNavLink(renderLink, child, <ChildContent child={child} />, {
    className: cn(itemClass, active && activeLinkClass, resolvePartClass(classNames?.item, state)),
    ...stateMarks(state),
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
  const { messages } = useKit();
  const active = groupContains(group, activeId);
  const state = { active, disabled: false };
  const items = group.children.map((child) =>
    isNavChildGroup(child) ? (
      <FlyoutSubgroup key={child.id} group={child} activeId={activeId} classNames={classNames} />
    ) : (
      <FlyoutLink key={child.id} child={child} activeId={activeId} classNames={classNames} />
    ),
  );
  const hover = useHoverClose();
  return (
    <DropdownMenu open={hover.open} onOpenChange={hover.onOpenChange}>
      {/* Recolhido, o grupo ganha a dica com o rótulo, como os links; ela
          fica sempre na árvore para o botão (e o foco) não ser recriado. */}
      <Tooltip content={group.label} side="right" disabled={!collapsed}>
        <DropdownMenuTrigger
          // Hover abre como o clique e o Enter: nunca o único caminho.
          openOnHover
          onPointerEnter={hover.cancel}
          data-nav-id={group.id}
          data-active={active || undefined}
          data-testid={group["data-testid"]}
          aria-label={collapsed ? navItemName(group.label, group.badge, messages) : undefined}
          className={cn(
            itemClass,
            "data-popup-open:bg-sidebar-accent data-popup-open:text-foreground",
            // Os filhos ficam no flyout, fora da vista: o grupo do caminho
            // ganha o fundo do item ativo (recolhido, sem rótulo, o peso
            // sozinho não aparece).
            active && activeLinkClass,
            collapsed && collapsedClass,
            resolvePartClass(classNames?.item, state),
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

const flyoutItemClass = "min-h-11 text-ui md:min-h-9";

// Um link do flyout: item de menu que navega, ou o desabilitado com o motivo.
function FlyoutLink({
  child,
  activeId,
  classNames,
}: Omit<EntryProps, "collapsed"> & { child: NavChildLink }) {
  const { linkRenderer: renderLink } = useKit();
  const content = <ChildContent child={child} />;
  if (child.disabled) {
    // Sem `href`: o item do menu segue focável e descrito pelo motivo, mas
    // não navega nem é ativo. O `data-disabled` vem do Base UI.
    return (
      <DisabledFlyoutItem
        child={child}
        content={content}
        className={cn(
          flyoutItemClass,
          resolvePartClass(classNames?.item, { active: false, disabled: true }),
        )}
      />
    );
  }
  const current = child.id === activeId;
  return (
    <DropdownMenuLinkItem
      // O mesmo conteúdo vai ao renderer e como filho: no `render`, as props
      // do elemento devolvido vencem as do item.
      render={renderNavLink(
        renderLink,
        child,
        content,
        current ? { "aria-current": "page", "data-active": "" } : {},
      )}
      closeOnClick
      data-testid={child["data-testid"]}
      className={cn(
        flyoutItemClass,
        current && activeFlyoutClass,
        resolvePartClass(classNames?.item, { active: current, disabled: false }),
      )}
    >
      {content}
    </DropdownMenuLinkItem>
  );
}

// O terceiro nível no flyout: um submenu ao lado. Abre no hover, no clique,
// no Enter e na seta para a direita; a seta para a esquerda e o Esc voltam um
// nível só (`closeParentOnEsc`), com o foco no item do grupo.
function FlyoutSubgroup({
  group,
  activeId,
  classNames,
}: Omit<EntryProps, "collapsed"> & { group: NavChildGroup }) {
  const active = groupContains(group, activeId);
  const state = { active, disabled: false };
  const count = visibleCount(group.badge);
  return (
    <DropdownMenuSub closeParentOnEsc={false}>
      <DropdownMenuSubTrigger
        data-nav-id={group.id}
        data-active={active || undefined}
        data-testid={group["data-testid"]}
        className={cn(
          flyoutItemClass,
          active && activeFlyoutClass,
          resolvePartClass(classNames?.item, state),
        )}
      >
        <NavItemLabel label={group.label} badge={group.badge} className={labelClass} />
        {count !== undefined && <Count value={count} hidden />}
      </DropdownMenuSubTrigger>
      <DropdownMenuSubContent
        className={cn("w-auto max-w-80 min-w-48", resolvePartClass(classNames?.submenu, state))}
      >
        {group.children.map((child) => (
          <FlyoutLink key={child.id} child={child} activeId={activeId} classNames={classNames} />
        ))}
      </DropdownMenuSubContent>
    </DropdownMenuSub>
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
      <NavItemLabel label={label} badge={badge} className={labelClass} />
      {count !== undefined && <Count value={count} hidden />}
    </>
  );
}

function ChildContent({ child }: { child: NavChildLink }) {
  return (
    <>
      <span className={labelClass}>{child.label}</span>
      {child.badge !== undefined && child.badge > 0 && <Count value={child.badge} />}
    </>
  );
}

// `hidden`: a contagem já está no nome acessível do item (`NavItemLabel`).
function Count({ value, hidden = false }: { value: number; hidden?: boolean }) {
  const { formatCount } = useFormat();
  return (
    <span
      aria-hidden={hidden || undefined}
      className="rounded-full bg-muted px-1.5 text-meta tabular-nums text-foreground"
    >
      {badgeText(value, formatCount)}
    </span>
  );
}
