import {
  createContext,
  useContext,
  useLayoutEffect,
  useMemo,
  useRef,
  useSyncExternalStore,
} from "react";

import { readQuery } from "./display-store";
import { observeResize } from "./resize-store";
import { claimRootLayer, type RootLayer } from "./root-layers";

/*
 * Geometria da casca (store da página): quem rola, o modo de rolagem e o que
 * cobre cada borda da tela. A casca dona publica no `<html>` as variáveis
 * `--shell-top` e `--shell-bottom` (pela camada de `root-layers`) e o estado
 * (`scroller`, `scrollMode`) no store; os números saem de uma sonda no `body`
 * que lê as quatro `--shell-*` pelo CSS, a mesma fonte dos portais.
 *
 * Ciclo de vida: o estado vive na pilha das cascas montadas; a sonda nasce na
 * primeira assinatura dos números e some na última.
 */

/** Quem rola o conteúdo: o `main` da casca ou o documento (a tela). */
export type ShellScrollMode = "main" | "document";

/** O que cobre cada borda da tela, em px: a casca e a área segura do aparelho. */
export interface ShellInsets {
  top: number;
  right: number;
  bottom: number;
  left: number;
}

export interface ShellGeometry {
  /**
   * O `main` da casca quando é ele que rola. `null` quando quem rola é o
   * documento (a tela): `scroll="document"` abaixo do `mobileBreakpoint`, fora
   * de uma casca e no servidor. É a convenção do `root` do
   * `IntersectionObserver`: `scroller ?? window` para `scrollTo` e eventos.
   */
  scroller: HTMLElement | null;
  /** Quem rola agora. Fora da casca e no servidor, `document`. */
  scrollMode: ShellScrollMode;
  /**
   * Os números de `--shell-top`, `--shell-right`, `--shell-bottom` e
   * `--shell-left`. Zeros no servidor.
   */
  insets: ShellInsets;
  /** Se uma casca está publicando a geometria. */
  inShell: boolean;
  /**
   * Leva o rolador ao topo: suave, ou instantâneo com
   * `prefers-reduced-motion: reduce`. Função estável.
   */
  scrollToTop: () => void;
}

/**
 * Folga que a `BottomNav` ocupa embaixo (altura da pílula, margem e a área
 * segura do aparelho). O `AppShell` a reserva no fim do conteúdo e a soma a
 * `--shell-bottom` com a `mobileNav` à vista. Interno: fora do kit, use
 * `var(--shell-bottom)`.
 */
export const BOTTOM_NAV_INSET = "calc(var(--spacing) * 20 + env(safe-area-inset-bottom))";

/** O `collisionPadding` padrão do Base UI, somado ao que a casca cobre. */
const COLLISION_EDGE = 5;

/** Classe da sonda, definida em `foundations/shell.css`. */
const PROBE_CLASS = "kit-viewport-probe";

type Listener = () => void;

// --- Estado da casca -------------------------------------------------------

export interface ShellState {
  scroller: HTMLElement | null;
  scrollMode: ShellScrollMode;
  inShell: boolean;
}

interface StackEntry {
  /** `undefined` até a casca publicar o primeiro estado. */
  state?: { scroller: HTMLElement | null; scrollMode: ShellScrollMode };
}

const OUTSIDE: ShellState = Object.freeze({
  scroller: null,
  scrollMode: "document",
  inShell: false,
});

// Em ordem de montagem (a mesma das camadas do `<html>`): vale a última.
const stack: StackEntry[] = [];
const stateListeners = new Set<Listener>();
let stateSnapshot: ShellState = OUTSIDE;

function refreshState() {
  let next: ShellState = OUTSIDE;
  for (let index = stack.length - 1; index >= 0; index -= 1) {
    const state = stack[index]?.state;
    if (state) {
      next = { ...state, inShell: true };
      break;
    }
  }
  if (
    next.scroller === stateSnapshot.scroller &&
    next.scrollMode === stateSnapshot.scrollMode &&
    next.inShell === stateSnapshot.inShell
  ) {
    return;
  }
  stateSnapshot = next;
  for (const notify of [...stateListeners]) notify();
}

function subscribeState(listener: Listener): () => void {
  stateListeners.add(listener);
  return () => stateListeners.delete(listener);
}

const getState = (): ShellState => stateSnapshot;
const getServerState = (): ShellState => OUTSIDE;

/**
 * O estado da casca (interno): `scroller`, `scrollMode` e `inShell`. Assina só
 * o estado, sem criar a sonda das medidas (o `useInView` usa este). No
 * servidor e na hidratação, fora da casca.
 */
export function useShellState(): ShellState {
  return useSyncExternalStore(subscribeState, getState, getServerState);
}

// --- Números (sonda) -------------------------------------------------------

const ZERO_INSETS: ShellInsets = Object.freeze({ top: 0, right: 0, bottom: 0, left: 0 });

const insetListeners = new Set<Listener>();
let insetsSnapshot: ShellInsets = ZERO_INSETS;
let probe: HTMLElement | null = null;
let stopProbe: (() => void) | null = null;

function measure() {
  if (!probe) return;
  const style = getComputedStyle(probe);
  const read = (value: string) => Number.parseFloat(value) || 0;
  const next = {
    top: read(style.paddingTop),
    right: read(style.paddingRight),
    bottom: read(style.paddingBottom),
    left: read(style.paddingLeft),
  };
  const current = insetsSnapshot;
  if (
    next.top === current.top &&
    next.right === current.right &&
    next.bottom === current.bottom &&
    next.left === current.left
  ) {
    return;
  }
  insetsSnapshot = next;
  for (const notify of [...insetListeners]) notify();
}

function subscribeInsets(listener: Listener): () => void {
  insetListeners.add(listener);
  if (!probe && typeof document !== "undefined") {
    const element = document.createElement("div");
    element.className = PROBE_CLASS;
    element.setAttribute("aria-hidden", "true");
    document.body.appendChild(element);
    probe = element;
    // O observer avisa quando a área livre muda (tela, casca, área segura).
    stopProbe = observeResize(element, () => measure());
    measure();
  }
  return () => {
    insetListeners.delete(listener);
    if (insetListeners.size > 0 || !probe) return;
    stopProbe?.();
    stopProbe = null;
    probe.remove();
    probe = null;
  };
}

const getInsets = (): ShellInsets => insetsSnapshot;
const getServerInsets = (): ShellInsets => ZERO_INSETS;

// --- Publicação pela casca (interno) --------------------------------------

/** O que a casca dona escreve no `<html>`. */
interface ShellVars {
  "--shell-top": string;
  "--shell-bottom": string;
}

interface ShellClaim {
  setState(state: { scroller: HTMLElement | null; scrollMode: ShellScrollMode }): void;
  apply(vars: ShellVars): void;
  release(): void;
}

// Uma camada no `<html>` e uma entrada na pilha do store, na mesma ordem.
function claimShell(): ShellClaim {
  const layer: RootLayer = claimRootLayer("AppShell");
  const entry: StackEntry = {};
  stack.push(entry);
  let released = false;
  return {
    setState(state) {
      if (released) return;
      entry.state = state;
      refreshState();
    },
    apply(vars) {
      if (released) return;
      layer.apply({ vars: { ...vars } });
      // Topo e pé podem mudar juntos sem mudar a área da sonda.
      measure();
    },
    release() {
      if (released) return;
      released = true;
      layer.release();
      const index = stack.indexOf(entry);
      if (index !== -1) stack.splice(index, 1);
      refreshState();
      measure();
    },
  };
}

/** O que a casca informa para publicar a geometria. */
export interface ShellPublication {
  /** `false` na casca aninhada (prévia): ela não publica. */
  enabled: boolean;
  scrollMode: ShellScrollMode;
  /** O `<main>` da casca. */
  main: HTMLElement | null;
  /** A caixa da região `appBar` (`null` sem `appBar`). */
  appBar: HTMLElement | null;
  /** A caixa da região `footer` (`null` sem `footer`). */
  footer: HTMLElement | null;
  /** Se a `mobileNav` está à vista. */
  mobileNavVisible: boolean;
}

/**
 * Publica a geometria da casca (interno, só o `AppShell` chama): a camada no
 * `<html>` com `--shell-top`/`--shell-bottom` e o estado no store. A medida
 * vai direto ao `<html>` pelo `observeResize`, sem render. A camada é
 * reivindicada uma vez, na montagem: entre cascas irmãs vale a última montada,
 * e a atualização de uma casca de baixo não a põe em cima.
 */
export function usePublishShellGeometry({
  enabled,
  scrollMode,
  main,
  appBar,
  footer,
  mobileNavVisible,
}: ShellPublication): void {
  const claimRef = useRef<ShellClaim | null>(null);
  useLayoutEffect(() => {
    if (!enabled) return;
    const claim = claimShell();
    claimRef.current = claim;
    return () => {
      claim.release();
      claimRef.current = null;
    };
  }, [enabled]);
  useLayoutEffect(() => {
    claimRef.current?.setState({ scroller: scrollMode === "main" ? main : null, scrollMode });
  }, [enabled, main, scrollMode]);
  useLayoutEffect(() => {
    const claim = claimRef.current;
    if (!claim) return;
    // Com o documento rolando, o rodapé rola junto e não cobre a tela.
    const pinnedFooter = scrollMode === "main" ? footer : null;
    const write = () => {
      const top = appBar?.offsetHeight ?? 0;
      const bottom = pinnedFooter?.offsetHeight ?? 0;
      const navInset = mobileNavVisible ? BOTTOM_NAV_INSET : "0px";
      claim.apply({
        "--shell-top": `max(${top}px, env(safe-area-inset-top, 0px))`,
        "--shell-bottom": `max(calc(${bottom}px + ${navInset}), env(safe-area-inset-bottom, 0px))`,
      });
    };
    write();
    const stops = [appBar, pinnedFooter].map((element) =>
      element ? observeResize(element, write) : undefined,
    );
    return () => {
      for (const stop of stops) stop?.();
    };
  }, [enabled, appBar, footer, scrollMode, mobileNavVisible]);
}

// --- Leitura -----------------------------------------------------------------

function scrollToTop() {
  const reduce = readQuery("(prefers-reduced-motion: reduce)") === true;
  const target = stateSnapshot.scroller ?? (typeof window === "undefined" ? null : window);
  target?.scrollTo({ top: 0, behavior: reduce ? "instant" : "smooth" });
}

/**
 * A geometria da casca, a mesma para a página inteira (inclusive portais e o
 * que fica fora do `AppShell`, como o `Toaster`): quem rola, o modo e o que
 * cobre cada borda da tela. Renderiza de novo só quando um desses muda. Para
 * CSS, use as variáveis `--shell-top`, `--shell-bottom`, `--shell-left` e
 * `--shell-right` do `:root`.
 *
 * Com cascas irmãs, vale a última montada; a casca dentro de outra (prévia)
 * não publica. No servidor e na hidratação responde `scroller: null`,
 * `scrollMode: "document"`, zeros e `inShell: false`, e atualiza depois.
 *
 * @example
 * const { scrollToTop } = useShellGeometry(); // "voltar ao topo"
 * @example
 * // Um posicionador de terceiros que não cubra a app bar nem a BottomNav.
 * const { insets } = useShellGeometry();
 * <ThirdPartyPopover collisionPadding={{ top: insets.top + 8, bottom: insets.bottom + 8 }} />
 */
export function useShellGeometry(): ShellGeometry {
  const state = useShellState();
  const insets = useSyncExternalStore(subscribeInsets, getInsets, getServerInsets);
  return useMemo(() => ({ ...state, insets, scrollToTop }), [state, insets]);
}

// --- Região da casca (interno) ---------------------------------------------

/** A região da casca onde a peça está: a borda dela não conta como coberta. */
export type ShellRegion = "appBar" | "footer" | "mobileNav";

/**
 * A região da casca em volta (interno): o `AppShell` envolve `appBar`,
 * `footer` e `mobileNav`. `null` fora delas.
 */
export const ShellRegionContext = createContext<ShellRegion | null>(null);

/**
 * O `collisionPadding` dos posicionadores (interno): os 5px do Base UI mais o
 * que a casca e a área segura cobrem em cada borda. A borda da região onde o
 * gatilho está (app bar no topo; rodapé e `mobileNav` embaixo) fica só com
 * os 5px: um menu que abre para cima de um item da `BottomNav` não se afasta
 * dela. Sem casca, 5px mais a área segura.
 */
export function useCollisionPadding(): ShellInsets {
  const insets = useSyncExternalStore(subscribeInsets, getInsets, getServerInsets);
  const region = useContext(ShellRegionContext);
  return useMemo(
    () => ({
      top: COLLISION_EDGE + (region === "appBar" ? 0 : insets.top),
      right: COLLISION_EDGE + insets.right,
      bottom: COLLISION_EDGE + (region === "footer" || region === "mobileNav" ? 0 : insets.bottom),
      left: COLLISION_EDGE + insets.left,
    }),
    [insets, region],
  );
}
