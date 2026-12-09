import {
  Fragment,
  useId,
  useState,
  type ComponentProps,
  type ComponentPropsWithRef,
  type ReactElement,
  type ReactNode,
} from "react";

// Primeiro: o `kit-defaults` carrega o `Button` antes do `button-parts`, que fecha um ciclo de módulos.
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { textOf } from "../../../lib/item-text";

import { ReasonTooltip } from "../../actions/button/button-parts";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuTrigger,
} from "../../../primitives/dropdown-menu";
import { useAppShell } from "../app-shell/app-shell-context";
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
  type NavLink,
} from "../nav/nav";
import { resolvePartClass, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { renderNavLink, withItemProps } from "../nav/render-nav-link";
import { NavIconBadge, NavItemLabel } from "../nav/nav-badge";
import { FlyoutChild, testId } from "../nav/nav-menu-items";
import { warnOnce } from "../../../lib/dev-warning";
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
const disabledClass = "cursor-not-allowed opacity-50 hover:bg-transparent";

const itemClass = cn(
  "flex min-h-11 min-w-11 flex-auto flex-col items-center justify-start gap-0.5 rounded-full px-[min(var(--spacing),calc(0.25rem*var(--kit-scale-app)))] py-1 text-[length:min(var(--text-meta),calc(0.875rem*var(--kit-scale-app)))] leading-[min(var(--text-meta--line-height),calc(1.25rem*var(--kit-scale-app)))] text-muted-foreground",
  "transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline-inset",
);

/**
 * Barra de navegação do celular, uma pílula flutuante com os itens
 * `mobile: true` da config: link, ação (botão) e grupo (botão que abre um
 * menu para cima com os filhos). Dentro de um `AppShell` com drawer `start`,
 * e sobrando item sem `mobile` (de qualquer tipo), o último botão "Mais" abre
 * a drawer. Item desabilitado fica focável, com o motivo na dica e na
 * descrição acessível. Fixa no fim da tela, respeitando a área segura. O
 * rótulo segue a escala do breakpoint, mas não cresce com o degrau de tamanho
 * da pessoa (`large` e `x-large` não o aumentam; `small` ainda o reduz), e
 * quebra em até duas linhas. O espaçamento da barra (margem, respiro lateral,
 * vão e distância do fim da tela) segue a mesma regra.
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
    ...rest
  } = useKitDefaults("BottomNav", allProps);
  const { messages, icons } = useKit();
  const shell = useAppShell();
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
  const showMore = shell !== null && shell.hasStart && hasLeftover;
  const entry = { activeId, classNames, itemProps };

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
      {barItems.map((item) => (
        <Fragment key={item.id}>{renderEntry(item, entry)}</Fragment>
      ))}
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

interface EntryProps {
  activeId: string | undefined;
  classNames: BottomNavProps["classNames"];
  itemProps: NavItemPropsFn | undefined;
}

function renderEntry(item: NavItem, entry: EntryProps): ReactElement {
  if (isNavAction(item)) return <ActionEntry action={item} {...entry} />;
  if (isNavGroup(item)) return <GroupEntry group={item} {...entry} />;
  return <LinkEntry link={item} {...entry} />;
}

// O texto do rótulo (`textValue` quando o rótulo é um nó) e o ícone com o selo.
function ItemBody({
  item,
}: {
  item: { label: ReactNode; textValue?: string; icon?: ReactNode; badge?: number };
}) {
  const text = textOf(item.label, item.textValue, "BottomNav");
  return (
    <>
      <NavIconBadge icon={item.icon} label={text} badge={item.badge} />
      <BottomNavLabel label={item.label} text={text} badge={item.badge} />
    </>
  );
}

// Com motivo (desabilitado), a dica abre no mouse, no foco e no toque.
function Reason({ reason, children }: { reason: string | undefined; children: ReactElement }) {
  if (reason === undefined) return children;
  return (
    <ReasonTooltip reason={reason}>
      {children as ReactElement<ComponentProps<"button">>}
    </ReasonTooltip>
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

function LinkEntry({ link, activeId, classNames, itemProps }: EntryProps & { link: NavLink }) {
  const { linkRenderer: renderLink } = useKit();
  const disabled = Boolean(link.disabled);
  const active = link.id === activeId && !disabled;
  const state = { active, disabled };
  const element = renderNavLink(
    renderLink,
    link,
    <ItemBody item={link} />,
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
  return <Reason reason={disabledReason(link.disabled)}>{element}</Reason>;
}

// A ação é um `button`. Desabilitada, segue focável (a dica abre no foco),
// descrita pelo motivo, e não chama o `onSelect`.
function ActionEntry({ action, classNames, itemProps }: EntryProps & { action: NavAction }) {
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
    <Reason reason={reason}>
      <ActionButton {...props} action={action} reason={reason} />
    </Reason>
  );
}

// Componente (e não elemento solto) para ter o `useId` do motivo e receber do
// Tooltip a ref e os ouvintes. O kit chama o `onSelect` primeiro; o `onClick`
// do `itemProps` vem depois.
function ActionButton({
  action,
  reason,
  onClick,
  ...rest
}: ComponentPropsWithRef<"button"> & { action: NavAction; reason: string | undefined }) {
  const reasonId = useId();
  const disabled = Boolean(action.disabled);
  return (
    <button
      type="button"
      {...rest}
      aria-disabled={disabled || undefined}
      aria-describedby={disabled && reason ? reasonId : undefined}
      onClick={(event) => {
        if (!disabled) action.onSelect();
        onClick?.(event);
      }}
    >
      <ItemBody item={action} />
      {disabled && reason && (
        <span id={reasonId} hidden>
          {reason}
        </span>
      )}
    </button>
  );
}

// O grupo é um botão que abre um menu para cima com os filhos (links, ações e
// o terceiro nível como submenu). Desabilitado, não abre e segue focável,
// descrito pelo motivo. O `aria-haspopup` e o `aria-expanded` vêm do Base UI.
function GroupEntry({ group, activeId, classNames, itemProps }: EntryProps & { group: NavGroup }) {
  const [open, setOpen] = useState(false);
  const reasonId = useId();
  const disabled = Boolean(group.disabled);
  const reason = disabledReason(group.disabled);
  const active = !disabled && groupContains(group, activeId);
  const state = { active, disabled };
  const props = withItemProps(
    {
      ...barItemProps(
        state,
        cn("data-popup-open:bg-accent", resolvePartClass(classNames?.item, state)),
      ),
      ...(disabled ? { "aria-disabled": "true" as const } : {}),
      ...(disabled && reason ? { "aria-describedby": reasonId } : {}),
      ...testId(group),
    },
    itemProps,
    group,
    { ...state, level: 1 },
  );
  return (
    <DropdownMenu open={open && !disabled} onOpenChange={(next) => setOpen(next && !disabled)}>
      <Reason reason={reason}>
        <DropdownMenuTrigger {...props}>
          <ItemBody item={group} />
          {disabled && reason && (
            <span id={reasonId} hidden>
              {reason}
            </span>
          )}
        </DropdownMenuTrigger>
      </Reason>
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
          />
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

/**
 * O rótulo do item com a largura do negrito reservada: o `::after` repete o
 * texto (`data-label`) em negrito, invisível e empilhado na mesma célula da
 * grade, e dá a largura; o item ativo não cresce ao ganhar o negrito. O texto
 * fica uma vez só no DOM, e o conteúdo gerado oculto não entra no nome.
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
    <span
      data-label={text}
      className="grid max-w-full min-w-0 after:invisible after:col-start-1 after:row-start-1 after:h-0 after:overflow-hidden after:font-semibold after:whitespace-nowrap after:content-[attr(data-label)]"
    >
      <NavItemLabel
        label={label}
        text={text}
        badge={badge}
        className="col-start-1 row-start-1 line-clamp-2 min-w-0 text-center wrap-anywhere"
      />
    </span>
  );
}
