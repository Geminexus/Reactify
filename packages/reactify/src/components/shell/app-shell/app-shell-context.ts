import { createContext, useContext, useMemo, type RefObject } from "react";

import type { NavConfig, NavItemPropsFn } from "../nav/nav";
import type { KitBreakpoint } from "../../../lib/breakpoints";
import type { DrawerBackdrop } from "../drawer/drawer";

/**
 * Acabamento da casca: `flat` (regiões coladas, separadas por filetes) ou
 * `inset` (regiões viram painéis com borda e raio sobre um fundo neutro).
 */
export type AppShellVariant = "flat" | "inset";

/**
 * A variante resolvida da `AppBar` dentro da casca (a `AppBarVariant` ou o
 * `inset` que ela herda do `AppShell`), exposta em `data-app-bar-variant`.
 */
export type AppShellBarVariant = "docked" | "floating" | "inset" | "plain";

/**
 * Quem rola no celular: `main` (só o conteúdo; a raiz fica na altura da tela)
 * ou `document` (a página inteira, para a barra de endereço do navegador
 * recolher). No desktop só o `main` rola nos dois.
 */
export type AppShellScroll = "main" | "document";

/**
 * O estado que o `AppShell` compartilha com as peças dentro dele: se a tela é
 * de celular, se a drawer `start` temporária está aberta, se o shell tem
 * drawer `start` (para a AppBar mostrar o botão que a abre) e o `variant` já
 * resolvido (`inset` vira `flat` no celular).
 */
export interface AppShellState {
  isMobile: boolean;
  /**
   * O breakpoint de celular da casca (o `mobileBreakpoint` do `AppShell` ou o
   * do `KitProvider`): o `isMobile` vale abaixo dele. As peças que escondem
   * por CSS (a navegação em linha da `AppBar`) leem daqui.
   */
  mobileBreakpoint?: KitBreakpoint;
  /**
   * Se a drawer `start` temporária está aberta: no celular, onde toda `start`
   * vira temporária, e no desktop, quando o modo dela é `temporary`.
   */
  open: boolean;
  setOpen: (open: boolean) => void;
  hasStart: boolean;
  variant: AppShellVariant;
  /**
   * No desktop, se o rail `start` está fixo expandido (empurra o conteúdo).
   * Só o rail lê este estado. Padrão: `false`.
   */
  railPinned: boolean;
  setRailPinned: (pinned: boolean) => void;
  /**
   * No desktop, se a drawer `start` permanente está escondida. Só a
   * permanente lê este estado. Padrão: `false`.
   */
  startHidden: boolean;
  setStartHidden: (hidden: boolean) => void;
  /**
   * O modo da `Drawer` `start` no desktop, que ela mesma registra (`null`
   * sem drawer): diz à `AppBar` qual estado o botão de menu alterna
   * (`railPinned`, `startHidden` ou `open`).
   */
  startMode: "permanent" | "rail" | "temporary" | null;
  setStartMode: (mode: "permanent" | "rail" | "temporary" | null) => void;
  /**
   * A variante resolvida da `AppBar` na região da barra, que ela mesma
   * registra (`null` sem `AppBar` do kit): o `banner` acompanha a pílula da
   * `floating`. Cada barra registra pelo próprio `id` (`null` tira o
   * registro); com várias, vale a última registrada. Opcional, para o estado
   * montado à mão (mock, teste).
   */
  appBarVariant?: AppShellBarVariant | null;
  setAppBarVariant?: (id: string, variant: AppShellBarVariant | null) => void;
  /** Se o shell tem drawer `end` (a região `end` com conteúdo). */
  hasEnd: boolean;
  /**
   * Se a drawer `end` temporária está aberta: no celular, onde ela vira
   * temporária, e no desktop, quando o modo dela é `temporary` (a permanente
   * e o rail ficam no grid e não leem este estado). O app abre com
   * `setEndOpen(true)` de um botão próprio, como o `endButton` da `AppBar`.
   */
  endOpen: boolean;
  setEndOpen: (open: boolean) => void;
  /**
   * O fundo da drawer `end` temporária (o `backdrop` dela), que ela mesma
   * registra: com `"content"` e a `end` aberta, a `start` permanente ou rail
   * sobe acima do fundo. Opcional, para o estado montado à mão (mock, teste);
   * sem ele, vale `"screen"`.
   */
  endBackdrop?: DrawerBackdrop;
  setEndBackdrop?: (backdrop: DrawerBackdrop) => void;
  /** A `nav` do `AppShell`, que a `Drawer` e a `BottomNav` sem `nav` própria usam. */
  nav: NavConfig | undefined;
  /**
   * O item ativo já resolvido: o `activeId` do `AppShell` ou, sem ele, o item
   * da `nav` cujo `href` casa o `currentPath` do `KitProvider`.
   */
  activeId: string | undefined;
  /**
   * O `itemProps` da `nav` do shell (`AppShell.navItemProps`): a `Drawer` e a
   * `BottomNav` sem `nav` própria o leem. Opcional para quem monta o estado à mão.
   */
  navItemProps?: NavItemPropsFn | undefined;
  /**
   * Quem rola a página agora, com o mesmo valor do `data-scroll` da raiz:
   * `"document"` só no celular com `scroll="document"`; senão, `"main"`.
   */
  scroll: AppShellScroll;
  /**
   * O `<main>` da casca (`null` antes de montar), sempre o elemento, para
   * medir o conteúdo. Com `scroll === "document"` ele não rola. Para rolar ou
   * observar, use o `scroller` do `useShellGeometry()` (o `main` quando é ele
   * que rola, `null` quando é a tela) e o `scrollToTop` dele.
   */
  mainRef: RefObject<HTMLElement | null>;
}

/**
 * O estado que muda ao abrir e fechar a navegação: as drawers temporárias
 * (`open`, `endOpen`), o rail fixo e a permanente escondida, com os setters.
 */
export type AppShellToggles = Pick<
  AppShellState,
  | "open"
  | "setOpen"
  | "endOpen"
  | "setEndOpen"
  | "railPinned"
  | "setRailPinned"
  | "startHidden"
  | "setStartHidden"
>;

/** O resto do estado do shell, estável enquanto a navegação abre e fecha. */
export type AppShellBase = Omit<AppShellState, keyof AppShellToggles>;

/**
 * O estado estável do shell. O `AppShell` põe aqui tudo menos o que abre e
 * fecha (que vai no `AppShellTogglesContext`): abrir a drawer não renderiza de
 * novo as peças que só leem a casca. O estado montado à mão (mock, teste) pode
 * vir inteiro aqui, num objeto só: os hooks leem os dois campos dele.
 */
export const AppShellContext = createContext<AppShellBase | AppShellState | null>(null);

/** O estado que abre e fecha, num contexto próprio (ver `AppShellContext`). */
export const AppShellTogglesContext = createContext<AppShellToggles | null>(null);

/** Só a parte estável do shell em volta (interno); `null` fora de um `AppShell`. */
export function useAppShellBase(): AppShellBase | null {
  return useContext(AppShellContext);
}

/**
 * Só o que abre e fecha (interno): quem lê renderiza de novo a cada abrir e
 * fechar. Sem o contexto próprio, lê do estado inteiro montado à mão.
 */
export function useAppShellToggles(): AppShellToggles | null {
  const toggles = useContext(AppShellTogglesContext);
  const base = useContext(AppShellContext);
  if (toggles !== null) return toggles;
  return base !== null && "setOpen" in base ? base : null;
}

/**
 * O estado do shell em volta; `null` fora de um `AppShell`. Junta as duas
 * partes: quem chama renderiza de novo também ao abrir e fechar a drawer.
 */
export function useAppShell(): AppShellState | null {
  const base = useAppShellBase();
  const toggles = useAppShellToggles();
  return useMemo(
    () => (base === null || toggles === null ? null : { ...base, ...toggles }),
    [base, toggles],
  );
}
