import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import {
  AppShellContext,
  AppShellTogglesContext,
  useAppShellBase,
  type AppShellBase,
  type AppShellToggles,
  type AppShellBarVariant,
  type AppShellScroll,
  type AppShellState,
  type AppShellVariant,
} from "./app-shell-context";
import type { DrawerBackdrop } from "../drawer/drawer";
import type { NavConfig, NavItemPropsFn } from "../nav/nav";
import { useNavActive } from "../nav/use-nav-active";
import { useShellMain } from "./use-shell-main";
import type { KitBreakpoint } from "../../../lib/breakpoints";
import { observeResize, useElementMeasure } from "../../../lib/resize-store";
import {
  BOTTOM_NAV_INSET,
  ShellRegionContext,
  usePublishShellGeometry,
} from "../../../lib/shell-geometry";
import { useBreakpoint } from "../../../lib/use-display";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { normalizePath } from "../../../lib/active-path";
import { useCurrentPath } from "../../../lib/current-path";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/**
 * As partes do AppShell, para `classNames`: a caixa de cada região
 * (`appBar`, `banner`, `start`, `end`, `footer` e `mobileNav`), o `main` (o conteúdo,
 * a única região que rola) e o `skipLink` ("Pular para o conteúdo").
 */
export const appShellParts = [
  "appBar",
  "banner",
  "start",
  "end",
  "main",
  "footer",
  "mobileNav",
  "skipLink",
] as const;
export type AppShellPart = (typeof appShellParts)[number];

/** Os atributos `data-*` estáveis do AppShell (`StateAttribute`), na raiz. */
export const appShellStates = [
  {
    part: "root",
    attr: "data-scroll",
    values: ["main", "document"],
    when: 'Quem rola agora: `document` só no celular com `scroll="document"`.',
  },
  {
    part: "root",
    attr: "data-layout",
    values: ["appBarFirst", "drawerFirst"],
    when: "A ordem das regiões (`layout`).",
  },
  {
    part: "root",
    attr: "data-variant",
    values: ["flat", "inset"],
    when: "O acabamento em vigor: `inset` só no desktop; abaixo do `mobileBreakpoint`, sempre `flat`.",
  },
  {
    part: "appBar",
    attr: "data-app-bar-variant",
    values: ["docked", "floating", "inset", "plain"],
    when: "A variante resolvida da `AppBar` do kit na região (registrada por ela, depois de hidratar); sem `AppBar` do kit, ausente.",
  },
] as const satisfies readonly StateAttribute<AppShellPart>[];

export type { AppShellScroll };

/**
 * Ordem das regiões: `appBarFirst` põe a app bar e o footer na largura toda,
 * com as drawers entre eles; `drawerFirst` põe as drawers na altura toda, com
 * a app bar, o `main` e o footer na coluna do meio.
 */
export type AppShellLayout = "appBarFirst" | "drawerFirst";

export interface AppShellProps extends Omit<ComponentProps<"div">, "children">, KitCommonProps {
  /** A barra do topo (a `AppBar`). */
  appBar?: ReactNode;
  /**
   * Faixa sob a `AppBar`, na largura dela: aviso global (sem conexão,
   * manutenção). Fica na região da barra, presa com ela quando o documento
   * rola, e só existe com conteúdo. Quem anuncia é o conteúdo (o `Alert`
   * `warning` já é `role="alert"`); a caixa não é região viva.
   *
   * No `inset`, o banner é um painel com borda e raio, com o mesmo respiro da
   * barra (4px abaixo dela). Sob uma `AppBar` `floating`, acompanha a pílula
   * (margens laterais, 8px abaixo dela, borda e raio); a variante vem do
   * registro da própria `AppBar`, então no HTML do servidor o ajuste entra só
   * ao hidratar. Cada classe cede ao `classNames.banner` (`"mt-0"` tira o
   * respiro).
   *
   * @example
   * <AppShell banner={online ? null : <Alert tone="warning" density="compact" rounded="none" title="Você está sem conexão." />} />
   */
  banner?: ReactNode;
  /**
   * A drawer do início (a `Drawer` com a navegação). No celular, a `Drawer`
   * `location="start"` vira temporária e abre pelo botão da `AppBar`.
   */
  start?: ReactNode;
  /**
   * A drawer do fim (detalhes, filtros). No celular, a `Drawer`
   * `location="end"` vira temporária e abre por `setEndOpen(true)`
   * (`useAppShell()`), por exemplo do `endButton` da `AppBar`; no desktop,
   * a de `mode="temporary"` abre pelo mesmo estado.
   */
  end?: ReactNode;
  /** A navegação do celular (a `BottomNav`); só aparece abaixo do `mobileBreakpoint`. */
  mobileNav?: ReactNode;
  /**
   * A config da navegação, uma vez só: a `Drawer` `start` (sem `children`) e
   * a `BottomNav` sem `nav` própria a leem daqui. Uma `nav` escrita na peça
   * vence.
   */
  nav?: NavConfig;
  /**
   * Props do elemento interativo de cada item da `nav` (o link, o botão do
   * grupo ou da ação), para a `Drawer` e a `BottomNav` que leem a `nav`
   * daqui: pré-carregar a rota no hover, marcar para teste. Um `itemProps`
   * escrito na peça vence. Ver `NavItemPropsFn`.
   *
   * @example
   * <AppShell nav={nav} navItemProps={(item) => ({ onPointerEnter: () => preload(item.id) })} />
   */
  navItemProps?: NavItemPropsFn;
  /**
   * `id` do item da página aberta. Sem ele, vale o item da `nav` cujo `href`
   * casa o `currentPath` do `KitProvider`.
   */
  activeId?: string;
  /** O rodapé (barra de status). */
  footer?: ReactNode;
  /** Ordem das regiões. Padrão: `appBarFirst`. */
  layout?: AppShellLayout;
  /**
   * Acabamento: `flat` cola as regiões, separadas por filetes; `inset` faz
   * da barra, das drawers e do `main` painéis com borda e raio, a 8px um do
   * outro, sobre um fundo neutro. Abaixo do `mobileBreakpoint`, `inset` vale
   * como `flat`. Padrão: `flat`.
   */
  variant?: AppShellVariant;
  /**
   * Abaixo deste breakpoint, a tela é de celular. Padrão: o `display.mobileBreakpoint`
   * do `KitProvider` (`md`, 768px). A prop vale só para a casca: o `Dialog`
   * (sheet), o `Sidebar` e o `useDisplay` seguem o `display.mobileBreakpoint`
   * do `KitProvider`.
   */
  mobileBreakpoint?: KitBreakpoint;
  /**
   * Quem rola abaixo do `mobileBreakpoint`. `main` (padrão): a raiz fica na
   * altura da tela e só o `main` rola. `document`: a raiz cresce com o
   * conteúdo e o documento rola, para a barra de endereço do navegador
   * recolher; a região `appBar` fica presa no topo (`sticky`) e a folga da
   * `mobileNav` segue na raiz. No desktop nada muda: só o `main` rola.
   */
  scroll?: AppShellScroll;
  /**
   * Chave da página aberta: quando muda (depois da montagem), o conteúdo volta
   * ao topo (o `main`, ou o documento com `scroll="document"` no celular); no
   * voltar e no avançar do navegador, à posição guardada (`restoreScroll`).
   * Padrão: o caminho do `currentPath` do `KitProvider`, sem `?query` nem
   * `#hash` (paginar, filtrar ou ir a uma âncora não rola; o `currentPath`
   * chegar depois de `undefined` também não). Para rolar por query, passe um
   * `scrollKey` próprio; `null` desliga a rolagem.
   */
  scrollKey?: string | number | null;
  /**
   * Ao voltar ou avançar no histórico do navegador para uma página já vista, o
   * `main` volta à posição em que estava, guardada por `scrollKey`; numa
   * navegação nova, vai ao topo. Com o documento rolando (`scroll="document"`
   * no celular), o voltar e o avançar ficam com o navegador ou o roteador, e só
   * a navegação nova vai ao topo. `false`: toda troca de `scrollKey` vai ao
   * topo, como antes. `scrollKey={null}` segue desligando tudo. A troca é
   * sempre instantânea (ignora o `scroll-behavior: smooth` do app) e feita uma
   * vez: se o conteúdo chega depois e é mais curto naquele instante, a posição
   * fica limitada ao fim dele. As posições vivem enquanto a casca vive: um
   * `AppShell` remontado a cada página perde a restauração. Aceita padrão pelo
   * `KitDefaults` (chave `AppShell`).
   *
   * @default true
   */
  restoreScroll?: boolean;
  /**
   * Classes extras da raiz. A raiz reserva embaixo a folga da `mobileNav`
   * com `pb-(--shell-bottom-inset)`: um `p-*` ou `pb-*` aqui substitui essa
   * folga.
   */
  className?: string;
  /**
   * Classes por parte (`appShellParts`); somam às do kit.
   * `classNames.mobileNav` vai na caixa fixa no pé da tela que envolve a
   * `mobileNav`: serve para posição e `z-index` (a `BottomNav` já é `fixed`).
   */
  classNames?: ClassNames<AppShellPart>;
  /** A página aberta, no `main`. */
  children?: ReactNode;
}

const INSET_VAR = "--shell-bottom-inset";
const MAIN_HEIGHT_VAR = "--shell-main-height";
// Distâncias que o `sticky` de dentro do conteúdo soma às bordas do contêiner
// que rola. Com o `main` rolando, `0px`: ele já começa abaixo da app bar e
// termina acima da `mobileNav`. Com o documento rolando, a app bar presa e a
// `mobileNav` fixa cobrem as bordas da tela, e os valores são as alturas delas.
const STICKY_TOP_VAR = "--shell-sticky-top";
const STICKY_BOTTOM_VAR = "--shell-sticky-bottom";

/**
 * Grava no `main` a altura visível dele em `--shell-main-height` e a atualiza
 * quando ele muda de tamanho. Com o `main` rolando, é o `clientHeight` dele;
 * com o documento rolando, é a tela menos a app bar presa e a folga da
 * `mobileNav`, em CSS (`100dvh` acompanha a barra de endereço). Vai direto no
 * DOM: o React não controla o `style` do `main`, e a medida não re-renderiza.
 */
function useMainHeight(main: HTMLElement | null, documentScroll: boolean) {
  useLayoutEffect(() => {
    if (!main) return;
    if (documentScroll) {
      main.style.setProperty(
        MAIN_HEIGHT_VAR,
        `calc(100dvh - var(${STICKY_TOP_VAR}) - var(${STICKY_BOTTOM_VAR}))`,
      );
      return;
    }
    const measure = () => main.style.setProperty(MAIN_HEIGHT_VAR, `${main.clientHeight}px`);
    measure();
    return observeResize(main, measure);
  }, [main, documentScroll]);
}

/**
 * O registro das `AppBar` da região da barra, por `id` (o `useId` de cada
 * uma): a que sai tira só o próprio registro. Com duas à vista ao mesmo
 * tempo, vale a última registrada (a montada por último ou a que trocou de
 * variante por último); sem nenhuma, `null`. Devolve o par do
 * `AppShellState` (`appBarVariant`, `setAppBarVariant`), estável enquanto a
 * variante em vigor não muda.
 */
function useBarVariantRegistry(): Pick<AppShellState, "appBarVariant" | "setAppBarVariant"> {
  const [entries, setEntries] = useState<ReadonlyArray<readonly [string, AppShellBarVariant]>>([]);
  const register = useCallback((id: string, variant: AppShellBarVariant | null) => {
    setEntries((current) => {
      const others = current.filter(([key]) => key !== id);
      return variant === null ? others : [...others, [id, variant] as const];
    });
  }, []);
  const appBarVariant = entries[entries.length - 1]?.[1] ?? null;
  return useMemo(() => ({ appBarVariant, setAppBarVariant: register }), [appBarVariant, register]);
}

const measureOffsetHeight = (element: Element) => (element as HTMLElement).offsetHeight;

/** Altura do elemento (`offsetHeight`), medida só com `enabled`; senão `0`. */
function useElementHeight(element: HTMLElement | null, enabled: boolean): number {
  const height = useElementMeasure(enabled ? element : null, measureOffsetHeight, 0);
  return enabled && element ? height : 0;
}

// Abaixo de uma `AppBar` `floating` (fora do `inset`), o banner acompanha a
// pílula: as mesmas margens laterais (com a área segura), um respiro de 8px e
// borda com raio, em vez de uma faixa de ponta a ponta sob a barra solta. Pelo
// `cn`, cada classe cede ao `classNames.banner`.
const floatingBannerClass =
  "mt-2 ml-[calc(--spacing(2)+env(safe-area-inset-left,0px))] mr-[calc(--spacing(2)+env(safe-area-inset-right,0px))] overflow-hidden rounded-xl border border-border";

// As áreas do grid por ordem das regiões: colunas início, meio e fim; linhas
// topo, conteúdo e rodapé. Região sem conteúdo deixa a faixa com largura ou
// altura zero.
const layoutClass: Record<AppShellLayout, string> = {
  appBarFirst: "[grid-template-areas:'bar_bar_bar'_'start_main_end'_'footer_footer_footer']",
  drawerFirst: "[grid-template-areas:'start_bar_end'_'start_main_end'_'start_footer_end']",
};

/**
 * Casca do app por regiões: `appBar`, `start`, `end`, `footer`, `mobileNav`
 * e o conteúdo (`children`) no `main#conteudo`, com o link "Pular para o
 * conteúdo" antes de tudo. A raiz ocupa a altura da tela (`h-dvh`) e só o
 * `main` rola; por isso ele entra na ordem do Tab (`tabIndex=0`), para rolar
 * pelo teclado mesmo numa página sem nada focável, e o link de pular também
 * leva o foco a ele.
 *
 * O shell guarda o estado das drawers `start` e `end` e o entrega por
 * contexto (`useAppShell()`): no celular as `Drawer` `start` e `end` viram
 * temporárias, a `AppBar` mostra o botão que abre a `start` e a `BottomNav`
 * ganha o "Mais"; no desktop, a `start` guarda um estado por modo (o rail
 * fixo em `railPinned`, a permanente escondida em `startHidden`, a temporária
 * aberta em `open`), que o botão da `AppBar` com `menuButton="always"`
 * alterna. Abaixo do
 * `mobileBreakpoint` (padrão `md`, 768px) a `mobileNav` aparece e a raiz
 * expõe a altura dela em `--shell-bottom-inset` (`0px` sem ela), que a raiz
 * reserva embaixo: o grid inteiro, rodapé incluído, termina acima da
 * navegação.
 * Voltar ao desktop fecha as drawers temporárias. No SSR, antes de hidratar,
 * não há `matchMedia`: `isMobile` é `false` (o layout do desktop, com a
 * drawer permanente) até o cliente ler a largura.
 *
 * O `main` expõe a própria altura visível em `--shell-main-height` (medida no
 * cliente; antes disso a variável não existe), para quem fica preso dentro
 * dele limitar a altura ao `main` e não à tela: o `SplitLayout` com `sticky`
 * usa `var(--shell-main-height, 100dvh)`.
 *
 * Com `scroll="document"`, abaixo do `mobileBreakpoint` quem rola é o
 * documento: a raiz vira `min-h-dvh`, a região `appBar` fica `sticky` no topo
 * e `--shell-main-height` passa a ser a tela menos a app bar e a folga da
 * `mobileNav`. A raiz expõe `--shell-sticky-top` (altura da app bar presa) e
 * `--shell-sticky-bottom` (a folga da `mobileNav`), `0px` quando o `main`
 * rola: o cabeçalho preso da `Page`, a `SaveBar`, o rodapé da `DataTable` e o
 * `SplitLayout` os somam ao próprio `sticky`.
 *
 * A casca publica a geometria da página no `<html>`: `--shell-top` (a faixa
 * da região `appBar`) e `--shell-bottom` (o rodapé preso, só com o `main`
 * rolando, mais a folga da `mobileNav` à vista), cada uma no mínimo a área
 * segura do aparelho, que portais e o `Toaster` herdam; o `useShellGeometry()`
 * dá os mesmos números, quem rola e o `scrollToTop`. Uma casca dentro de
 * outra não publica; entre cascas irmãs vale a última montada, e desmontá-la
 * devolve a anterior.
 *
 * O `banner` é uma faixa sob a barra, dentro da mesma região: entra na faixa
 * que a casca mede (`--shell-top`) e fica presa com a barra.
 *
 * `layout`, `mobileBreakpoint`, `scroll`, `restoreScroll`, `className` e
 * `classNames` aceitam padrão pelo `KitDefaults` (chave `AppShell`).
 */
export function AppShell(allProps: AppShellProps) {
  const {
    appBar,
    banner,
    start,
    end,
    mobileNav,
    nav,
    navItemProps: ownNavItemProps,
    activeId: ownActiveId,
    footer,
    variant: ownVariant = "flat",
    layout = "appBarFirst",
    mobileBreakpoint: ownBreakpoint,
    scroll = "main",
    scrollKey,
    restoreScroll = true,
    className,
    classNames,
    style,
    children,
    ...rest
  } = useKitDefaults("AppShell", allProps);
  const { messages, display } = useKit();
  const currentPath = useCurrentPath();
  // Casca dentro de outra (há contexto de casca em volta): é uma prévia, e a
  // geometria dela não é a da tela. Só a de fora publica.
  const nested = useAppShellBase() !== null;
  // A prop vence o `KitDefaults`, que vence o breakpoint do `KitProvider`.
  const mobileBreakpoint = ownBreakpoint ?? display.mobileBreakpoint;
  // Os próprios `nav` e `activeId` da casca: o `useNavActive` não lê o shell
  // aqui (o contexto é o de fora), só resolve pelo `currentPath`.
  const { activeId } = useNavActive(nav, ownActiveId, { useShellNav: false });
  // O `navItemProps` entra no contexto por uma função estável que chama a última
  // escrita: uma função nova a cada render não invalida o contexto.
  // Gravada no render (não num efeito): Drawer e BottomNav chamam o `itemProps`
  // no render deles, e um efeito os deixaria um render atrasados.
  const navItemPropsRef = useRef(ownNavItemProps);
  navItemPropsRef.current = ownNavItemProps;
  const stableNavItemProps = useCallback<NavItemPropsFn>(
    (item, state) => navItemPropsRef.current?.(item, state),
    [],
  );
  const navItemProps = ownNavItemProps === undefined ? undefined : stableNavItemProps;
  // No servidor a consulta "casa": o HTML sai com o layout do desktop.
  const isMobile = !useBreakpoint(mobileBreakpoint);
  // O documento só rola no celular: no desktop, o `main` segue o scroller.
  const documentScroll = isMobile && scroll === "document";
  const scrollMode: AppShellScroll = documentScroll ? "document" : "main";
  const { mainRef, mainElement, setMain } = useShellMain(
    scrollKey === undefined && currentPath !== undefined ? normalizePath(currentPath) : scrollKey,
    documentScroll,
    restoreScroll,
  );
  const [appBarElement, setAppBarElement] = useState<HTMLElement | null>(null);
  const [footerElement, setFooterElement] = useState<HTMLElement | null>(null);
  useMainHeight(mainElement, documentScroll);
  const appBarHeight = useElementHeight(appBarElement, documentScroll);
  const [open, setOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  // A navegação `start` no desktop: um estado por modo, para a troca de breakpoint
  // não levar o sentido de um para o outro.
  const [railPinned, setRailPinned] = useState(false);
  const [startHidden, setStartHidden] = useState(false);
  const [startMode, setStartMode] = useState<AppShellState["startMode"]>(null);
  const [endBackdrop, setEndBackdrop] = useState<DrawerBackdrop>("screen");
  const barRegistry = useBarVariantRegistry();
  const { appBarVariant } = barRegistry;
  const [wasMobile, setWasMobile] = useState(isMobile);
  // Trocou de lado do breakpoint (ajuste de estado no render). Saindo do celular,
  // as temporárias fecham. Nas duas direções a `end` fecha: um `endButton`
  // clicado no desktop não abre a temporária sozinho ao entrar no celular.
  if (wasMobile !== isMobile) {
    setWasMobile(isMobile);
    if (!isMobile) setOpen(false);
    setEndOpen(false);
  }
  const hasBar = hasContent(appBar);
  const hasBanner = hasContent(banner);
  const hasStart = hasContent(start);
  const hasEnd = hasContent(end);
  // `inset` só existe no desktop: no celular a tela inteira é da página.
  const variant: AppShellVariant = isMobile ? "flat" : ownVariant;
  const inset = variant === "inset";
  // O que abre e fecha fica num contexto próprio: o clique num link da drawer
  // (`setOpen(false)`) renderiza de novo só a `Drawer` e os botões que a abrem,
  // não a `AppBar`, a `BottomNav` e tudo que lê a casca.
  const toggles = useMemo<AppShellToggles>(
    () => ({
      open,
      setOpen,
      endOpen,
      setEndOpen,
      railPinned,
      setRailPinned,
      startHidden,
      setStartHidden,
    }),
    [open, endOpen, railPinned, startHidden],
  );
  const shell = useMemo<AppShellBase>(
    () => ({
      isMobile,
      mobileBreakpoint,
      hasStart,
      variant,
      startMode,
      setStartMode,
      ...barRegistry,
      hasEnd,
      endBackdrop,
      setEndBackdrop,
      nav,
      navItemProps,
      activeId,
      scroll: scrollMode,
      mainRef,
    }),
    [
      scrollMode,
      mainRef,
      isMobile,
      mobileBreakpoint,
      hasStart,
      variant,
      startMode,
      barRegistry,
      hasEnd,
      endBackdrop,
      nav,
      navItemProps,
      activeId,
    ],
  );
  const showMobileNav = isMobile && hasContent(mobileNav);
  const bottomInset = showMobileNav ? BOTTOM_NAV_INSET : "0px";
  usePublishShellGeometry({
    enabled: !nested,
    scrollMode,
    main: mainElement,
    appBar: appBarElement,
    footer: footerElement,
    mobileNavVisible: showMobileNav,
  });
  const rootStyle = {
    ...style,
    [INSET_VAR]: bottomInset,
    [STICKY_TOP_VAR]: documentScroll ? `${appBarHeight}px` : "0px",
    [STICKY_BOTTOM_VAR]: documentScroll ? bottomInset : "0px",
  } as CSSProperties;

  return (
    // A casca dentro de uma região de outra não herda a região de fora: as
    // regiões abaixo a redefinem, e o resto da casca fica sem região.
    <ShellRegionContext.Provider value={null}>
      <AppShellContext.Provider value={shell}>
        <AppShellTogglesContext.Provider value={toggles}>
          <div
            {...rest}
            data-slot="app-shell"
            data-layout={layout}
            data-variant={variant}
            data-scroll={scrollMode}
            style={rootStyle}
            className={cn(
              // A folga da `mobileNav` fica na raiz: o grid inteiro, rodapé
              // incluído, termina acima da navegação fixa.
              "grid w-full grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[auto_minmax(0,1fr)_auto] bg-background pb-[max(var(--shell-bottom-inset),env(safe-area-inset-bottom,0px))]",
              // Com o documento rolando, a raiz cresce com o conteúdo (no mínimo a
              // tela); senão fica na altura da tela e só o `main` rola.
              documentScroll ? "min-h-dvh" : "h-dvh overflow-hidden",
              // `inset` só chega aqui no desktop, onde a folga é `0px`: o `p-1`
              // (com o `p-1` de cada região, 8px na borda e entre painéis) vem
              // depois e a substitui. Sem `gap`: a região ausente não deixa vão.
              inset && "bg-sidebar p-1",
              layoutClass[layout],
              className,
            )}
          >
            <a
              data-slot="app-shell-skip-link"
              href="#conteudo"
              className={cn(
                "sr-only z-50 rounded-md bg-background px-3 py-2 text-ui focus:not-sr-only focus:fixed focus:top-[max(--spacing(2),env(safe-area-inset-top,0px))] ltr:focus:left-[max(--spacing(2),env(safe-area-inset-left,0px))] rtl:focus:right-[max(--spacing(2),env(safe-area-inset-right,0px))] focus:focus-outline",
                classNames?.skipLink,
              )}
            >
              {messages.skipToContent}
            </a>
            {(hasBar || hasBanner) && (
              <div
                data-slot="app-shell-app-bar"
                data-app-bar-variant={(hasBar && appBarVariant) || undefined}
                ref={setAppBarElement}
                className={cn(
                  "min-w-0 [grid-area:bar]",
                  // Com o documento rolando, a barra fica presa no topo da tela,
                  // acima do que é `sticky` no conteúdo (`z-10`) e abaixo da
                  // `mobileNav` (`z-30`).
                  documentScroll && "sticky top-0 z-20",
                  inset && "p-1",
                  classNames?.appBar,
                )}
              >
                {hasBar && (
                  <ShellRegionContext.Provider value="appBar">{appBar}</ShellRegionContext.Provider>
                )}
                {hasBanner && (
                  <div
                    data-slot="app-shell-banner"
                    className={cn(
                      "min-w-0",
                      // No `inset` a barra é um painel: o banner ganha borda e raio
                      // próprios e um respiro da barra (o raio corta o `Alert` de dentro).
                      // Sem barra, o `p-1` da região já faz o respiro.
                      inset && "overflow-hidden rounded-xl border border-border",
                      inset && hasBar && "mt-1",
                      !inset && hasBar && appBarVariant === "floating" && floatingBannerClass,
                      classNames?.banner,
                    )}
                  >
                    {banner}
                  </div>
                )}
              </div>
            )}
            {/* `empty:p-0`: a região sem nada no grid (a permanente escondida, a
            temporária fechada) não deixa a faixa de 8px do `inset`. */}
            {hasStart && (
              <div
                data-slot="app-shell-start"
                className={cn(
                  "min-h-0 [grid-area:start]",
                  inset && "p-1 empty:p-0",
                  classNames?.start,
                )}
              >
                {start}
              </div>
            )}
            {/* Único container que rola: entra na ordem do Tab (`tabIndex=0`) para
            rolar pelo teclado mesmo numa página sem nada focável (Safari).
            Com o documento rolando, o `main` não rola: sai da ordem do Tab
            (`tabIndex=-1`), mas o link de pular ainda leva o foco a ele. */}
            <main
              data-slot="app-shell-main"
              ref={setMain}
              id="conteudo"
              tabIndex={documentScroll ? -1 : 0}
              className={cn(
                "flex min-h-0 min-w-0 flex-col outline-none focus-visible:focus-outline-inset [grid-area:main]",
                // `relative`: o `main` contém o que é posicionado (o `sr-only` é
                // `absolute`). Sem isso, um texto de leitor de tela no fim da página
                // escapa do `main` que rola e estica o documento, com uma segunda
                // barra de rolagem que só leva a espaço vazio.
                // `isolate`: o que é preso ou fixo na página (`z-*`) compete só
                // dentro dela, e o fundo do `SearchField` cobre tudo.
                "relative isolate",
                !documentScroll && "overflow-auto",
                // A ida a `#conteudo` (link de pular) para abaixo da app bar presa;
                // `0px` quando o `main` rola.
                "scroll-mt-(--shell-sticky-top)",
                inset && "m-1 rounded-xl border border-border bg-background",
                classNames?.main,
              )}
            >
              {children}
            </main>
            {hasEnd && (
              <div
                data-slot="app-shell-end"
                className={cn("min-h-0 [grid-area:end]", inset && "p-1 empty:p-0", classNames?.end)}
              >
                {end}
              </div>
            )}
            {hasContent(footer) && (
              <div
                data-slot="app-shell-footer"
                ref={setFooterElement}
                className={cn(
                  "min-w-0 [grid-area:footer]",
                  inset && "p-1 text-meta text-muted-foreground",
                  classNames?.footer,
                )}
              >
                <ShellRegionContext.Provider value="footer">{footer}</ShellRegionContext.Provider>
              </div>
            )}
            {showMobileNav && (
              // Caixa fixa no pé da tela, fora do grid: a navegação fica por cima
              // do conteúdo, que reserva a folga embaixo. A `BottomNav` também é
              // fixa; a caixa segue fixa para valer com uma `mobileNav` qualquer e
              // para `classNames.mobileNav` mover a posição e o `z-index`.
              <div
                data-slot="app-shell-mobile-nav"
                className={cn(
                  "fixed inset-x-0 bottom-0 z-30 pb-[env(safe-area-inset-bottom,0px)] pl-[env(safe-area-inset-left,0px)] pr-[env(safe-area-inset-right,0px)]",
                  classNames?.mobileNav,
                )}
              >
                <ShellRegionContext.Provider value="mobileNav">
                  {mobileNav}
                </ShellRegionContext.Provider>
              </div>
            )}
          </div>
        </AppShellTogglesContext.Provider>
      </AppShellContext.Provider>
    </ShellRegionContext.Provider>
  );
}
