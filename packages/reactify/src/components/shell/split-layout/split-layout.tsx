import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useMemo,
  useRef,
  useLayoutEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import type { KitBreakpoint } from "../../../lib/breakpoints";
import { resolveCssLength } from "../../../lib/css-length";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import {
  useKitDefaults,
  type ContainerScopeProps,
  type KitCommonProps,
} from "../../../lib/kit-defaults";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { observeResize } from "../../../lib/resize-store";
import { ResponsiveScopeProvider, useScopeElement } from "../../../lib/responsive-scope";
import { useElementSize } from "../../../lib/use-container-display";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";

/** Lado que fica preso ao rolar: `start` é o conteúdo; `end`, a lateral. */
export type SplitLayoutSticky = "start" | "end";

/** Lado em que a lateral aparece: `start` antes do conteúdo, `end` depois. */
export type SplitLayoutAsideSide = "start" | "end";

/**
 * As partes internas do `SplitLayout`, para `classNames`: `main` (o conteúdo),
 * `aside` (a lateral) e, com `resizable` ou `collapsible`, `handle` (a divisa
 * entre os painéis), `separator` (a alça que redimensiona) e `toggle` (o botão
 * que recolhe e mostra a lateral).
 */
export const splitLayoutParts = ["main", "aside", "handle", "separator", "toggle"] as const;

export type SplitLayoutPart = (typeof splitLayoutParts)[number];

export interface SplitLayoutProps
  extends Omit<ComponentProps<"div">, "children">, KitCommonProps, ContainerScopeProps {
  /** Coluna lateral: detalhes, metadados, resumo do pedido. */
  aside: ReactNode;
  /** Nome acessível da coluna lateral ("Resumo do pedido"). */
  asideLabel?: string;
  /**
   * Largura da lateral. Dois formatos:
   * - só número (`"80"`): token de espaçamento do tema (80 × `--spacing` = 20rem);
   * - valor CSS (`"18rem"`, `"30%"`, `"var(--aside-w)"`, `"calc(...)"`): usado como veio.
   * Qualquer outra coisa lança erro. Padrão: `"80"` (20rem).
   */
  asideWidth?: string;
  /**
   * Lado da lateral a partir do breakpoint `stackBelow`. `end` (padrão) a põe
   * depois do conteúdo; `start`, antes. Só o visual muda: no DOM (ordem de
   * leitura e do Tab) o conteúdo vem sempre primeiro, e empilhado ele fica
   * antes da lateral.
   */
  asideSide?: SplitLayoutAsideSide;
  /**
   * Breakpoint a partir do qual as colunas ficam lado a lado; abaixo dele empilham
   * (`sm` 640px, `md` 768px, `lg` 1024px, `xl` 1280px). Padrão: `lg`. O
   * `sticky` e o `fill` só agem a partir dele.
   */
  stackBelow?: KitBreakpoint;
  /**
   * Ocupa a altura do contêiner (que precisa ter altura definida). A partir do
   * breakpoint `stackBelow`, cada painel rola por conta própria e o `sticky` é
   * ignorado; abaixo dele empilha e a página rola. Painel que rola por dentro
   * entra na ordem do Tab, para rolar pelas setas.
   */
  fill?: boolean;
  /**
   * Nome do conteúdo principal quando ele rola por dentro (preso com
   * `sticky="start"` ou com `fill`): aí ele recebe o Tab e vira uma região com
   * este nome. Padrão: a mensagem `splitLayoutMain` do kit ("Conteúdo principal").
   */
  mainLabel?: string;
  /**
   * Lado que acompanha a rolagem da página e fica à vista. `end` prende a
   * lateral; `start`, o conteúdo. Vale só a partir do breakpoint `stackBelow`
   * (`lg`, 1024px, por padrão): abaixo dele as colunas empilham e nada fica
   * preso. Um lado preso mais alto que a vista (o `main` do `AppShell`, pela
   * variável `--shell-main-height`; fora dele, a tela) rola por dentro; só então ele
   * entra na ordem do Tab, para rolar pelo teclado (empilhado ou cabendo na
   * tela, não para o Tab).
   */
  sticky?: SplitLayoutSticky;
  /**
   * Distância do topo da tela em que o lado preso para. Dois formatos:
   * - só número (`"4"`, `"1.5"`): token de espaçamento do tema (4 × `--spacing`);
   * - valor CSS (`"4rem"`, `"64px"`, `"var(--header-h)"`, `"calc(...)"`, `"env(...)"`): usado como veio;
   *   a função é uma chamada só, com os parênteses balanceados.
   * Qualquer outra coisa lança erro. Padrão: 4 × `--spacing` somados à altura do
   * cabeçalho preso da `Page` (`--page-header-height`, `0` fora dela ou sem
   * `stickyHeader`): a lateral para abaixo dele, não por baixo. Um valor
   * explícito é usado como veio, sem somar o cabeçalho.
   */
  stickyOffset?: string;
  /**
   * Liga a alça entre os painéis: arrastar muda a largura da lateral. A alça é
   * um separador focável (← e → mudam a largura, Home e End vão aos limites,
   * duplo clique volta ao padrão) e só aparece com os painéis lado a lado (a
   * partir do `stackBelow`); empilhado, não há o que redimensionar. A largura
   * fica entre `asideMinSize` e `asideMaxSize`. Padrão: `false`.
   *
   * @example
   * <SplitLayout resizable storageKey="pedidos-detalhe" aside={<OrderDetail />}>…</SplitLayout>
   */
  resizable?: boolean;
  /** A largura da lateral em px (controlada), com `resizable`. */
  asideSize?: number;
  /**
   * A largura inicial da lateral em px (não controlada), com `resizable`. Sem
   * ela, vale o `asideWidth` até a pessoa arrastar.
   */
  defaultAsideSize?: number;
  /** Chamado com a largura nova da lateral, em px, a cada mudança. */
  onAsideSizeChange?: (size: number) => void;
  /** A menor largura da lateral ao redimensionar, em px. Padrão: `200`. */
  asideMinSize?: number;
  /** A maior largura da lateral ao redimensionar, em px. Padrão: 60% da largura do `SplitLayout`. */
  asideMaxSize?: number;
  /**
   * A lateral abre e fecha: um botão na divisa a recolhe e a mostra de novo, e
   * o conteúdo de dentro faz o mesmo pelo `useSplitLayout()`, sem estado no
   * app. Recolhida, o conteúdo ocupa a largura toda. Só vale com os painéis
   * lado a lado: empilhada, a lateral segue à vista. Padrão: `false`.
   */
  collapsible?: boolean;
  /** Lateral recolhida (controlado), com `collapsible`. */
  collapsed?: boolean;
  /** Começa recolhida (não controlado). Padrão: `false`. */
  defaultCollapsed?: boolean;
  /** Chamado quando a lateral é recolhida ou mostrada. */
  onCollapsedChange?: (collapsed: boolean) => void;
  /**
   * Lembra a largura e o recolhido entre visitas: o kit grava esta chave no
   * `localStorage` e a lê ao montar (no modo não controlado). Sem
   * `localStorage` (servidor, modo privado), não lembra.
   */
  storageKey?: string;
  /**
   * Classes extras do contêiner das duas colunas. Para sobrescrever uma classe
   * responsiva do kit (`lg:gap-8`), use o mesmo prefixo de breakpoint.
   */
  className?: string;
  /** Classes extras de cada parte: `main` (o conteúdo) e `aside` (a lateral). */
  classNames?: ClassNames<SplitLayoutPart>;
  /** Conteúdo principal: antes da lateral no DOM e, empilhado, acima dela. */
  children: ReactNode;
}

// Padrão do offset: respiro de 4 × `--spacing` abaixo do cabeçalho preso da `Page`
// (a variável é publicada pela `Page` com `stickyHeader`; sem ela, vale `0px`).
const DEFAULT_OFFSET = "calc(var(--page-header-height, 0px) + var(--spacing) * 4)";
const DEFAULT_ASIDE_WIDTH = "80";
const DEFAULT_STACK_BELOW: KitBreakpoint = "lg";
const OFFSET_VAR = "--split-sticky-offset";
const WIDTH_VAR = "--split-aside-width";

/** Folga de 1px na medida: arredondamento de subpixel não conta como estouro. */
const OVERFLOW_TOLERANCE_PX = 1;

/**
 * Se o lado rola por dentro (conteúdo mais alto que a vista). Mede ao montar e
 * quando o lado ou um filho direto muda de tamanho: abaixo do breakpoint o lado não
 * tem altura máxima e nunca rola.
 */
function useScrollsBlock(element: HTMLElement | null): boolean {
  const [scrolls, setScrolls] = useState(false);
  useLayoutEffect(() => {
    if (!element) return;
    const measure = () =>
      setScrolls(element.scrollHeight > element.clientHeight + OVERFLOW_TOLERANCE_PX);
    measure();
    const unsubscribe = [element, ...element.children].map((target) =>
      observeResize(target, measure),
    );
    return () => unsubscribe.forEach((undo) => undo());
  }, [element]);
  return scrolls;
}

// Classes por breakpoint, em tabela literal: o Tailwind só gera o que está escrito
// inteiro no fonte. A largura chega pela variável `--split-aside-width`.
const columnsClass = {
  sm: {
    end: "sm:grid-cols-[minmax(0,1fr)_var(--split-aside-width)] sm:gap-8",
    start: "sm:grid-cols-[var(--split-aside-width)_minmax(0,1fr)] sm:gap-8",
  },
  md: {
    end: "md:grid-cols-[minmax(0,1fr)_var(--split-aside-width)] md:gap-8",
    start: "md:grid-cols-[var(--split-aside-width)_minmax(0,1fr)] md:gap-8",
  },
  lg: {
    end: "lg:grid-cols-[minmax(0,1fr)_var(--split-aside-width)] lg:gap-8",
    start: "lg:grid-cols-[var(--split-aside-width)_minmax(0,1fr)] lg:gap-8",
  },
  xl: {
    end: "xl:grid-cols-[minmax(0,1fr)_var(--split-aside-width)] xl:gap-8",
    start: "xl:grid-cols-[var(--split-aside-width)_minmax(0,1fr)] xl:gap-8",
  },
} as const;

// A lateral antes só no visual (`order`); o DOM não muda.
const asideStartClass = {
  sm: "sm:order-first",
  md: "md:order-first",
  lg: "lg:order-first",
  xl: "xl:order-first",
} as const;

// Com `fill`, a partir do breakpoint, uma linha de altura fixa (a do contêiner) e
// cada painel rola. Abaixo dele, empilhado, a altura é a do conteúdo (a
// página rola): um `h-full` ali faria o conteúdo transbordar.
const fillRootClass = {
  sm: "sm:h-full sm:grid-rows-[minmax(0,1fr)]",
  md: "md:h-full md:grid-rows-[minmax(0,1fr)]",
  lg: "lg:h-full lg:grid-rows-[minmax(0,1fr)]",
  xl: "xl:h-full xl:grid-rows-[minmax(0,1fr)]",
} as const;

const fillPanelClass = {
  sm: "sm:min-h-0 sm:overflow-y-auto",
  md: "md:min-h-0 md:overflow-y-auto",
  lg: "lg:min-h-0 lg:overflow-y-auto",
  xl: "xl:min-h-0 xl:overflow-y-auto",
} as const;

// O lado preso rola por dentro quando é mais alto que a vista, com folga
// embaixo. A vista é o `main` do `AppShell` (`--shell-main-height`) ou, fora
// dele, a tela. Com o documento rolando (`scroll="document"` no celular), o
// topo soma a app bar presa (`--shell-sticky-top`, `0px` quando o `main` rola);
// a vista já a desconta.
const stickyClass = {
  sm: "sm:sticky sm:top-[calc(var(--shell-sticky-top,0px)+var(--split-sticky-offset))] sm:self-start sm:overflow-y-auto sm:max-h-[calc(var(--shell-main-height,100dvh)-var(--split-sticky-offset)-var(--spacing)*4)]",
  md: "md:sticky md:top-[calc(var(--shell-sticky-top,0px)+var(--split-sticky-offset))] md:self-start md:overflow-y-auto md:max-h-[calc(var(--shell-main-height,100dvh)-var(--split-sticky-offset)-var(--spacing)*4)]",
  lg: "lg:sticky lg:top-[calc(var(--shell-sticky-top,0px)+var(--split-sticky-offset))] lg:self-start lg:overflow-y-auto lg:max-h-[calc(var(--shell-main-height,100dvh)-var(--split-sticky-offset)-var(--spacing)*4)]",
  xl: "xl:sticky xl:top-[calc(var(--shell-sticky-top,0px)+var(--split-sticky-offset))] xl:self-start xl:overflow-y-auto xl:max-h-[calc(var(--shell-main-height,100dvh)-var(--split-sticky-offset)-var(--spacing)*4)]",
} as const;

// Sem campo nem link dentro, o Tab não teria onde parar no painel que rola: só
// quando rola, ele recebe o foco (`tabIndex` 0), com o contorno por dentro.
const SCROLL_FOCUS = "focus-visible:focus-outline-inset";

/** Os `data-*` de estado do `SplitLayout`, para estilo por CSS. */
export const splitLayoutStates = [
  { part: "root", attr: "data-resizable", when: "Com a alça de redimensionar (`resizable`)." },
  { part: "root", attr: "data-resizing", when: "Arraste da alça em andamento." },
  { part: "root", attr: "data-collapsed", when: "Lateral recolhida (`collapsible`)." },
] as const satisfies readonly StateAttribute<SplitLayoutPart>[];

// A divisa e o recolhido só existem com os painéis lado a lado: empilhada, a
// lateral segue à vista e não há o que redimensionar.
const handleShowClass = {
  sm: "sm:block",
  md: "md:block",
  lg: "lg:block",
  xl: "xl:block",
} as const;

const collapsedAsideClass = {
  sm: "sm:hidden",
  md: "md:hidden",
  lg: "lg:hidden",
  xl: "xl:hidden",
} as const;

const DEFAULT_MIN_SIZE = 200;
const MAX_SHARE = 0.6;
const KEY_STEP = 16;
const KEY_STEP_LARGE = 64;
// Metade do vão entre os painéis (`gap-8`, 2rem): a divisa fica no meio dele.
const HALF_GAP_PX = 16;

/** O que o `useSplitLayout()` entrega ao conteúdo de dentro. */
export interface SplitLayoutApi {
  /** A lateral pode ser recolhida (`collapsible`). */
  collapsible: boolean;
  /** A lateral está recolhida. */
  collapsed: boolean;
  /** Recolhe ou mostra a lateral. */
  setCollapsed: (collapsed: boolean) => void;
  /** Alterna entre recolhida e à vista. */
  toggle: () => void;
}

const SplitLayoutContext = createContext<SplitLayoutApi | null>(null);

/**
 * O `SplitLayout` em volta, para o conteúdo de dentro (do principal ou da
 * lateral) recolher e mostrar a lateral sem estado no app: o botão "Filtros"
 * da barra, o X do painel de detalhe. Fora de um `SplitLayout`, `null`.
 *
 * @example
 * const split = useSplitLayout();
 * <Button onClick={split?.toggle}>{split?.collapsed ? "Mostrar filtros" : "Esconder filtros"}</Button>
 */
export function useSplitLayout(): SplitLayoutApi | null {
  return useContext(SplitLayoutContext);
}

interface StoredSplit {
  size?: number;
  collapsed?: boolean;
}

function readStored(key: string | undefined): StoredSplit | null {
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { size, collapsed } = parsed as StoredSplit;
    return {
      size: typeof size === "number" && Number.isFinite(size) ? size : undefined,
      collapsed: typeof collapsed === "boolean" ? collapsed : undefined,
    };
  } catch {
    return null;
  }
}

function writeStored(key: string | undefined, value: StoredSplit): void {
  if (!key) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem `localStorage` (modo privado, cota): a largura só não é lembrada.
  }
}

/**
 * Duas colunas: conteúdo principal e uma lateral de largura configurável.
 * A partir do breakpoint `stackBelow` (`lg` por padrão) ficam lado a lado; abaixo
 * dele empilham, com a lateral depois do conteúdo. `asideWidth`, `asideSide`,
 * `stackBelow`, `stickyOffset`, `className` e `classNames` aceitam padrão pelo
 * `KitDefaults` (chave `SplitLayout`).
 *
 * Com `resizable`, uma alça entre os painéis muda a largura da lateral (mouse,
 * toque e teclado); com `collapsible`, a lateral recolhe e volta, pelo botão
 * da divisa ou pelo conteúdo de dentro (`useSplitLayout()`). `storageKey`
 * lembra os dois entre visitas.
 *
 * Cada painel é contêiner de breakpoint: o `hide` e os valores por breakpoint
 * do conteúdo seguem a largura do painel (`breakpointsOf="screen"` volta à
 * tela).
 */
export function SplitLayout(allProps: SplitLayoutProps) {
  const {
    aside,
    asideLabel,
    asideWidth = DEFAULT_ASIDE_WIDTH,
    asideSide = "end",
    stackBelow = DEFAULT_STACK_BELOW,
    fill = false,
    mainLabel,
    sticky: stickyProp,
    stickyOffset,
    resizable = false,
    asideSize,
    defaultAsideSize,
    onAsideSizeChange,
    asideMinSize = DEFAULT_MIN_SIZE,
    asideMaxSize,
    collapsible = false,
    collapsed: collapsedProp,
    defaultCollapsed = false,
    onCollapsedChange,
    storageKey,
    className,
    classNames,
    style: styleProp,
    breakpointsOf,
    children,
    ref: forwardedRef,
    ...rest
  } = useKitDefaults("SplitLayout", allProps);
  const { messages } = useKit();
  const asideId = useId();
  // Com `fill`, cada painel já rola por conta própria: o sticky não se aplica.
  const sticky = fill ? undefined : stickyProp;

  const [root, setRootElement] = useState<HTMLDivElement | null>(null);
  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      setRootElement(node);
      if (typeof forwardedRef === "function") forwardedRef(node);
      else if (forwardedRef) forwardedRef.current = node;
    },
    [forwardedRef],
  );

  // `null`: a pessoa ainda não mexeu, e a largura é a do `asideWidth`.
  const [size, setSize] = useControllableState<number | null>({
    value: asideSize,
    defaultValue: defaultAsideSize ?? null,
    onChange: (next) => {
      if (next !== null) onAsideSizeChange?.(next);
    },
    name: "SplitLayout.asideSize",
  });
  const [collapsedState, setCollapsed] = useControllableState({
    value: collapsedProp,
    defaultValue: defaultCollapsed,
    onChange: onCollapsedChange,
    name: "SplitLayout.collapsed",
  });
  const collapsed = collapsible && collapsedState;

  // O lembrado entra depois de montar (no servidor e na hidratação vale o
  // padrão) e só no modo não controlado.
  const restored = useRef(false);
  useEffect(() => {
    const stored = readStored(storageKey);
    restored.current = true;
    if (!stored) return;
    if (asideSize === undefined && stored.size !== undefined) setSize(stored.size);
    if (collapsedProp === undefined && stored.collapsed !== undefined) {
      setCollapsed(stored.collapsed);
    }
    // Só na montagem: depois, quem manda é a pessoa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!restored.current || !storageKey) return;
    writeStored(storageKey, { size: size ?? undefined, collapsed: collapsedState });
  }, [storageKey, size, collapsedState]);

  // Cada painel é o contêiner dos breakpoints do conteúdo dele.
  const [mainElement, setMainElement] = useScopeElement<HTMLDivElement>();
  const [asideElement, setAsideElement] = useScopeElement<HTMLElement>();
  const mainScrolling = sticky === "start" || fill;
  const asideScrolling = sticky === "end" || fill;
  const mainScrolls = useScrollsBlock(mainScrolling ? mainElement : null);
  const asideScrolls = useScrollsBlock(asideScrolling ? asideElement : null);
  const panelContainer = breakpointsOf !== "screen" && "@container";

  // Os limites e a largura atual, em px, para a alça: só medidos com `resizable`.
  const rootSize = useElementSize(resizable ? root : null);
  const measuredAside = useElementSize(resizable ? asideElement : null);
  const maxSize = Math.max(
    asideMinSize,
    asideMaxSize ?? (rootSize ? Math.round(rootSize.width * MAX_SHARE) : Number.MAX_SAFE_INTEGER),
  );
  const clampSize = useCallback(
    (value: number) => Math.round(Math.min(Math.max(value, asideMinSize), maxSize)),
    [asideMinSize, maxSize],
  );
  const currentSize =
    size !== null ? clampSize(size) : Math.round(measuredAside?.width ?? asideMinSize);

  const [resizing, setResizing] = useState(false);
  // Durante o arraste, o cursor e a seleção de texto valem para a página
  // inteira: o ponteiro sai de cima da alça sem trocar de cursor nem marcar texto.
  useEffect(() => {
    if (!resizing) return;
    const { cursor, userSelect } = document.body.style;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      document.body.style.cursor = cursor;
      document.body.style.userSelect = userSelect;
    };
  }, [resizing]);
  const sizeAt = (clientX: number) => {
    if (!root) return currentSize;
    const box = root.getBoundingClientRect();
    return clampSize(
      asideSide === "end" ? box.right - clientX - HALF_GAP_PX : clientX - box.left - HALF_GAP_PX,
    );
  };

  const api = useMemo<SplitLayoutApi>(
    () => ({
      collapsible,
      collapsed,
      setCollapsed: (next) => setCollapsed(next),
      toggle: () => setCollapsed((current) => !current),
    }),
    [collapsible, collapsed, setCollapsed],
  );

  const width = collapsed
    ? "0px"
    : resizable && size !== null
      ? `${clampSize(size)}px`
      : resolveCssLength(asideWidth, "SplitLayout: asideWidth");
  const rootStyle = { ...styleProp, [WIDTH_VAR]: width } as CSSProperties;
  const stickyStyle: CSSProperties | undefined = sticky
    ? ({
        [OFFSET_VAR]:
          stickyOffset === undefined
            ? DEFAULT_OFFSET
            : resolveCssLength(stickyOffset, "SplitLayout: stickyOffset"),
      } as CSSProperties)
    : undefined;
  const hasHandle = resizable || collapsible;
  // A divisa fica no meio do vão, do lado da lateral.
  const handleStyle = {
    [asideSide === "end" ? "insetInlineEnd" : "insetInlineStart"]:
      `calc(var(${WIDTH_VAR}) + ${HALF_GAP_PX}px - 6px)`,
  } as CSSProperties;
  // Para onde aponta a seta do botão: fechar empurra para o lado da lateral.
  const pointsToEnd = (asideSide === "end") !== collapsed;

  return (
    <div
      {...rest}
      ref={setRoot}
      data-slot="split-layout"
      data-resizable={resizable || undefined}
      data-resizing={resizing || undefined}
      data-collapsed={collapsed || undefined}
      style={rootStyle}
      className={cn(
        "grid w-full min-w-0 grid-cols-1 gap-6",
        // A divisa, absoluta, fica presa ao layout.
        hasHandle && "relative",
        columnsClass[stackBelow][asideSide],
        fill && fillRootClass[stackBelow],
        className,
      )}
    >
      <SplitLayoutContext.Provider value={api}>
        {/* Focável, o conteúdo vira uma região com nome: o foco não cai num
            genérico mudo. */}
        <div
          ref={setMainElement}
          data-slot="split-layout-main"
          tabIndex={mainScrolls ? 0 : undefined}
          role={mainScrolls ? "region" : undefined}
          aria-label={mainScrolls ? (mainLabel ?? messages.splitLayoutMain) : undefined}
          className={cn(
            "min-w-0",
            panelContainer,
            mainScrolling && SCROLL_FOCUS,
            sticky === "start" && stickyClass[stackBelow],
            fill && fillPanelClass[stackBelow],
            classNames?.main,
          )}
          style={sticky === "start" ? stickyStyle : undefined}
        >
          <ResponsiveScopeProvider
            scope="container"
            breakpointsOf={breakpointsOf}
            container={mainElement}
          >
            {children}
          </ResponsiveScopeProvider>
        </div>
        <aside
          ref={setAsideElement}
          id={asideId}
          data-slot="split-layout-aside"
          aria-label={asideLabel}
          tabIndex={asideScrolls ? 0 : undefined}
          className={cn(
            "min-w-0",
            panelContainer,
            asideScrolling && SCROLL_FOCUS,
            asideSide === "start" && asideStartClass[stackBelow],
            sticky === "end" && stickyClass[stackBelow],
            fill && fillPanelClass[stackBelow],
            collapsed && collapsedAsideClass[stackBelow],
            classNames?.aside,
          )}
          style={sticky === "end" ? stickyStyle : undefined}
        >
          <ResponsiveScopeProvider
            scope="container"
            breakpointsOf={breakpointsOf}
            container={asideElement}
          >
            {aside}
          </ResponsiveScopeProvider>
        </aside>
      </SplitLayoutContext.Provider>
      {hasHandle && (
        <div
          data-slot="split-layout-handle"
          style={handleStyle}
          className={cn(
            "absolute inset-y-0 z-10 hidden w-3",
            handleShowClass[stackBelow],
            classNames?.handle,
          )}
        >
          {resizable && !collapsed && (
            <div
              role="separator"
              tabIndex={0}
              aria-orientation="vertical"
              aria-label={messages.splitLayoutResize}
              aria-controls={asideId}
              aria-valuenow={currentSize}
              aria-valuemin={asideMinSize}
              aria-valuemax={maxSize === Number.MAX_SAFE_INTEGER ? undefined : maxSize}
              data-slot="split-layout-separator"
              onPointerDown={(event) => {
                if (event.button !== 0) return;
                event.currentTarget.setPointerCapture(event.pointerId);
                setResizing(true);
              }}
              onPointerMove={(event) => {
                if (resizing) setSize(sizeAt(event.clientX));
              }}
              onPointerUp={() => setResizing(false)}
              onPointerCancel={() => setResizing(false)}
              onLostPointerCapture={() => setResizing(false)}
              // Duplo clique volta à largura padrão.
              onDoubleClick={() => setSize(defaultAsideSize ?? null)}
              onKeyDown={(event) => {
                const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
                // A seta leva a divisa: para o lado da lateral, ela encolhe.
                const grow = asideSide === "end" ? "ArrowLeft" : "ArrowRight";
                const shrink = asideSide === "end" ? "ArrowRight" : "ArrowLeft";
                if (event.key === grow) setSize(clampSize(currentSize + step));
                else if (event.key === shrink) setSize(clampSize(currentSize - step));
                else if (event.key === "Home") setSize(asideMinSize);
                else if (event.key === "End") setSize(maxSize);
                else if (event.key === "Enter" && collapsible) setCollapsed(true);
                else return;
                event.preventDefault();
              }}
              className={cn(
                "group/separator absolute inset-0 cursor-col-resize touch-none outline-none",
                // No toque, o alvo cresce para 44px sem mudar o desenho.
                "after:absolute after:inset-y-0 after:-inset-x-1 pointer-coarse:after:-inset-x-4",
                classNames?.separator,
              )}
            >
              {/* O fio: discreto em repouso, na cor da marca no hover, no foco e no arraste. */}
              <span
                aria-hidden
                className={cn(
                  "mx-auto block h-full w-px bg-border transition-[background-color,width] duration-(--duration-fast) ease-enter",
                  "group-hover/separator:w-0.5 group-hover/separator:bg-primary group-focus-visible/separator:w-0.5 group-focus-visible/separator:bg-primary",
                  resizing && "w-0.5 bg-primary",
                )}
              />
            </div>
          )}
          {collapsible && (
            <button
              type="button"
              data-slot="split-layout-toggle"
              aria-label={collapsed ? messages.splitLayoutExpand : messages.splitLayoutCollapse}
              aria-expanded={!collapsed}
              aria-controls={asideId}
              onClick={() => setCollapsed((current) => !current)}
              className={cn(
                "absolute top-2 left-1/2 flex size-6 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm",
                "transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline",
                // No toque, o alvo é de 44px.
                "after:absolute after:-inset-1 pointer-coarse:after:-inset-2.5",
                classNames?.toggle,
              )}
            >
              <KitIcon name={pointsToEnd ? "next" : "prev"} className="size-3.5" />
            </button>
          )}
        </div>
      )}
    </div>
  );
}
