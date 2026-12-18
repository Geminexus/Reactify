import {
  Fragment,
  useId,
  useState,
  type ComponentProps,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from "react";

import { textOf } from "../../../lib/item-text";

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import { useAppShellBase, useAppShellToggles } from "../app-shell/app-shell-context";
import {
  disabledReason,
  groupContains,
  isNavAction,
  isNavGroup,
  type NavAction,
  type NavConfig,
  type NavGroup,
  type NavChildItem,
  type NavItem,
  type NavItemPropsFn,
  type NavItemIcons,
  type NavLink,
  navItemIcon,
} from "../nav/nav";
import { resolvePartClass, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { renderNavLink, withItemProps } from "../nav/render-nav-link";
import { NavIconBadge, NavItemLabel } from "../nav/nav-badge";
import {
  ActionButton,
  FlyoutChild,
  ItemTip,
  testId,
  useReasonDescription,
} from "../nav/nav-menu-items";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useNavActive } from "../nav/use-nav-active";
import { cn } from "../../../lib/utils";

/**
 * As partes da BottomNav, para `classNames`: `item` (cada link, ação ou grupo
 * da barra), `more` (o botão Mais) e `submenu` (o menu aberto de um grupo).
 */
export const bottomNavParts = ["item", "more", "submenu"] as const;
export type BottomNavPart = (typeof bottomNavParts)[number];

/** Os atributos `data-*` estáveis da BottomNav (`StateAttribute`), no `item`. */
export const bottomNavStates = [
  {
    part: "item",
    attr: "data-active",
    when: "A página aberta (o link também traz `aria-current`) ou o grupo que a contém.",
  },
  { part: "item", attr: "data-disabled", when: "Item indisponível (`disabled`)." },
] as const satisfies readonly StateAttribute<BottomNavPart>[];

export interface BottomNavProps extends Omit<ComponentProps<"nav">, "children">, KitCommonProps {
  /**
   * A mesma config da Drawer: entram os links com `mobile: true`. Sem ela, a
   * `nav` do `AppShell`; sem nenhuma das duas, a barra não desenha nada (e
   * avisa no console, em desenvolvimento).
   */
  nav?: NavConfig;
  /**
   * Props do elemento interativo de cada item da barra e do menu dos grupos
   * (o link, o botão da ação ou do grupo, o item do menu): pré-carregar a rota
   * no hover, marcar para teste. Sem ele, vale o `navItemProps` do `AppShell`
   * (quando a `nav` vem dele). Ver `NavItemPropsFn`.
   *
   * @example
   * itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })}
   */
  itemProps?: NavItemPropsFn;
  /**
   * `id` do item da página aberta. Sem ele, o do `AppShell` (quando a `nav`
   * vem dele) ou o item cujo `href` casa o `currentPath` do `KitProvider`.
   */
  activeId?: string;
  /** Nome acessível do `<nav>`. Padrão: a mensagem `mainNavigation` do kit. */
  label?: string;
  /** Classes por parte (`bottomNavParts`); somam às do kit. */
  classNames?: ClassNames<BottomNavPart>;
  /**
   * O botão "Mais", que abre a drawer `start` quando sobra item sem `mobile`.
   * Padrão: `true`. Com `false`, a barra mostra só os itens `mobile`, para o
   * app que dá outro caminho aos que sobram (um botão flutuante, uma tela).
   */
  more?: boolean;
  /**
   * Troca o ícone no item ativo: `mobileActiveIcon ?? activeIcon ??
   * mobileIcon ?? icon` (ver `NavItemIcons`). `false` mantém o ícone do
   * inativo (`mobileIcon ?? icon`). Padrão: `true`; sem a prop, vale o da
   * chave `BottomNav` dos padrões.
   *
   * @example
   * <BottomNav nav={nav} activeIcon={false} />
   */
  activeIcon?: boolean;
}

// Colunas iguais: a barra é uma grade com uma coluna `minmax(0,1fr)` por item
// (3 a 5 itens, mais o "Mais"), então "Onde cantar" e "Início" ocupam a mesma
// largura, e o ativo não muda as colunas ao ganhar o negrito. O rótulo fica
// numa linha só e corta com reticências quando não cabe; o rótulo curto
// (`shortLabel`) evita o corte, e o nome acessível segue o texto inteiro. O
// rótulo usa o tamanho do papel `label` (13px, um degrau abaixo do `meta`),
// sem a caixa alta nem o espaçamento dele, e segue a escala do breakpoint, mas
// não cresce com o degrau de tamanho da pessoa (o teto é `--kit-scale-app`, sem
// `--kit-size`: `large` e `x-large` não o aumentam, `small` ainda o reduz). A
// margem, o respiro lateral, o vão e a distância do fim da tela seguem a mesma
// regra (`min` entre o `--spacing` e o valor com só `--kit-scale-app`).
// Respiro vertical: o ícone começa quase no topo da caixa dele, mas a linha do
// rótulo deixa, abaixo da base das letras, a meia entrelinha e o descendente
// (~4px). Com o mesmo `py` em cima e embaixo, o vazio sob o texto parecia maior
// que o vazio sobre o ícone; o `pt` maior que o `pb` compensa essa folga.
const itemClass = cn(
  "flex min-h-11 min-w-0 flex-col items-center justify-start gap-0.5 rounded-full px-[min(var(--spacing),calc(0.25rem*var(--kit-scale-app)))] pt-1 pb-0.5 text-[length:min(var(--text-label),calc(0.8125rem*var(--kit-scale-app)))] leading-[min(var(--text-label--line-height),calc(1.125rem*var(--kit-scale-app)))] text-muted-foreground",
  "transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline-inset",
);

// Desabilitado: sem o realce do hover (fundo e texto).
const disabledClass =
  "cursor-not-allowed opacity-50 hover:bg-transparent hover:text-muted-foreground";

/**
 * Barra de navegação do celular, uma pílula flutuante com os itens
 * `mobile: true` da config: link, ação (botão) e grupo (botão que abre um
 * menu para cima com os filhos). Dentro de um `AppShell` com drawer `start`,
 * e sobrando item sem `mobile` (de qualquer tipo), o último botão "Mais" abre
 * a drawer. Item desabilitado fica focável, com o motivo na dica e na
 * descrição acessível. Fixa no fim da tela, respeitando a área segura. Os
 * itens têm a mesma largura (uma coluna igual por item). O rótulo (o
 * `shortLabel` do item, quando há) fica numa linha e corta com reticências
 * quando não cabe; segue a escala do breakpoint, mas não cresce com o degrau
 * de tamanho da pessoa (`large` e `x-large` não o aumentam; `small` ainda o
 * reduz). O "Mais" soma as pendências (`badge`) dos
 * itens que ficam nele. Com `more={false}`, não há o "Mais". O espaçamento da barra
 * (margem, respiro lateral, vão e distância do fim da tela) segue a mesma
 * regra.
 * `className` e `classNames` aceitam padrão pelo `KitDefaults`
 * (chave `BottomNav`).
 *
 * @example
 * <BottomNav nav={nav} />
 */
export function BottomNav(allProps: BottomNavProps) {
  const {
    nav: ownNav,
    activeId: ownActiveId,
    itemProps: ownItemProps,
    label,
    className,
    classNames,
    more = true,
    activeIcon = true,
    ...rest
  } = useKitDefaults("BottomNav", allProps);
  const { messages } = useKit();
  const shell = useAppShellBase();
  const { nav, activeId, itemProps } = useNavActive(ownNav, ownActiveId, {
    itemProps: ownItemProps,
  });
  if (nav === undefined) {
    warnOnce(
      "BottomNav: sem `nav`. Passe a `nav` na BottomNav ou no AppShell; nada foi desenhado.",
    );
    return null;
  }
  const items = nav.flatMap((section) => section.items);
  // Entra na barra todo item `mobile` (link, ação e grupo); o resto fica na drawer (o "Mais").
  const barItems = items.filter((item) => item.mobile === true);
  const hasLeftover = items.some((item) => item.mobile !== true);
  const showMore = more && shell !== null && shell.hasStart && hasLeftover;
  const entry = { activeId, classNames, itemProps, activeIcon };

  return (
    <nav
      aria-label={label ?? messages.mainNavigation}
      {...rest}
      data-slot="bottom-nav"
      className={cn(
        "fixed left-[max(min(calc(var(--spacing)*2),calc(0.5rem*var(--kit-scale-app))),env(safe-area-inset-left,0px))] right-[max(min(calc(var(--spacing)*2),calc(0.5rem*var(--kit-scale-app))),env(safe-area-inset-right,0px))] bottom-[calc(min(calc(var(--spacing)*2),calc(0.5rem*var(--kit-scale-app)))+env(safe-area-inset-bottom))] z-30 grid auto-cols-[minmax(0,1fr)] grid-flow-col items-stretch gap-[min(calc(var(--spacing)*0.5),calc(0.125rem*var(--kit-scale-app)))]",
        "rounded-full border border-border bg-card p-[min(calc(var(--spacing)*1.5),calc(0.375rem*var(--kit-scale-app)))] text-card-foreground shadow-lg",
        className,
      )}
    >
      {barItems.map((item) => (
        <Fragment key={item.id}>{renderEntry(item, entry)}</Fragment>
      ))}
      {showMore && (
        <MoreButton
          badge={pendingOf(items.filter((item) => item.mobile !== true))}
          className={cn(itemClass, classNames?.more)}
        />
      )}
    </nav>
  );
}

// As pendências que ficam dentro do "Mais". O `badge` do grupo já resume os filhos dele.
function pendingOf(items: ReadonlyArray<NavItem | NavChildItem>): number {
  return items.reduce(
    (total, item) => total + (item.badge ?? ("children" in item ? pendingOf(item.children) : 0)),
    0,
  );
}

// O "Mais" abre a drawer `start` do shell. É uma peça própria: só ela lê o
// estado que abre e fecha, e abrir a drawer não renderiza de novo a barra.
function MoreButton({ badge, className }: { badge: number; className: string }) {
  const { messages, icons } = useKit();
  const toggles = useAppShellToggles();
  return (
    <button
      type="button"
      aria-haspopup="dialog"
      aria-expanded={toggles?.open ?? false}
      onClick={() => toggles?.setOpen(true)}
      className={className}
    >
      {/* A mesma casa de ícone dos links (20px): com a casa do `KitIcon`, o
          ícone saía no tamanho da biblioteca e o rótulo descia ~2px. */}
      <NavIconBadge icon={icons.menu} label={messages.navMore} badge={badge} />
      <BottomNavLabel label={messages.navMore} text={messages.navMore} badge={badge} />
    </button>
  );
}

interface EntryProps {
  activeId: string | undefined;
  classNames: BottomNavProps["classNames"];
  itemProps: NavItemPropsFn | undefined;
  activeIcon: boolean;
}

function renderEntry(item: NavItem, entry: EntryProps): ReactElement {
  if (isNavAction(item)) return <ActionEntry action={item} {...entry} />;
  if (isNavGroup(item)) return <GroupEntry group={item} {...entry} />;
  return <LinkEntry link={item} {...entry} />;
}

// O ícone com o selo e o rótulo: o `shortLabel`, quando há; senão, o `label`
// (com o `textValue` como texto, quando o rótulo é um nó). O ícone sai do
// `navItemIcon` com `mobile`: o `mobileIcon` e o `mobileActiveIcon` entram.
function ItemBody({
  item,
  active,
  activeIcon,
}: {
  item: NavItemIcons & {
    label: ReactNode;
    textValue?: string;
    shortLabel?: string;
    badge?: number;
    count?: number;
  };
  active: boolean;
  activeIcon: boolean;
}) {
  const icon = navItemIcon(item, { active, mobile: true, activeIcon });
  const label = item.shortLabel ?? item.label;
  const text = item.shortLabel ?? textOf(item.label, item.textValue, "BottomNav");
  return (
    <>
      <NavIconBadge icon={icon} label={text} badge={item.badge} count={item.count} />
      <BottomNavLabel label={label} text={text} badge={item.badge} count={item.count} />
    </>
  );
}

// As classes e marcas de estado do botão da barra, iguais nos três tipos de item.
function barItemProps(
  { active, disabled }: { active: boolean; disabled: boolean },
  extra: string | undefined,
) {
  return {
    className: cn(
      itemClass,
      active && "bg-accent font-semibold text-foreground",
      disabled && disabledClass,
      extra,
    ),
    ...(active ? { "data-active": "" } : {}),
    ...(disabled ? { "data-disabled": "" } : {}),
  };
}

function LinkEntry({
  link,
  activeId,
  classNames,
  itemProps,
  activeIcon,
}: EntryProps & { link: NavLink }) {
  const { linkRenderer: renderLink } = useKit();
  const disabled = Boolean(link.disabled);
  const active = link.id === activeId && !disabled;
  const state = { active, disabled };
  const element = renderNavLink(
    renderLink,
    link,
    <ItemBody item={link} active={active} activeIcon={activeIcon} />,
    // O `withItemProps` leva o `onSelect` do link ao clique.
    withItemProps(
      {
        ...barItemProps(state, resolvePartClass(classNames?.item, state)),
        ...(active ? { "aria-current": "page" as const } : {}),
        ...testId(link),
      },
      itemProps,
      link,
      { ...state, level: 1 },
    ),
  );
  return (
    <ItemTip reason={disabledReason(link.disabled)} side="top">
      {element}
    </ItemTip>
  );
}

// A ação é um `button`. Desabilitada, segue focável (a dica abre no foco),
// descrita pelo motivo, e não chama o `onSelect`.
function ActionEntry({
  action,
  classNames,
  itemProps,
  activeIcon,
}: EntryProps & { action: NavAction }) {
  const disabled = Boolean(action.disabled);
  const reason = disabledReason(action.disabled);
  const state = { active: false, disabled };
  const props = withItemProps(
    {
      ...barItemProps(state, resolvePartClass(classNames?.item, state)),
      ...testId(action),
    },
    itemProps,
    action,
    { ...state, level: 1 },
  );
  return (
    <ItemTip reason={reason} side="top">
      <ActionButton
        {...props}
        action={action}
        reason={reason}
        body={<ItemBody item={action} active={false} activeIcon={activeIcon} />}
      />
    </ItemTip>
  );
}

// O grupo é um botão que abre um menu para cima com os filhos (links, ações e
// o terceiro nível como submenu). Desabilitado, não abre e segue focável,
// descrito pelo motivo. O `aria-haspopup` e o `aria-expanded` vêm do Base UI.
function GroupEntry({
  group,
  activeId,
  classNames,
  itemProps,
  activeIcon,
}: EntryProps & { group: NavGroup }) {
  const [open, setOpen] = useState(false);
  const disabled = Boolean(group.disabled);
  const reason = disabledReason(group.disabled);
  const description = useReasonDescription(reason);
  const active = !disabled && groupContains(group, activeId);
  const state = { active, disabled };
  const props = withItemProps(
    {
      ...barItemProps(
        state,
        cn("data-popup-open:bg-accent", resolvePartClass(classNames?.item, state)),
      ),
      ...(disabled ? { "aria-disabled": "true" as const } : {}),
      ...(disabled && description.describedBy
        ? { "aria-describedby": description.describedBy }
        : {}),
      ...testId(group),
    },
    itemProps,
    group,
    { ...state, level: 1 },
  );
  return (
    <DropdownMenu open={open && !disabled} onOpenChange={(next) => setOpen(next && !disabled)}>
      <ItemTip reason={reason} side="top">
        <DropdownMenuTrigger {...props}>
          <ItemBody item={group} active={active} activeIcon={activeIcon} />
          {disabled && description.text}
        </DropdownMenuTrigger>
      </ItemTip>
      <DropdownMenuContent
        side="top"
        align="center"
        className={cn("w-auto max-w-80 min-w-48", resolvePartClass(classNames?.submenu, state))}
      >
        {group.children.map((child) => (
          <FlyoutChild
            key={child.id}
            child={child}
            level={2}
            activeId={activeId}
            // O `item` da barra não vale para o menu; só o `submenu` desce.
            classNames={{ submenu: classNames?.submenu }}
            itemProps={itemProps}
            where="BottomNav"
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * O rótulo do item, numa linha só: o que não cabe na coluna corta com
 * reticências (`truncate`, que vale no WebKit também, para texto e para nó).
 * O `data-label` traz o texto do rótulo, para teste e estilo.
 */
function BottomNavLabel({
  label,
  text,
  badge,
  count,
}: {
  label: ReactNode;
  text: string | undefined;
  badge: number | undefined;
  count?: number;
}) {
  return (
    <span data-label={text} className="block w-full min-w-0">
      <NavItemLabel
        label={label}
        badge={badge}
        count={count}
        className="block min-w-0 truncate text-center"
      />
    </span>
  );
}
