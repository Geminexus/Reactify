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
}

// A coluna parte da largura do rótulo (`flex-auto`) e divide a sobra: o
// rótulo longo (Entregas) leva mais que o curto (Mais), e cinco itens cabem
// inteiros mesmo na tela de 360px. A largura do rótulo já reserva o negrito
// (`BottomNavLabel`), então nada pula ao navegar. Só sem espaço nem para os
// rótulos o texto quebra, entre palavras, em até duas linhas; a palavra que não
// cabe na coluna corta com reticências, nunca no meio ("Favo…", não
// "Favori/tos"). O rótulo curto (`shortLabel`) evita o corte; o nome acessível
// segue o texto inteiro do rótulo. O rótulo segue a escala do breakpoint, mas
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

// Desabilitado: sem o realce do hover (fundo e texto).
const disabledClass =
  "cursor-not-allowed opacity-50 hover:bg-transparent hover:text-muted-foreground";

/**
 * Barra de navegação do celular, uma pílula flutuante com os itens
 * `mobile: true` da config: link, ação (botão) e grupo (botão que abre um
 * menu para cima com os filhos). Dentro de um `AppShell` com drawer `start`,
 * e sobrando item sem `mobile` (de qualquer tipo), o último botão "Mais" abre
 * a drawer. Item desabilitado fica focável, com o motivo na dica e na
 * descrição acessível. Fixa no fim da tela, respeitando a área segura. O
 * rótulo (o `shortLabel` do item, quando há) segue a escala do breakpoint, mas
 * não cresce com o degrau de tamanho da pessoa (`large` e `x-large` não o
 * aumentam; `small` ainda o reduz), e quebra entre palavras em até duas
 * linhas; a palavra que não cabe corta com reticências (em rótulo de texto;
 * o rótulo em nó corta seco no WebKit, sem "…": prefira texto ou um
 * `shortLabel` que caiba). Com `more={false}`, não
 * há o "Mais". O espaçamento da barra (margem, respiro lateral,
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
    more = true,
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
  const showMore = more && shell !== null && shell.hasStart && hasLeftover;
  const entry = { activeId, classNames, itemProps };

  return (
    <nav
      aria-label={label ?? messages.mainNavigation}
      {...rest}
      data-slot="bottom-nav"
      className={cn(
        "fixed left-[max(min(calc(var(--spacing)*2),calc(0.5rem*var(--kit-scale-app))),env(safe-area-inset-left,0px))] right-[max(min(calc(var(--spacing)*2),calc(0.5rem*var(--kit-scale-app))),env(safe-area-inset-right,0px))] bottom-[calc(min(calc(var(--spacing)*2),calc(0.5rem*var(--kit-scale-app)))+env(safe-area-inset-bottom))] z-30 flex items-stretch gap-[min(calc(var(--spacing)*0.5),calc(0.125rem*var(--kit-scale-app)))]",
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

// O ícone com o selo e o rótulo: o `shortLabel`, quando há; senão, o `label`
// (com o `textValue` como texto, quando o rótulo é um nó).
function ItemBody({
  item,
}: {
  item: {
    label: ReactNode;
    textValue?: string;
    shortLabel?: string;
    icon?: ReactNode;
    badge?: number;
    count?: number;
  };
}) {
  const label = item.shortLabel ?? item.label;
  const text = item.shortLabel ?? textOf(item.label, item.textValue, "BottomNav");
  return (
    <>
      <NavIconBadge icon={item.icon} label={text} badge={item.badge} count={item.count} />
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
  return (
    <ItemTip reason={disabledReason(link.disabled)} side="top">
      {element}
    </ItemTip>
  );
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
    <ItemTip reason={reason} side="top">
      <ActionButton {...props} action={action} reason={reason} body={<ItemBody item={action} />} />
    </ItemTip>
  );
}

// O grupo é um botão que abre um menu para cima com os filhos (links, ações e
// o terceiro nível como submenu). Desabilitado, não abre e segue focável,
// descrito pelo motivo. O `aria-haspopup` e o `aria-expanded` vêm do Base UI.
function GroupEntry({ group, activeId, classNames, itemProps }: EntryProps & { group: NavGroup }) {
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
          <ItemBody item={group} />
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
 * O rótulo do item com a largura do negrito reservada: o `::after` repete o
 * texto (`data-label`) em negrito, invisível e empilhado na mesma célula da
 * grade, e dá a largura; o item ativo não cresce ao ganhar o negrito. O texto
 * fica uma vez só no DOM, e o conteúdo gerado oculto não entra no nome. Quebra
 * só entre palavras (`wrap-normal`); a palavra mais larga que a coluna corta
 * com reticências. Rótulo em texto: cada palavra é um `inline-block` com
 * `truncate`, porque o WebKit corta seco a palavra larga dentro do
 * `line-clamp` (o `text-ellipsis` do bloco só vale no Chromium e no Firefox);
 * os espaços entre as palavras seguem como texto, então a quebra e o nome
 * acessível não mudam. Rótulo em nó: só o `text-ellipsis` do bloco.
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
    <span
      data-label={text}
      className="grid max-w-full min-w-0 after:invisible after:col-start-1 after:row-start-1 after:h-0 after:overflow-hidden after:font-semibold after:whitespace-nowrap after:content-[attr(data-label)]"
    >
      <NavItemLabel
        label={typeof label === "string" ? truncatedWords(label) : label}
        badge={badge}
        count={count}
        className="col-start-1 row-start-1 line-clamp-2 min-w-0 text-center text-ellipsis wrap-normal"
      />
    </span>
  );
}

// As palavras do rótulo, cada uma cortada com reticências quando não cabe na
// coluna; o espaço entre elas fica como texto (oportunidade de quebra).
function truncatedWords(label: string): ReactNode {
  return label.split(/(\s+)/).map((part, index) =>
    index % 2 === 1 ? (
      part
    ) : (
      <span key={index} className="inline-block max-w-full truncate align-top">
        {part}
      </span>
    ),
  );
}
