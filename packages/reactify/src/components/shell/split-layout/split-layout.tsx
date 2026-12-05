import {
  useLayoutEffect,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import type { KitBreakpoint } from "../../../lib/breakpoints";
import { resolveCssLength } from "../../../lib/css-length";
import type { ClassNames } from "../../../lib/customization";
import {
  useKitDefaults,
  type ContainerScopeProps,
  type KitCommonProps,
} from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { observeResize } from "../../../lib/resize-store";
import { ResponsiveScopeProvider, useScopeElement } from "../../../lib/responsive-scope";
import { cn } from "../../../lib/utils";

/** Lado que fica preso ao rolar: `start` é o conteúdo; `end`, a lateral. */
export type SplitLayoutSticky = "start" | "end";

/** Lado em que a lateral aparece: `start` antes do conteúdo, `end` depois. */
export type SplitLayoutAsideSide = "start" | "end";

/** As partes internas do `SplitLayout`, para `classNames`: o conteúdo e a lateral. */
export const splitLayoutParts = ["main", "aside"] as const;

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

/**
 * Duas colunas: conteúdo principal e uma lateral de largura configurável.
 * A partir do breakpoint `stackBelow` (`lg` por padrão) ficam lado a lado; abaixo
 * dele empilham, com a lateral depois do conteúdo. `asideWidth`, `asideSide`,
 * `stackBelow`, `stickyOffset`, `className` e `classNames` aceitam padrão pelo
 * `KitDefaults` (chave `SplitLayout`).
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
    className,
    classNames,
    style: styleProp,
    breakpointsOf,
    children,
    ...rest
  } = useKitDefaults("SplitLayout", allProps);
  const { messages } = useKit();
  // Com `fill`, cada painel já rola por conta própria: o sticky não se aplica.
  const sticky = fill ? undefined : stickyProp;
  const rootStyle = {
    ...styleProp,
    [WIDTH_VAR]: resolveCssLength(asideWidth, "SplitLayout: asideWidth"),
  } as CSSProperties;
  const stickyStyle: CSSProperties | undefined = sticky
    ? ({
        [OFFSET_VAR]:
          stickyOffset === undefined
            ? DEFAULT_OFFSET
            : resolveCssLength(stickyOffset, "SplitLayout: stickyOffset"),
      } as CSSProperties)
    : undefined;
  // Cada painel é o contêiner dos breakpoints do conteúdo dele.
  const [mainElement, setMainElement] = useScopeElement<HTMLDivElement>();
  const [asideElement, setAsideElement] = useScopeElement<HTMLElement>();
  const mainScrolling = sticky === "start" || fill;
  const asideScrolling = sticky === "end" || fill;
  const mainScrolls = useScrollsBlock(mainScrolling ? mainElement : null);
  const asideScrolls = useScrollsBlock(asideScrolling ? asideElement : null);
  const panelContainer = breakpointsOf !== "screen" && "@container";

  return (
    <div
      {...rest}
      data-slot="split-layout"
      style={rootStyle}
      className={cn(
        "grid w-full min-w-0 grid-cols-1 gap-6",
        columnsClass[stackBelow][asideSide],
        fill && fillRootClass[stackBelow],
        className,
      )}
    >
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
    </div>
  );
}
