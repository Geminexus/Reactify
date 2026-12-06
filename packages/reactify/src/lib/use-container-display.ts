import { useMemo, useSyncExternalStore } from "react";

import {
  containerBreakpointName,
  isByBreakpoint,
  mobileOrigin,
  resolveFromMobile,
  resolveResponsive,
  type KitBreakpointName,
  type Responsive,
} from "./breakpoints";
import { subscribeScreen, getScreenSnapshot, screenName } from "./display-store";
import { useKit } from "./kit-provider";
import { useResponsiveScopeContainer } from "./responsive-scope";
import {
  contentHeight,
  contentWidth,
  hasBox,
  useElementMeasure,
  type ElementTarget,
} from "./resize-store";
import { breakpointFlags, type KitBreakpointFlags } from "./use-display";

export type { ElementTarget } from "./resize-store";

/** O contêiner em relação aos breakpoints do kit (`useContainerDisplay`). */
export interface ContainerDisplay extends KitBreakpointFlags {
  /** Se o contêiner já foi medido; antes disso, `name` é `xl`. */
  measured: boolean;
}

/** Tamanho do elemento em px (`useElementSize`). */
export interface ElementSize {
  width: number;
  height: number;
}

// Sem caixa (jsdom, `display: none`), ainda não medido: `null`.
const measureName = (element: Element, entry?: ResizeObserverEntry) =>
  hasBox(element, entry) ? containerBreakpointName(contentWidth(element, entry)) : null;

/**
 * A largura de um elemento pelos breakpoints do kit, com os mesmos nomes e
 * valores da tela (`--container-kit-*`): `md` é 768px na tela e no
 * contêiner. Mede a content box, como o container query do CSS (`@kit-md:`).
 * Guarda só o nome do breakpoint: renderiza de novo quando ele muda, não a cada
 * pixel. Antes da primeira medida (e no servidor), `name: "xl"` e
 * `measured: false`.
 *
 * @example
 * const [panel, setPanel] = useState<HTMLElement | null>(null);
 * const { mdAndUp } = useContainerDisplay(panel); // <section ref={setPanel}>
 */
export function useContainerDisplay(target: ElementTarget): ContainerDisplay {
  const name = useElementMeasure<KitBreakpointName | null>(target, measureName, null);
  return useMemo(() => ({ ...breakpointFlags(name ?? "xl"), measured: name !== null }), [name]);
}

const measureWidth = (element: Element, entry?: ResizeObserverEntry) =>
  hasBox(element, entry) ? contentWidth(element, entry) : undefined;

const measureHeight = (element: Element, entry?: ResizeObserverEntry) =>
  hasBox(element, entry) ? contentHeight(element, entry) : undefined;

/**
 * Tamanho da content box do elemento em px, acompanhado pelo observer
 * compartilhado. Antes da primeira medida (e no servidor), `undefined`.
 * Renderiza a cada mudança de tamanho: para decidir layout por breakpoint, o
 * `useContainerDisplay` renderiza menos.
 */
export function useElementSize(target: ElementTarget): ElementSize | undefined {
  const width = useElementMeasure<number | undefined>(target, measureWidth, undefined);
  const height = useElementMeasure<number | undefined>(target, measureHeight, undefined);
  return useMemo(
    () => (width === undefined || height === undefined ? undefined : { width, height }),
    [width, height],
  );
}

const noSubscribe = () => () => {};

/**
 * O valor do breakpoint em vigor: da tela ou, com `container`, do contêiner.
 * Dentro de um escopo de contêiner (`ResponsiveScopeProvider` com o elemento),
 * mede esse contêiner sem precisar do `container`; para seguir a tela ali dentro,
 * envolva o trecho em `<ResponsiveScopeProvider scope="screen">` (ou repasse
 * `breakpointsOf="screen"`). Renderiza de novo só quando o
 * breakpoint muda. No servidor (e antes de medir o contêiner) vale o breakpoint
 * `server`, `base` por padrão (o mesmo do CSS mobile-first: a troca acontece na
 * hidratação). Com valor simples (não objeto por breakpoint),
 * nada é assinado nem medido: devolve o valor e não renderiza de novo quando a
 * tela cruza um breakpoint.
 *
 * Aceita o atalho `mobile`, pelo `display.mobileBreakpoint` do `KitProvider`:
 * `{ mobile: v }` dá `v` abaixo dele e, acima, o `fallback` (sem ele,
 * `undefined`, e vale o padrão da peça). `mobile` é o aparelho: segue sempre
 * a tela, mesmo dentro de um contêiner (lá, a tela é assinada também); só os
 * outros breakpoints seguem o contêiner.
 *
 * @example
 * const columns = useResponsiveValue({ base: 1, sm: 2, md: 3 }, { container: panel });
 * const compact = useResponsiveValue({ mobile: true }, { fallback: false });
 */
export function useResponsiveValue<T>(
  value: Responsive<T>,
  options: {
    container?: ElementTarget;
    /** O breakpoint no servidor e antes de medir o contêiner. Padrão `base`. */
    server?: KitBreakpointName;
    fallback?: T;
    /** A origem do valor nos avisos de dev (`"Tabs.direction"`). */
    label?: string;
  } = {},
): T | undefined {
  const { server = "base", fallback, label } = options;
  const { mobileBreakpoint } = useKit().display;
  const scoped = useResponsiveScopeContainer();
  // Valor simples não depende do breakpoint: nada é assinado nem medido, e a
  // peça não renderiza de novo quando a tela cruza um breakpoint.
  const responsive = isByBreakpoint(value);
  const container = responsive ? (options.container ?? scoped) : undefined;
  const byContainer = container !== undefined;
  // `mobile` é o aparelho: o valor que vem dele lê a tela mesmo no contêiner.
  const origin = responsive ? mobileOrigin(value, mobileBreakpoint) : undefined;
  const followsScreen = responsive && (!byContainer || origin !== undefined);
  // Pelo contêiner, sem `mobile`, a tela não é assinada.
  const screen = useSyncExternalStore(
    followsScreen ? subscribeScreen : noSubscribe,
    () => {
      if (!followsScreen) return server;
      const snapshot = getScreenSnapshot();
      return snapshot ? screenName(snapshot) : server;
    },
    () => server,
  );
  const measured = useElementMeasure<KitBreakpointName | null>(
    container ?? null,
    measureName,
    null,
  );
  const resolveOptions = { mobileBreakpoint, fallback, label };
  if (byContainer && origin !== undefined) {
    return resolveFromMobile(value, origin, screen, measured ?? server, resolveOptions);
  }
  return resolveResponsive(value, byContainer ? (measured ?? server) : screen, resolveOptions);
}
