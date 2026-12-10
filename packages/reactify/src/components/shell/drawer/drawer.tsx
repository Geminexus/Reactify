import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type HTMLAttributes,
  type MouseEvent,
  type PointerEvent,
  type ReactNode,
  type Ref,
} from "react";

import { useAppShell } from "../app-shell/app-shell-context";
import type { NavConfig } from "../nav/nav";
import {
  NavList,
  navListParts,
  type NavListClassState,
  type NavListPart,
  type NavListProps,
} from "../nav/nav-list";
import { useNavActive } from "../nav/use-nav-active";
import { Sheet, SheetClose, SheetContent, SheetTitle } from "../../../primitives/sheet";
import type { Responsive } from "../../../lib/breakpoints";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import {
  useKitDefaults,
  type ContainerScopeProps,
  type KitCommonProps,
} from "../../../lib/kit-defaults";
import { useHideFromDefaults } from "../../../lib/kit-defaults-context";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { ResponsiveScopeProvider, useScopeElement } from "../../../lib/responsive-scope";
import { cn } from "../../../lib/utils";

/**
 * As partes da Drawer, para `classNames`: `header`, `content` (a área que
 * rola, com a `nav` ou o `children`), `footer`, `railToggle` (o botão que
 * fixa o rail), `close` (o X da temporária, no fim do header) e as partes da lista de navegação (`navListParts`: `nav`,
 * `sectionLabel`, `item` e `submenu`), repassadas a ela.
 */
export const drawerParts = [
  "header",
  "content",
  "footer",
  "railToggle",
  "close",
  ...navListParts,
] as const;
export type DrawerPart = (typeof drawerParts)[number];

/**
 * As `classNames` da Drawer: texto nas partes próprias e, nas da lista de
 * navegação, texto ou função do estado do item (`NavListClassState`).
 */
export type DrawerClassNames = ClassNames<Exclude<DrawerPart, NavListPart>> &
  ClassNames<NavListPart, NavListClassState>;

/**
 * Os atributos `data-*` estáveis da Drawer (`StateAttribute`); os do `item`
 * e do `submenu` são os da `NavList` (`navListStates`).
 */
export const drawerStates = [
  {
    part: "root",
    attr: "data-mode",
    values: ["temporary", "permanent", "rail"],
    when: "O modo em uso (`mode`, já resolvido por breakpoint).",
  },
  {
    part: "root",
    attr: "data-location",
    values: ["start", "end"],
    when: "O lado da tela (`location`).",
  },
  { part: "root", attr: "data-expanded", when: "Rail aberto: fixado ou com o ponteiro em cima." },
  {
    part: ["root", "railToggle"],
    attr: "data-pinned",
    when: "Rail fixado aberto; o botão `railToggle` leva o mesmo atributo.",
  },
] as const satisfies readonly StateAttribute<DrawerPart>[];

/** As props da Drawer que aceitam valor por breakpoint. */
export const drawerResponsiveProps = ["mode"] as const;

/** Lado da tela: `start` (a navegação do app) ou `end` (detalhes, filtros). */
export type DrawerLocation = "start" | "end";

/**
 * `permanent` fica na tela; `rail` recolhe para a faixa de ícones e expande
 * no hover, no foco e no botão; `temporary` abre por cima, como diálogo.
 */
export type DrawerMode = "permanent" | "rail" | "temporary";

/** O que `header` e `footer` recebem quando são função. */
export interface DrawerRenderState {
  /** `true` só no rail recolhido (faixa de ícones); permanente, temporária e rail expandido: `false`. */
  collapsed: boolean;
}

/**
 * As props da Drawer. As nativas e o `ref` são os de `HTMLElement`: a raiz é o
 * `aside` na permanente e no rail e, na temporária, o painel (`div`) do sheet,
 * que recebe as props nativas e o `ref`.
 */
export interface DrawerProps
  extends Omit<HTMLAttributes<HTMLElement>, "children">, KitCommonProps, ContainerScopeProps {
  /** Ref da raiz: o `aside` (permanente e rail) ou o painel da temporária. */
  ref?: Ref<HTMLElement>;
  /** Lado da tela. Padrão: `start`. Dentro do `AppShell`, as duas seguem o shell no celular. */
  location?: DrawerLocation;
  /**
   * Padrão: `permanent`. Aceita um valor por breakpoint
   * (`{ base: "rail", xl: "permanent" }`): vale o do maior breakpoint ativo,
   * da tela ou do contêiner em volta (um painel do `SplitLayout`, um cartão).
   * `{ mobile: "temporary" }` vale no celular e, acima, o padrão (o do
   * `KitDefaults` ou `permanent`). Resolvido por JS, porque troca o painel
   * fixo pela sobreposição: no servidor vale o da `base`, e a troca acontece
   * na hidratação. Dentro do `AppShell`, no celular, a `start` e a `end`
   * viram `temporary`.
   */
  mode?: Responsive<DrawerMode>;
  /**
   * No rail, se o hover expande o painel. Padrão: `true`. Com `false`, só o
   * foco e o botão expandem (o teclado continua chegando nos itens).
   */
  expandOnHover?: boolean;
  /**
   * Na temporária, se está aberta; no rail, se a expansão está fixa (empurra
   * o conteúdo). Na permanente, ignorado. Sem ela, estado interno.
   *
   * Dentro do `AppShell` o estado mora no shell, e um `open` controlado é
   * empurrado para ele quando muda: o da temporária vai para `open` (`start`)
   * ou `endOpen` (`end`), em qualquer largura; o do rail `start`, no desktop,
   * vai para `railPinned`. No celular, onde toda drawer do shell vira
   * temporária, só a de modo `temporary` empurra: o `open` do rail ou da
   * permanente não abre a temporária do celular.
   */
  open?: boolean;
  /**
   * Estado inicial do `open` sem controle. Padrão: `false`. Dentro do
   * `AppShell`, só o rail `start` o lê, no desktop: fixa a expansão na
   * primeira vez. A temporária do shell começa fechada.
   */
  defaultOpen?: boolean;
  /**
   * Avisa toda mudança de `open`: a feita pela drawer (botão, Esc, link) e,
   * dentro do `AppShell`, a que vem do shell (o botão da `AppBar`, o
   * `setEndOpen(true)` do app, a volta ao desktop que fecha a temporária).
   * Um `open` controlado que muda não é avisado de volta.
   */
  onOpenChange?: (open: boolean) => void;
  /**
   * Topo (a logo). Vai num `div`, nunca num `<header>`. Função: recebe
   * `{ collapsed }` para trocar o conteúdo no rail recolhido (a linha centraliza
   * e perde o `px`).
   */
  header?: ReactNode | ((state: DrawerRenderState) => ReactNode);
  /** Rodapé (o usuário). Função: como no `header`. */
  footer?: ReactNode | ((state: DrawerRenderState) => ReactNode);
  /**
   * A navegação por config; no lugar dela, o `children`. A `start` dentro do
   * `AppShell` sem `children` usa a `nav` dele quando não passa a própria.
   */
  nav?: NavConfig;
  /**
   * `id` do item da página aberta. Sem ele, o do `AppShell` (quando a `nav`
   * vem dele) ou o item cujo `href` casa o `currentPath` do `KitProvider`.
   */
  activeId?: string;
  /**
   * Como o grupo da `nav` abre os filhos. Padrão: `accordion`. Sem a prop,
   * valem o da chave `Drawer` e, depois, o da chave `NavList` dos padrões.
   */
  submenu?: "flyout" | "accordion";
  /**
   * Props do elemento interativo de cada item da `nav` (o link, o botão do
   * grupo ou da ação): pré-carregar a rota no hover, marcar para teste. Vai
   * à `NavList` (ver `NavItemPropsFn`). Sem ele, vale o `navItemProps` do
   * `AppShell` (quando a `nav` vem dele).
   *
   * @example
   * itemProps={(item) => ({ onPointerEnter: () => preload(item.id) })}
   */
  itemProps?: NavListProps["itemProps"];
  /**
   * Nome da navegação e título da temporária (este, só para leitor de tela).
   * Padrão: a mensagem `mainNavigation` do kit, que só serve à navegação do
   * app: a drawer `end` (detalhes, filtros) deve passar o próprio
   * (`"Detalhes do pedido"`).
   *
   * Permanente e rail são `aside` (região `complementary`), com este nome
   * (ou o padrão) também no `aside`; um `aria-label` próprio o substitui. Com
   * duas na mesma tela, dê a cada uma um nome distinto, para as regiões não
   * terem o mesmo nome.
   */
  label?: string;
  /** Classes extras da raiz (o `aside`, ou o painel da temporária). */
  className?: string;
  /**
   * Classes por parte (`drawerParts`); somam às do kit. As partes da lista
   * (`nav`, `sectionLabel`, `item`, `submenu`) aceitam também função do
   * estado (`NavListClassState`), como na `NavList`:
   * `{ item: ({ active }) => (active ? "text-primary" : undefined) }`.
   */
  classNames?: DrawerClassNames;
  /** Conteúdo livre no lugar da `nav` (detalhes, filtros). */
  children?: ReactNode;
}

const edgeClass = {
  start: "border-e border-sidebar-border",
  end: "border-s border-sidebar-border",
} as const;

const railPanelEdgeClass = { start: "start-0", end: "end-0" } as const;

// A largura aberta por lado: a `start` lê `--drawer-width`; a `end`, o
// `--drawer-end-width`, que sem valor cai no `--drawer-width` (o painel de
// detalhes ganha largura própria sem alargar a navegação). Texto inteiro para o
// Tailwind gerar: a do painel, a do rail fixado e a do rail expandido.
const openWidthClass = {
  start: {
    panel: "w-(--drawer-width)",
    pinned: "data-pinned:w-(--drawer-width)",
    expanded: "group-data-expanded/drawer:w-(--drawer-width)",
  },
  end: {
    panel: "w-[var(--drawer-end-width,var(--drawer-width))]",
    pinned: "data-pinned:w-[var(--drawer-end-width,var(--drawer-width))]",
    expanded: "group-data-expanded/drawer:w-[var(--drawer-end-width,var(--drawer-width))]",
  },
} as const;

const panelClass = "flex flex-col bg-sidebar text-sidebar-foreground";

// Dentro de um AppShell inset o painel vira cartão: borda e raio nos quatro
// lados, no lugar do filete da borda.
const insetPanelClass =
  "flex flex-col rounded-xl border border-border bg-card text-card-foreground";

/**
 * Painel lateral do shell: permanente, rail ou temporário, com `header`,
 * conteúdo (a `nav` ou o `children`) e `footer`. Dentro do `AppShell`, a
 * Drawer `start` no celular vira temporária e abre e fecha pelo estado do
 * shell (`useAppShell()`, `open`/`setOpen`), ignorando `mode`. A `end` faz o
 * mesmo (`endOpen`/`setEndOpen`). A de `mode="temporary"` segue o shell
 * também no desktop. Na
 * temporária, clicar num link de dentro fecha. `mode`, `submenu`,
 * `className` e `classNames` aceitam padrão pelo `KitDefaults` (chave
 * `Drawer`).
 *
 * Larguras pelos tokens `--drawer-width` (16rem) e `--drawer-rail-width`
 * (3.5rem); a `end` lê `--drawer-end-width`, que sem valor é a
 * `--drawer-width` (no tema, `--drawer-end-width: 22rem` alarga só o painel
 * de detalhes; numa instância, `className="w-88"`). Na temporária, vale a
 * largura do painel por cima (três quartos da tela, até 24rem); o rail expande por cima do conteúdo, em `--duration-base`, e
 * troca direto com movimento reduzido.
 *
 * Ganchos de estilo do rail: `data-expanded` na raiz (presente enquanto o
 * painel está aberto) e o grupo `group/drawer`, para o `classNames` reagir
 * com `group-data-expanded/drawer:`.
 *
 * No desktop, a `start` também segue o botão da `AppBar` com
 * `menuButton="always"`, por um estado do shell para cada modo: o rail fica
 * fixo expandido com `railPinned`, a permanente some com `startHidden` e a
 * temporária abre com `open`. A troca de breakpoint não leva um estado ao outro.
 *
 * O painel é contêiner de breakpoint: o `hide` e os valores por breakpoint do
 * conteúdo seguem a largura dele (`breakpointsOf="screen"` volta à tela). O
 * `hide` da própria Drawer vale na permanente e no rail; a temporária aberta
 * nunca se esconde.
 */
export function Drawer(allProps: DrawerProps) {
  const {
    location = "start",
    mode: responsiveMode = "permanent",
    expandOnHover = true,
    open: ownOpen,
    defaultOpen = false,
    onOpenChange,
    header,
    footer,
    nav: ownNav,
    activeId: ownActiveId,
    submenu,
    itemProps: ownItemProps,
    label,
    className,
    classNames,
    breakpointsOf,
    children,
    ...rest
    // O `hide` sai daqui: vale na permanente e no rail, nunca no painel aberto
    // da temporária (o fundo e o foco preso ficariam sem ele).
  } = useKitDefaults("Drawer", { ...allProps, hide: false }, { mode: "permanent" });
  const hidden = useHideFromDefaults("Drawer", allProps.hide);
  const { messages } = useKit();
  const shell = useAppShell();
  // A `nav` do AppShell só serve à drawer `start` sem `children`: a `end` e a
  // de conteúdo livre não são a navegação do app.
  const { nav, activeId, itemProps } = useNavActive(ownNav, ownActiveId, {
    itemProps: ownItemProps,
    useShellNav: location === "start" && !hasContent(children),
  });
  const ownMode = useResolvedMode(responsiveMode);
  const [openState, setOpenState] = useState(defaultOpen);
  // Dentro do shell, a temporária abre pelo estado dele, que é a fonte única:
  // no celular, onde as duas drawers viram temporárias, e no desktop, quando
  // o modo dela é `temporary` (o botão da AppBar e o `setEndOpen` a abrem).
  const fromShell = shell !== null && (shell.isMobile || ownMode === "temporary");
  const mode = fromShell ? "temporary" : ownMode;
  const shellOpen = (location === "start" ? shell?.open : shell?.endOpen) ?? false;
  const setShellOpen = location === "start" ? shell?.setOpen : shell?.setEndOpen;
  // O rail `start` no desktop, dentro do shell: a expansão fixa mora no shell
  // (`railPinned`), que o botão da AppBar também alterna.
  const railFromShell =
    shell !== null && location === "start" && !shell.isMobile && ownMode === "rail";
  const railPinned = shell?.railPinned ?? false;
  const setRailPinned = shell?.setRailPinned;
  // `onOpenChange` avisa também a mudança que vem do shell (abrir e fechar).
  const markShellOpen = useNotifyOutsideChange(shellOpen, onOpenChange);
  const markRailPinned = useNotifyOutsideChange(location === "start" && railPinned, onOpenChange);
  const open = fromShell ? shellOpen : railFromShell ? railPinned : (ownOpen ?? openState);
  const setOpen = (next: boolean) => {
    if (fromShell) {
      markShellOpen(next);
      setShellOpen?.(next);
    } else if (railFromShell) {
      markRailPinned(next);
      setRailPinned?.(next);
    } else if (ownOpen === undefined) setOpenState(next);
    onOpenChange?.(next);
  };
  // `open` controlado da temporária dentro do shell: o valor do app vai para o
  // shell quando muda. Só a de modo `temporary`: o `open` do rail é a expansão
  // fixa, e na permanente ele não vale; nenhum dos dois abre a do celular.
  const pushesOpen = shell !== null && ownMode === "temporary";
  useEffect(() => {
    if (!pushesOpen || ownOpen === undefined) return;
    markShellOpen(ownOpen);
    setShellOpen?.(ownOpen);
    // Só reage a mudança do `open` do app (ou à entrada no modo).
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [pushesOpen, ownOpen]);
  // Rail `start` no desktop: o `open` controlado vai para `railPinned` quando
  // muda, e o `defaultOpen` fixa a expansão na primeira vez. No layout, antes
  // da pintura: o rail não pisca recolhido.
  const railSeeded = useRef(false);
  useLayoutEffect(() => {
    if (!railFromShell) return;
    if (ownOpen !== undefined) {
      markRailPinned(ownOpen);
      setRailPinned?.(ownOpen);
    } else if (!railSeeded.current && defaultOpen) {
      markRailPinned(true);
      setRailPinned?.(true);
    }
    railSeeded.current = true;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [railFromShell, ownOpen]);
  // A permanente `start` no desktop, dentro do shell, some com `startHidden`
  // (o botão da AppBar com `menuButton="always"`).
  const hiddenByShell =
    shell !== null && location === "start" && !shell.isMobile && shell.startHidden;
  // Informa o modo ao shell, para o botão da AppBar saber qual estado alterna.
  const setStartMode = shell?.setStartMode;
  useEffect(() => {
    if (!setStartMode || location !== "start") return;
    setStartMode(ownMode);
    return () => setStartMode(null);
  }, [setStartMode, location, ownMode]);
  const name = label ?? messages.mainNavigation;
  const inset = shell?.variant === "inset";
  // O painel é o contêiner dos breakpoints do conteúdo: o `aside` da
  // permanente, o painel da temporária (os dois com o `ref` de quem usa) e o
  // painel que expande do rail (o `ref` fica na raiz dele).
  const [panel, setPanel] = useScopeElement<HTMLElement>(mode === "rail" ? undefined : rest.ref);
  const panelContainer = breakpointsOf !== "screen" && "@container";

  // `close` (só na temporária) entra no fim da linha do header.
  const body = (collapsed: boolean, toggle?: ReactNode, close?: ReactNode) => {
    const state: DrawerRenderState = { collapsed };
    const headerNode = typeof header === "function" ? header(state) : header;
    const footerNode = typeof footer === "function" ? footer(state) : footer;
    return (
      <ResponsiveScopeProvider scope="container" breakpointsOf={breakpointsOf} container={panel}>
        {(hasContent(headerNode) || close) && (
          // `px-5`: o header e o footer alinham com os ícones da lista (o `p-2`
          // do conteúdo mais o `px-3` do item). Recolhido, centraliza como o
          // botão do rail.
          <div
            data-slot="drawer-header"
            className={cn(
              "flex shrink-0 items-center gap-2 py-3",
              collapsed ? "justify-center px-0" : "px-5",
              classNames?.header,
            )}
          >
            {headerNode}
            {close}
          </div>
        )}
        <div
          data-slot="drawer-content"
          className={cn(
            "min-h-0 flex-1 overflow-x-hidden overflow-y-auto p-2",
            // Aberta, a barra fina tem o espaço reservado: quando a lista passa
            // da altura (um grupo que abre), a barra aparece sem roubar largura
            // dos itens. No rail recolhido a faixa é estreita demais para a
            // calha: a lista rola sem barra (roda e teclado seguem valendo).
            collapsed
              ? "scrollbar-none"
              : "scrollbar-thin scrollbar-gutter-stable scrollbar-thumb-sidebar-border scrollbar-track-transparent hover:scrollbar-thumb-muted-foreground/50",
            classNames?.content,
          )}
        >
          {nav ? (
            <NavList
              nav={nav}
              activeId={activeId}
              submenu={submenu}
              itemProps={itemProps}
              collapsed={collapsed}
              label={name}
              classNames={pickNavClassNames(classNames)}
            />
          ) : (
            children
          )}
        </div>
        {toggle}
        {hasContent(footerNode) && (
          <div
            data-slot="drawer-footer"
            className={cn(
              "flex shrink-0 flex-col justify-center border-t border-sidebar-border py-3",
              collapsed ? "items-center px-0" : "px-5",
              classNames?.footer,
            )}
          >
            {footerNode}
          </div>
        )}
      </ResponsiveScopeProvider>
    );
  };

  if (mode === "temporary") {
    const { onClick, ref: _ref, ...popupProps } = rest;
    // Delegação: o clique num link de dentro (da `nav` ou do `children`,
    // inclusive num submenu em portal) fecha o painel, salvo Ctrl/⌘/Shift
    // (nova aba ou janela). O `defaultPrevented` não conta: o `Link` do
    // router cancela o padrão em toda navegação de página única.
    const closeOnLink = (event: MouseEvent<HTMLElement>) => {
      onClick?.(event);
      if (opensElsewhere(event)) return;
      if (
        event.target instanceof Element &&
        event.target.closest("a[href], [data-slot=nav-list-action]")
      )
        setOpen(false);
    };
    return (
      <Sheet open={open} onOpenChange={(next) => setOpen(next)}>
        <SheetContent
          {...popupProps}
          // A raiz da temporária é o `div` do painel, um `HTMLElement` como o
          // `aside`: a ref de `HTMLElement` recebe o `div` sem perda.
          ref={setPanel}
          data-slot="drawer"
          data-mode="temporary"
          data-location={location}
          side={location === "start" ? "left" : "right"}
          onClick={closeOnLink}
          showCloseButton={false}
          // Temporária: área segura de cima, de baixo e do lado da borda (o `side` é físico).
          className={cn(
            "gap-0 pt-[env(safe-area-inset-top,0px)] pb-[env(safe-area-inset-bottom,0px)]",
            location === "start"
              ? "pl-[env(safe-area-inset-left,0px)]"
              : "pr-[env(safe-area-inset-right,0px)]",
            panelClass,
            panelContainer,
            className,
          )}
        >
          <SheetTitle className="sr-only">{name}</SheetTitle>
          {body(
            false,
            undefined,
            // O X da própria drawer: alvo de toque de 44px, no fim da linha do header.
            <SheetClose
              data-slot="drawer-close"
              className={cn(
                "ms-auto -me-3 inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground",
                "transition-colors duration-(--duration-fast) ease-enter hover:bg-sidebar-accent focus-visible:focus-outline",
                classNames?.close,
              )}
            >
              <KitIcon name="close" />
              <span className="sr-only">{messages.close}</span>
            </SheetClose>,
          )}
        </SheetContent>
      </Sheet>
    );
  }

  if (mode === "rail") {
    return (
      <DrawerRail
        aria-label={name}
        {...rest}
        location={location}
        // No desktop, dentro do shell, o estado do rail `start` é o
        // `railPinned` do shell (o `open` já o lê).
        pinned={open}
        onPinnedChange={setOpen}
        className={cn(className, hidden)}
        toggleClassName={classNames?.railToggle}
        panelClassName={panelContainer || undefined}
        onPanel={setPanel}
        inset={inset}
        expandOnHover={expandOnHover}
        body={body}
      />
    );
  }

  if (hiddenByShell) return null;

  return (
    <aside
      aria-label={name}
      {...rest}
      ref={setPanel}
      data-slot="drawer"
      data-mode="permanent"
      data-location={location}
      className={cn(
        inset ? insetPanelClass : panelClass,
        "h-full shrink-0",
        openWidthClass[location].panel,
        !inset && edgeClass[location],
        panelContainer,
        className,
        hidden,
      )}
    >
      {body(false)}
    </aside>
  );
}

// O modo do maior breakpoint ativo (`base` vale abaixo de `sm`), da tela ou do
// escopo de contêiner do pai: o hook roda fora do escopo que a própria Drawer
// cria para o conteúdo. No servidor, o modo `base`: o HTML sai como antes da
// engine de breakpoints.
function useResolvedMode(value: Responsive<DrawerMode>): DrawerMode {
  return useResponsiveValue(value, { fallback: "permanent", label: "Drawer.mode" }) ?? "permanent";
}

/**
 * Avisa `onOpenChange` quando o estado do shell muda por fora da drawer (o
 * botão da AppBar, o `setEndOpen` do app, a volta ao desktop). Devolve a
 * função que marca a mudança feita pela própria drawer (que já avisou) ou
 * vinda do `open` do app (que não se avisa), para não repetir o aviso.
 */
function useNotifyOutsideChange(
  value: boolean,
  onOpenChange: ((open: boolean) => void) | undefined,
): (next: boolean) => void {
  const previous = useRef(value);
  const own = useRef<boolean | null>(null);
  useEffect(() => {
    if (previous.current !== value && own.current !== value) onOpenChange?.(value);
    own.current = null;
    previous.current = value;
    // `onOpenChange` instável não deve repetir o aviso.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [value]);
  return (next: boolean) => {
    own.current = next;
  };
}

function pickNavClassNames(classNames: DrawerClassNames | undefined): NavListProps["classNames"] {
  if (!classNames) return undefined;
  const picked: NonNullable<NavListProps["classNames"]> = {};
  for (const part of navListParts) picked[part] = classNames[part];
  return picked;
}

// O botão de grupo da `NavList` com a chave `data-nav-id` pedida.
function navGroupButton(panel: HTMLElement, id: string): HTMLElement | undefined {
  return Array.from(panel.querySelectorAll<HTMLElement>("[data-nav-id]")).find(
    (element) => element.dataset.navId === id,
  );
}

// Clique que abre o link em outra aba ou janela: o painel continua aberto.
function opensElsewhere(event: MouseEvent<HTMLElement>): boolean {
  return event.ctrlKey || event.metaKey || event.shiftKey;
}

interface DrawerRailProps extends Omit<ComponentProps<"aside">, "children"> {
  location: DrawerLocation;
  pinned: boolean;
  onPinnedChange: (pinned: boolean) => void;
  toggleClassName: string | undefined;
  /** Classes do painel que expande (o `@container` do escopo). */
  panelClassName: string | undefined;
  /** Recebe o painel que expande, o contêiner dos breakpoints do conteúdo. */
  onPanel: (node: HTMLElement | null) => void;
  inset: boolean;
  expandOnHover: boolean;
  body: (collapsed: boolean, toggle: ReactNode) => ReactNode;
}

/**
 * O rail: a raiz ocupa a faixa de ícones e o painel expande por cima. Um
 * estado só decide a largura (`data-expanded`) e o conteúdo (a lista
 * recolhida tira os rótulos do DOM): hover, foco dentro ou expansão fixa
 * (`pinned`). Fixa, a raiz cresce e empurra o conteúdo.
 */
function DrawerRail({
  location,
  pinned,
  onPinnedChange,
  className,
  toggleClassName,
  panelClassName,
  onPanel,
  inset,
  expandOnHover,
  body,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...rest
}: DrawerRailProps) {
  const { messages } = useKit();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const expanded = pinned || (expandOnHover && hovered) || focused;
  // O flyout mora num portal: o React leva o foco e o ponteiro dele até o
  // `aside` (o ponteiro nele mantém o rail aberto), mas o submenu que fecha
  // some do DOM com o foco dentro, sem `blur`, e o foco cai no `body`. Enquanto
  // o foco está num portal, um observador confere a cada mudança do DOM se ele
  // se perdeu e solta o rail.
  const portalWatch = useRef<MutationObserver | null>(null);
  const stopPortalWatch = useCallback(() => {
    portalWatch.current?.disconnect();
    portalWatch.current = null;
  }, []);
  const watchPortalFocus = () => {
    if (portalWatch.current || typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => {
      const active = document.activeElement;
      if (active !== null && active !== document.body) return;
      stopPortalWatch();
      setFocused(false);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    portalWatch.current = observer;
  };
  useEffect(() => stopPortalWatch, [stopPortalWatch]);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const setPanelRef = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      onPanel(node);
    },
    [onPanel],
  );
  const panelId = useId();
  // Chave (`data-nav-id`) do botão de grupo que recebeu o foco com o rail
  // recolhido. O grupo do acordeão é flyout recolhido: ao expandir, o botão é
  // recriado e o foco cairia no `body`; ele volta para o botão novo do grupo.
  const focusedGroup = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = focusedGroup.current;
    focusedGroup.current = null;
    const panel = panelRef.current;
    if (id === null || !panel || panel.contains(document.activeElement)) return;
    navGroupButton(panel, id)?.focus();
  }, [expanded]);
  const toggle = (
    <div className="shrink-0 p-2">
      <button
        type="button"
        data-slot="drawer-rail-toggle"
        // O nome troca entre fixar e soltar; sem `aria-pressed`, que duplicaria
        // o estado que o nome já diz. O visual sai do `data-pinned`.
        data-pinned={pinned || undefined}
        aria-controls={panelId}
        onClick={() => onPinnedChange(!pinned)}
        className={cn(
          "flex h-(--density-item-height) w-full items-center gap-3 rounded-sm px-3 text-left text-ui text-muted-foreground",
          "hover:bg-sidebar-accent hover:text-foreground focus-visible:focus-outline-inset",
          // Fixado, o alfinete fica cheio e o texto sobe de tom: sem o fundo
          // nem o peso do link ativo, para não disputar com a rota aberta.
          "data-pinned:text-foreground data-pinned:[&_svg]:fill-current",
          !expanded && "justify-center px-0",
          toggleClassName,
        )}
      >
        <KitIcon name="pin" />
        <span className={cn("min-w-0 flex-1 truncate", !expanded && "sr-only")}>
          {pinned ? messages.unpinNavigation : messages.pinNavigation}
        </span>
      </button>
    </div>
  );

  return (
    <aside
      {...rest}
      data-slot="drawer"
      data-mode="rail"
      data-location={location}
      data-expanded={expanded || undefined}
      data-pinned={pinned || undefined}
      onPointerEnter={(event: PointerEvent<HTMLElement>) => {
        onPointerEnter?.(event);
        setHovered(true);
      }}
      onPointerLeave={(event: PointerEvent<HTMLElement>) => {
        onPointerLeave?.(event);
        setHovered(false);
      }}
      onFocus={(event: FocusEvent<HTMLElement>) => {
        onFocus?.(event);
        if (!expanded && event.target instanceof HTMLElement) {
          focusedGroup.current = event.target.dataset.navId ?? null;
        }
        // Foco que chega de um portal (o flyout): fora do `aside` no DOM.
        if (!event.currentTarget.contains(event.target)) watchPortalFocus();
        setFocused(true);
      }}
      onBlur={(event: FocusEvent<HTMLElement>) => {
        onBlur?.(event);
        if (event.currentTarget.contains(event.relatedTarget)) return;
        // Sem destino e com a janela sem foco (troca de janela ou aba): o foco
        // continua no item e volta para ele, então o rail fica aberto.
        if (event.relatedTarget === null && !document.hasFocus()) return;
        stopPortalWatch();
        setFocused(false);
      }}
      className={cn(
        "group/drawer relative h-full w-(--drawer-rail-width) shrink-0",
        "transition-[width] duration-(--duration-base) ease-enter",
        openWidthClass[location].pinned,
        className,
      )}
    >
      <div
        ref={setPanelRef}
        id={panelId}
        className={cn(
          inset ? insetPanelClass : panelClass,
          "absolute inset-y-0 z-30 w-full overflow-hidden whitespace-nowrap",
          "transition-[width,box-shadow] duration-(--duration-base) ease-enter",
          openWidthClass[location].expanded,
          // Por cima do conteúdo, a sombra separa o painel do que ficou embaixo.
          expanded && !pinned && "shadow-lg",
          railPanelEdgeClass[location],
          !inset && edgeClass[location],
          panelClassName,
        )}
      >
        {body(!expanded, toggle)}
      </div>
    </aside>
  );
}
