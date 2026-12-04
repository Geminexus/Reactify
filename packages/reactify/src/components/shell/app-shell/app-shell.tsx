import {
  useLayoutEffect,
  useMemo,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import { AppShellContext, type AppShellState, type AppShellVariant } from "./app-shell-context";
import { BOTTOM_NAV_INSET } from "../bottom-nav/bottom-nav";
import { useMediaQuery } from "../../../hooks/use-media-query";
import { breakpointQuery, type KitBreakpoint } from "../../../lib/breakpoints";
import { hasContent, type ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/**
 * As partes do AppShell, para `classNames`: a caixa de cada região
 * (`appBar`, `start`, `end`, `footer` e `mobileNav`), o `main` (o conteúdo,
 * a única região que rola) e o `skipLink` ("Pular para o conteúdo").
 */
export const appShellParts = [
  "appBar",
  "start",
  "end",
  "main",
  "footer",
  "mobileNav",
  "skipLink",
] as const;
export type AppShellPart = (typeof appShellParts)[number];

/**
 * Ordem das regiões: `appBarFirst` põe a app bar e o footer na largura toda,
 * com as drawers entre eles; `drawerFirst` põe as drawers na altura toda, com
 * a app bar, o `main` e o footer na coluna do meio.
 */
export type AppShellLayout = "appBarFirst" | "drawerFirst";

export interface AppShellProps extends Omit<ComponentProps<"div">, "children"> {
  /** A barra do topo (a `AppBar`). */
  appBar?: ReactNode;
  /**
   * A drawer do início (a `Drawer` com a navegação). No celular, a `Drawer`
   * `location="start"` vira temporária e abre pelo botão da `AppBar`.
   */
  start?: ReactNode;
  /**
   * A drawer do fim (detalhes, filtros). No celular, a `Drawer`
   * `location="end"` vira temporária e abre por `setEndOpen(true)`
   * (`useAppShell()`), por exemplo do `endButton` da `AppBar`.
   */
  end?: ReactNode;
  /** A navegação do celular (a `BottomNav`); só aparece abaixo do `mobileBreakpoint`. */
  mobileNav?: ReactNode;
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
  /** Abaixo deste corte, a tela é de celular. Padrão: `md` (768px). */
  mobileBreakpoint?: KitBreakpoint;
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

/**
 * Grava no `main` a altura visível dele (`clientHeight`) em
 * `--shell-main-height` e a atualiza quando ele muda de tamanho. Vai direto no
 * DOM: o React não controla o `style` do `main`, e a medida não re-renderiza.
 */
function useMainHeight(main: HTMLElement | null) {
  useLayoutEffect(() => {
    if (!main) return;
    const measure = () => main.style.setProperty(MAIN_HEIGHT_VAR, `${main.clientHeight}px`);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(main);
    return () => observer.disconnect();
  }, [main]);
}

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
 * O shell guarda o estado das drawers `start` e `end` no celular e o entrega
 * por contexto (`useAppShell()`): as `Drawer` `start` e `end` viram
 * temporárias, a `AppBar` mostra o botão que abre a `start` e a `BottomNav`
 * ganha o "Mais". Abaixo do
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
 * usa `var(--shell-main-height, 100dvh)`. `layout`, `mobileBreakpoint`,
 * `className` e `classNames` aceitam padrão pelo `KitDefaults` (chave
 * `AppShell`).
 */
export function AppShell(allProps: AppShellProps) {
  const {
    appBar,
    start,
    end,
    mobileNav,
    footer,
    variant: ownVariant = "flat",
    layout = "appBarFirst",
    mobileBreakpoint = "md",
    className,
    classNames,
    style,
    children,
    ...rest
  } = useKitDefaults("AppShell", allProps);
  const { messages } = useKit();
  // No servidor a consulta "casa": o HTML sai com o layout do desktop.
  const isMobile = !useMediaQuery(breakpointQuery(mobileBreakpoint), true);
  const [mainElement, setMainElement] = useState<HTMLElement | null>(null);
  useMainHeight(mainElement);
  const [open, setOpen] = useState(false);
  const [endOpen, setEndOpen] = useState(false);
  // A navegação `start` no desktop: `true` é o estado padrão do modo.
  const [desktopStartOpen, setDesktopStartOpen] = useState(true);
  const [startMode, setStartMode] = useState<AppShellState["startMode"]>(null);
  const [wasMobile, setWasMobile] = useState(isMobile);
  // Saiu do celular: a drawer temporária fecha (ajuste de estado no render).
  if (wasMobile !== isMobile) {
    setWasMobile(isMobile);
    if (!isMobile) {
      setOpen(false);
      setEndOpen(false);
    }
  }
  const hasStart = hasContent(start);
  const hasEnd = hasContent(end);
  // `inset` só existe no desktop: no celular a tela inteira é da página.
  const variant: AppShellVariant = isMobile ? "flat" : ownVariant;
  const inset = variant === "inset";
  const shell = useMemo<AppShellState>(
    () => ({
      isMobile,
      open,
      setOpen,
      hasStart,
      variant,
      desktopStartOpen,
      setDesktopStartOpen,
      startMode,
      setStartMode,
      hasEnd,
      endOpen,
      setEndOpen,
    }),
    [isMobile, open, hasStart, variant, desktopStartOpen, startMode, hasEnd, endOpen],
  );
  const showMobileNav = isMobile && hasContent(mobileNav);
  const rootStyle = {
    ...style,
    [INSET_VAR]: showMobileNav ? BOTTOM_NAV_INSET : "0px",
  } as CSSProperties;

  return (
    <AppShellContext.Provider value={shell}>
      <div
        data-slot="app-shell"
        data-layout={layout}
        data-variant={variant}
        {...rest}
        style={rootStyle}
        className={cn(
          // A folga da `mobileNav` fica na raiz: o grid inteiro, rodapé
          // incluído, termina acima da navegação fixa.
          "grid h-dvh w-full grid-cols-[auto_minmax(0,1fr)_auto] grid-rows-[auto_minmax(0,1fr)_auto] overflow-hidden bg-background pb-(--shell-bottom-inset)",
          // `inset` só chega aqui no desktop, onde a folga é `0px`: o `p-1`
          // (com o `p-1` de cada região, 8px na borda e entre painéis) vem
          // depois e a substitui. Sem `gap`: a região ausente não deixa vão.
          inset && "bg-sidebar p-1",
          layoutClass[layout],
          className,
        )}
      >
        <a
          href="#conteudo"
          className={cn(
            "sr-only z-50 rounded-md bg-background px-3 py-2 text-ui focus:not-sr-only focus:fixed focus:top-2 focus:start-2 focus:focus-outline",
            classNames?.skipLink,
          )}
        >
          {messages.skipToContent}
        </a>
        {hasContent(appBar) && (
          <div className={cn("min-w-0 [grid-area:bar]", inset && "p-1", classNames?.appBar)}>
            {appBar}
          </div>
        )}
        {hasStart && (
          <div className={cn("min-h-0 [grid-area:start]", inset && "p-1", classNames?.start)}>
            {start}
          </div>
        )}
        {/* Único container que rola: entra na ordem do Tab (`tabIndex=0`) para
            rolar pelo teclado mesmo numa página sem nada focável (Safari). */}
        <main
          ref={setMainElement}
          id="conteudo"
          tabIndex={0}
          className={cn(
            "flex min-h-0 min-w-0 flex-col overflow-auto outline-none focus-visible:focus-outline-inset [grid-area:main]",
            inset && "m-1 rounded-xl border border-border bg-background",
            classNames?.main,
          )}
        >
          {children}
        </main>
        {hasEnd && (
          <div className={cn("min-h-0 [grid-area:end]", inset && "p-1", classNames?.end)}>
            {end}
          </div>
        )}
        {hasContent(footer) && (
          <div
            className={cn(
              "min-w-0 [grid-area:footer]",
              inset && "p-1 text-meta text-muted-foreground",
              classNames?.footer,
            )}
          >
            {footer}
          </div>
        )}
        {showMobileNav && (
          // Caixa fixa no pé da tela, fora do grid: a navegação fica por cima
          // do conteúdo, que reserva a folga embaixo. A `BottomNav` também é
          // fixa; a caixa segue fixa para valer com uma `mobileNav` qualquer e
          // para `classNames.mobileNav` mover a posição e o `z-index`.
          <div className={cn("fixed inset-x-0 bottom-0 z-30", classNames?.mobileNav)}>
            {mobileNav}
          </div>
        )}
      </div>
    </AppShellContext.Provider>
  );
}
