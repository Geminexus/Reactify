import {
  breakpointQuery,
  kitBreakpoints,
  type KitBreakpoint,
  type KitBreakpointName,
} from "./breakpoints";

/**
 * Store da tela (interno): um `MediaQueryList` por texto de consulta enquanto
 * houver assinante, dividido por `useMediaQuery`, `useDisplay`,
 * `useBreakpoint` e `useResponsiveValue`.
 *
 * Ciclo de vida: a consulta nasce na primeira assinatura e é descartada
 * quando sai o último assinante. Assim cada teste, que troca o `matchMedia`
 * global e desmonta tudo no fim, pega o global da vez.
 */

type Listener = () => void;

interface QueryEntry {
  mql: MediaQueryList;
  matches: boolean;
  listeners: Set<Listener>;
  onChange: (event?: MediaQueryListEvent) => void;
}

const queries = new Map<string, QueryEntry>();

// Leitura sem assinante: o `MediaQueryList` vale só até o fim da tarefa
// (o render e a assinatura que vem logo depois dele), para o mesmo render
// não abrir a consulta duas vezes. Vale também só para o `matchMedia` que o
// criou.
const loose = new Map<string, MediaQueryList>();
let looseSource: typeof window.matchMedia | undefined;
let looseFlush = false;

export function canMatchMedia(): boolean {
  return typeof window !== "undefined" && typeof window.matchMedia === "function";
}

function openQuery(query: string): MediaQueryList {
  if (looseSource !== window.matchMedia) {
    loose.clear();
    looseSource = window.matchMedia;
  }
  const cached = loose.get(query);
  if (cached) return cached;
  const mql = window.matchMedia(query);
  loose.set(query, mql);
  if (!looseFlush) {
    looseFlush = true;
    queueMicrotask(() => {
      loose.clear();
      looseFlush = false;
    });
  }
  return mql;
}

/** Assina a consulta; o `listener` só é chamado quando o resultado vira. */
export function subscribeQuery(query: string, listener: Listener): () => void {
  if (!canMatchMedia()) return () => {};
  let entry = queries.get(query);
  if (!entry) {
    const mql = openQuery(query);
    const created: QueryEntry = {
      mql,
      matches: mql.matches,
      listeners: new Set(),
      onChange: (event) => {
        const next = event?.matches ?? mql.matches;
        if (next === created.matches) return;
        created.matches = next;
        for (const notify of [...created.listeners]) notify();
      },
    };
    mql.addEventListener("change", created.onChange);
    queries.set(query, created);
    entry = created;
  }
  const current = entry;
  current.listeners.add(listener);
  return () => {
    current.listeners.delete(listener);
    if (current.listeners.size > 0) return;
    current.mql.removeEventListener("change", current.onChange);
    if (queries.get(query) === current) queries.delete(query);
  };
}

/** Se a consulta casa agora; sem `matchMedia` (servidor), `undefined`. */
export function readQuery(query: string): boolean | undefined {
  const entry = queries.get(query);
  if (entry) return entry.matches;
  if (!canMatchMedia()) return undefined;
  return openQuery(query).matches;
}

/** A tela pelos breakpoints do kit: `true` em cada breakpoint que casa (`*AndUp`). */
export type ScreenSnapshot = Readonly<Record<KitBreakpoint, boolean>>;

const screenListeners = new Set<Listener>();
let screenUnsubscribe: Array<() => void> = [];
let screenSnapshot: ScreenSnapshot | undefined;

// Um objeto por combinação: o mesmo snapshot volta igual (===) enquanto
// nenhum breakpoint vira, com ou sem assinante.
const snapshots = new Map<string, ScreenSnapshot>();

function snapshotOf(up: ScreenSnapshot): ScreenSnapshot {
  const key = kitBreakpoints.map((breakpoint) => (up[breakpoint] ? 1 : 0)).join("");
  let snapshot = snapshots.get(key);
  if (!snapshot) {
    snapshot = Object.freeze({ ...up });
    snapshots.set(key, snapshot);
  }
  return snapshot;
}

// Lê o `matches` vivo de cada breakpoint, não o guardado: num salto por vários
// breakpoints, o primeiro `change` já publica a tela inteira, coerente, e os
// seguintes não mudam nada.
function readScreen(): ScreenSnapshot {
  const up = {} as Record<KitBreakpoint, boolean>;
  for (const breakpoint of kitBreakpoints) {
    const query = breakpointQuery(breakpoint);
    up[breakpoint] = queries.get(query)?.mql.matches ?? readQuery(query) ?? true;
  }
  return snapshotOf(up);
}

function updateScreen() {
  const next = readScreen();
  if (next === screenSnapshot) return;
  screenSnapshot = next;
  for (const notify of [...screenListeners]) notify();
}

/** Assina a tela; o `listener` só é chamado quando um breakpoint vira. */
export function subscribeScreen(listener: Listener): () => void {
  screenListeners.add(listener);
  if (screenListeners.size === 1 && canMatchMedia()) {
    screenUnsubscribe = kitBreakpoints.map((breakpoint) =>
      subscribeQuery(breakpointQuery(breakpoint), updateScreen),
    );
    screenSnapshot = readScreen();
  }
  return () => {
    screenListeners.delete(listener);
    if (screenListeners.size > 0) return;
    for (const unsubscribe of screenUnsubscribe) unsubscribe();
    screenUnsubscribe = [];
    screenSnapshot = undefined;
  };
}

/** O snapshot da tela; sem `matchMedia` (servidor, jsdom sem dublê), `undefined`. */
export function getScreenSnapshot(): ScreenSnapshot | undefined {
  if (screenSnapshot) return screenSnapshot;
  if (!canMatchMedia()) return undefined;
  return readScreen();
}

/** O maior breakpoint que casa; `base` abaixo de `sm`. */
export function screenName(up: ScreenSnapshot): KitBreakpointName {
  let name: KitBreakpointName = "base";
  for (const breakpoint of kitBreakpoints) if (up[breakpoint]) name = breakpoint;
  return name;
}

/**
 * Leitura pontual do breakpoint, sem assinar: pelo snapshot quando há assinante,
 * senão direto. Sem `matchMedia`, desktop (`true`).
 */
export function readBreakpoint(breakpoint: KitBreakpoint): boolean {
  return getScreenSnapshot()?.[breakpoint] ?? true;
}
