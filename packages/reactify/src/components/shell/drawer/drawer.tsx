import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type HTMLAttributes,
  type ReactNode,
  type Ref,
} from "react";

import { useAppShell } from "../app-shell/app-shell-context";
import type { NavConfig } from "../nav/nav";
import {
  navListParts,
  type NavListClassState,
  type NavListPart,
  type NavListProps,
} from "../nav/nav-list";
import { useNavActive } from "../nav/use-nav-active";
import type { Responsive } from "../../../lib/breakpoints";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import {
  useKitDefaults,
  type ContainerScopeProps,
  type KitCommonProps,
} from "../../../lib/kit-defaults";
import { useHideFromDefaults } from "../../../lib/kit-defaults-context";
import { useKit } from "../../../lib/kit-provider";
import { useScopeElement } from "../../../lib/responsive-scope";
import { cn } from "../../../lib/utils";
import { hideClass } from "../../../lib/responsive-classes";
import type { KitRounded } from "../../../foundations/vocabulary";
import { DrawerBackground, renderDrawerBody, renderTemporaryDrawer } from "./drawer-body";
import { DrawerRail } from "./drawer-rail";
import { edgeClass, insetPanelClass, openWidthClass, panelClass } from "./drawer-styles";
import { useDrawerSwipe } from "./use-drawer-swipe";

/**
 * As partes da Drawer, para `classNames`: `header`, `content` (a área que
 * rola, com a `nav` ou o `children`), `footer`, `railToggle` (o botão que
 * fixa o rail), `close` (o X da temporária, no fim do header) e as partes da lista de navegação (`navListParts`: `nav`,
 * `sectionLabel`, `item`, `submenu` e `count`), repassadas a ela.
 */
export const drawerParts = [
  "background",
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
  {
    part: "root",
    attr: "data-backdrop",
    values: ["screen", "content", "none"],
    when: "Temporária: o fundo em uso (`backdrop`).",
  },
  {
    part: "root",
    attr: "data-above-backdrop",
    when: 'A `start` permanente ou rail do `AppShell`, acima do fundo de uma `end` temporária aberta com `backdrop="content"`.',
  },
] as const satisfies readonly StateAttribute<DrawerPart>[];

// Inverte o valor por breakpoint de `closable` no de "esconder o X".
function invert(closable: Responsive<boolean>): Responsive<boolean> {
  if (typeof closable === "boolean") return !closable;
  return Object.fromEntries(
    Object.entries(closable).map(([key, shown]) => [key, !shown]),
  ) as Responsive<boolean>;
}

/** As props da Drawer que aceitam valor por breakpoint. */
export const drawerResponsiveProps = ["mode", "closable"] as const;

/** Lado da tela: `start` (a navegação do app) ou `end` (detalhes, filtros). */
export type DrawerLocation = "start" | "end";

/**
 * `permanent` fica na tela; `rail` recolhe para a faixa de ícones e expande
 * no hover, no foco e no botão; `temporary` abre por cima, como diálogo.
 */
export type DrawerMode = "permanent" | "rail" | "temporary";

/**
 * O fundo da temporária: `screen` escurece e desfoca a tela toda; `content`,
 * só o conteúdo (a `start` permanente ou rail do `AppShell` fica nítida e
 * clicável por cima); `none` não desenha fundo.
 */
export type DrawerBackdrop = "screen" | "content" | "none";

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
   * O fundo da temporária. `screen` (padrão) escurece e desfoca a tela toda,
   * e só o painel recebe toque e foco. `content` cobre só o conteúdo: a
   * drawer `start` permanente ou rail do `AppShell` fica nítida por cima e
   * continua clicável (o clique nela fecha esta, como um clique fora); o foco
   * continua preso no painel. `none` não desenha fundo nem prende o foco: o
   * conteúdo segue visível e usável, e o clique fora ainda fecha. Vale também
   * pela chave `Drawer` do `KitDefaults`.
   *
   * @example
   * <Drawer location="end" mode="temporary" backdrop="content" open={open} onOpenChange={setOpen} />
   */
  backdrop?: DrawerBackdrop;
  /**
   * Mostra o X da `temporária`. Aceita valor por breakpoint (`closable={{
   * mobile: false }}` tira o X só no celular), resolvido por CSS: o X fica
   * montado e some; sem `header`, a linha do topo some junto, sem faixa vazia.
   * Esc, clique fora e gesto não mudam. Vale também pela chave `Drawer` do
   * `KitDefaults`. Padrão: `true`.
   */
  closable?: Responsive<boolean>;
  /**
   * No rail, se o hover expande o painel. Padrão: `true`. Com `false`, só o
   * foco e o botão expandem (o teclado continua chegando nos itens).
   */
  expandOnHover?: boolean;
  /**
   * Na temporária, arrastar na tela abre a drawer: da esquerda para a direita
   * a `start`, da direita para a esquerda a `end`. Só toque, com trava de
   * direção (o vertical segue rolando), fora de campo de texto e de área que
   * rola na horizontal; o painel segue o dedo e fica aberto ao soltar depois
   * de ~40% da largura ou num arrasto rápido (com movimento reduzido, só
   * decide ao soltar). O toque que nasce a menos de `edgeOffset` px da borda
   * (padrão `24`) fica com o "voltar" do sistema. Padrão: ligado na
   * temporária do `AppShell` no celular; fora disso, `true` liga. Fechar
   * arrastando vale sempre: na temporária aberta (pelo gesto ou pelo botão),
   * arrastar o painel para o lado de onde veio a fecha, pela mesma regra.
   *
   * @example
   * <Drawer mode="temporary" swipeToOpen={{ edgeOffset: 32 }} />
   */
  swipeToOpen?: boolean | { edgeOffset?: number };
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
   * Troca o `icon` pelo `activeIcon` no item ativo da `nav` (ver
   * `NavItemIcons`). `false` mantém o ícone normal. Sem a prop, valem o da
   * chave `Drawer` e, depois, o da chave `NavList` dos padrões (padrão: `true`).
   *
   * @example
   * <Drawer nav={nav} activeIcon={false} />
   */
  activeIcon?: boolean;
  /**
   * Raio dos itens da `nav` (o fundo do ativo e do hover). Sem a prop, valem o
   * da chave `Drawer` e, depois, o da chave `NavList` dos padrões (padrão: `sm`).
   *
   * @example
   * <Drawer nav={nav} itemRounded="full" />
   */
  itemRounded?: KitRounded;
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
  /**
   * Fundo atrás do painel inteiro (header, conteúdo e footer), na permanente
   * e na temporária: fica parado enquanto o conteúdo rola e não recebe toque.
   * Para a capa borrada de um item, um degradê da marca. A camada é a parte
   * `background` (`classNames.background`); o conteúdo dela ocupa a camada
   * inteira (posicione dentro dela, como um `absolute` no topo). O rail não
   * desenha fundo.
   *
   * @example
   * <Drawer location="end" background={<div className="h-full bg-linear-to-b from-primary/30 to-transparent" />}>…</Drawer>
   */
  background?: ReactNode;
}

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
    closable = true,
    backdrop = "screen",
    expandOnHover = true,
    swipeToOpen,
    open: ownOpen,
    defaultOpen = false,
    onOpenChange,
    header,
    footer,
    nav: ownNav,
    activeId: ownActiveId,
    submenu,
    activeIcon,
    itemRounded,
    itemProps: ownItemProps,
    label,
    className,
    classNames,
    breakpointsOf,
    children,
    background,
    ...rest
    // O `hide` sai daqui: vale na permanente e no rail, nunca no painel aberto
    // da temporária (o fundo e o foco preso ficariam sem ele).
  } = useKitDefaults("Drawer", { ...allProps, hide: false }, { mode: "permanent" });
  const hidden = useHideFromDefaults("Drawer", allProps.hide);
  const { messages, display } = useKit();
  // O X some por CSS nos breakpoints em que `closable` é `false`.
  const closeHidden = hideClass(invert(closable), {
    mobileBreakpoint: display.mobileBreakpoint,
    label: "Drawer.closable",
  });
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
  useSeedRailPinned(railFromShell, ownOpen, defaultOpen, (pinned) => {
    markRailPinned(pinned);
    setRailPinned?.(pinned);
  });
  // A permanente `start` no desktop, dentro do shell, some com `startHidden`
  // (o botão da AppBar com `menuButton="always"`).
  const hiddenByShell =
    shell !== null && location === "start" && !shell.isMobile && shell.startHidden;
  useReportStartMode(shell?.setStartMode, location, ownMode);
  useReportEndBackdrop(shell?.setEndBackdrop, location, mode, backdrop);
  const raised = aboveEndBackdrop(shell, location);
  const name = label ?? messages.mainNavigation;
  const inset = shell?.variant === "inset";
  // O painel é o contêiner dos breakpoints do conteúdo: o `aside` da
  // permanente, o painel da temporária (os dois com o `ref` de quem usa) e o
  // painel que expande do rail (o `ref` fica na raiz dele).
  const [panel, setPanel] = useScopeElement<HTMLElement>(mode === "rail" ? undefined : rest.ref);
  // Arrastar para abrir: só na temporária; ligado por padrão no celular do shell.
  // Arrastar o painel para fechar: toda temporária aberta.
  useDrawerSwipe({
    closable: mode === "temporary",
    otherOpen: (location === "start" ? shell?.endOpen : shell?.open) ?? false,
    enabled:
      mode === "temporary" &&
      swipeToOpen !== false &&
      (swipeToOpen !== undefined || shell?.isMobile === true),
    location,
    open,
    setOpen,
    panel,
    scroller: shell?.mainRef,
    edgeOffset: typeof swipeToOpen === "object" ? swipeToOpen.edgeOffset : undefined,
  });
  const panelContainer = breakpointsOf !== "screen" && "@container";
  const body = (collapsed: boolean, toggle?: ReactNode, close?: ReactNode) =>
    renderDrawerBody(
      {
        header,
        footer,
        breakpointsOf,
        panel,
        classNames,
        nav,
        activeId,
        submenu,
        activeIcon,
        itemRounded,
        itemProps,
        closeHidden,
        name,
        children,
      },
      collapsed,
      toggle,
      close,
    );

  if (mode === "temporary") {
    return renderTemporaryDrawer({
      rest,
      open,
      setOpen,
      setPanel,
      location,
      panelContainer,
      className,
      classNames,
      name,
      closeLabel: messages.close,
      closeHidden,
      backdrop,
      background,
      body,
    });
  }

  if (mode === "rail") {
    return (
      <DrawerRail
        aria-label={name}
        {...rest}
        data-above-backdrop={raised?.["data-above-backdrop"]}
        location={location}
        // No desktop, dentro do shell, o estado do rail `start` é o
        // `railPinned` do shell (o `open` já o lê).
        pinned={open}
        onPinnedChange={setOpen}
        className={cn(className, hidden, raised?.className)}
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
      data-above-backdrop={raised?.["data-above-backdrop"]}
      className={cn(
        hasContent(background) && "relative isolate",
        inset ? insetPanelClass : panelClass,
        "h-full shrink-0",
        openWidthClass[location].panel,
        !inset && edgeClass[location],
        panelContainer,
        className,
        hidden,
        raised?.className,
      )}
    >
      <DrawerBackground background={background} className={classNames?.background} />
      {body(false)}
    </aside>
  );
}

// O rail `start` do shell: o `open` controlado vai ao `railPinned` (por `pin`)
// quando muda, e o `defaultOpen` fixa a expansão na primeira vez.
function useSeedRailPinned(
  active: boolean,
  open: boolean | undefined,
  defaultOpen: boolean,
  pin: (pinned: boolean) => void,
) {
  const seeded = useRef(false);
  useLayoutEffect(() => {
    if (!active) return;
    if (open !== undefined) pin(open);
    else if (!seeded.current && defaultOpen) pin(true);
    seeded.current = true;
    // Só reage à entrada no modo e à mudança do `open` do app.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [active, open]);
}

// Informa o modo da `start` ao shell, para o botão da AppBar saber qual estado
// alterna; ao desmontar, limpa.
function useReportStartMode(
  setStartMode: ((mode: DrawerMode | null) => void) | undefined,
  location: DrawerLocation,
  mode: DrawerMode,
) {
  useEffect(() => {
    if (!setStartMode || location !== "start") return;
    setStartMode(mode);
    return () => setStartMode(null);
  }, [setStartMode, location, mode]);
}

// A `start` fixa no desktop sobe acima do fundo da `end` aberta com
// `backdrop="content"`: o fundo, que cobre a tela, fica só sobre o conteúdo.
function aboveEndBackdrop(
  shell: ReturnType<typeof useAppShell>,
  location: DrawerLocation,
): { "data-above-backdrop": ""; className: string } | null {
  const above =
    shell !== null &&
    location === "start" &&
    !shell.isMobile &&
    shell.endOpen &&
    shell.endBackdrop === "content";
  return above ? { "data-above-backdrop": "", className: "relative z-51" } : null;
}

// A `end` temporária registra no shell o fundo dela, que a `start` lê para
// subir acima dele; desmontada ou fora da temporária, volta ao padrão.
function useReportEndBackdrop(
  setEndBackdrop: ((backdrop: DrawerBackdrop) => void) | undefined,
  location: DrawerLocation,
  mode: DrawerMode,
  backdrop: DrawerBackdrop,
) {
  useEffect(() => {
    if (!setEndBackdrop || location !== "end" || mode !== "temporary") return;
    setEndBackdrop(backdrop);
    return () => setEndBackdrop("screen");
  }, [setEndBackdrop, location, mode, backdrop]);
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
