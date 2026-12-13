import type { ReactElement } from "react";

/** Fase de um item na lista: entrando, saindo ou parado (`undefined`). */
export type PresenceState = "enter" | "exit" | undefined;

/** Um item desenhado pela `PresenceList`: o elemento e a fase dele. */
export interface PresenceEntry {
  key: string;
  element: ReactElement;
  state: PresenceState;
}

/** Se há animação de entrada e de saída (as durações dos tokens não são 0). */
export interface PresenceMotion {
  enter: boolean;
  exit: boolean;
}

/** A primeira renderização: tudo parado, nada anima. */
export function initialPresence(elements: readonly ReactElement[]): PresenceEntry[] {
  return elements.map((element) => ({ key: String(element.key), element, state: undefined }));
}

/**
 * Junta o que estava na tela com os filhos novos. O item que continua guarda
 * a fase e recebe o elemento novo; o que chegou (ou voltou durante a saída)
 * entra com `enter`; o que sumiu fica com `exit` e o elemento antigo, logo
 * depois do vizinho que o precedia. `motion` só é lido quando o conjunto de
 * chaves mudou: ler os tokens custa um `getComputedStyle`.
 */
export function mergePresence(
  previous: readonly PresenceEntry[],
  elements: readonly ReactElement[],
  motion: () => PresenceMotion,
): PresenceEntry[] {
  const before = new Map(previous.map((entry) => [entry.key, entry]));
  const keys = new Set(elements.map((element) => String(element.key)));
  // Com algum item saindo, a leitura vale também: ele pode estar voltando.
  const changed =
    keys.size !== previous.length ||
    previous.some((entry) => entry.state === "exit" || !keys.has(entry.key));
  const { enter, exit } = changed ? motion() : { enter: false, exit: false };
  const next: PresenceEntry[] = elements.map((element) => {
    const key = String(element.key);
    const old = before.get(key);
    const state = old && old.state !== "exit" ? old.state : enter ? "enter" : undefined;
    return { key, element, state };
  });
  if (!exit) return next;
  previous.forEach((entry, index) => {
    if (keys.has(entry.key)) return;
    next.splice(anchorIndex(previous, index, next), 0, { ...entry, state: "exit" });
  });
  return next;
}

// Onde o item que sai fica: logo depois do vizinho de antes que ainda está na
// lista (ou no começo, se nenhum ficou).
function anchorIndex(
  previous: readonly PresenceEntry[],
  index: number,
  next: readonly PresenceEntry[],
): number {
  for (let i = index - 1; i >= 0; i--) {
    const at = next.findIndex((entry) => entry.key === previous[i].key);
    if (at >= 0) return at + 1;
  }
  return 0;
}

/**
 * Fecha a fase de um item: o que saía deixa a lista; o que entrava fica
 * parado. Devolve a mesma lista quando nada muda (sem renderização à toa).
 */
export function settlePresence(
  entries: PresenceEntry[],
  key: string,
  state: "enter" | "exit",
): PresenceEntry[] {
  const index = entries.findIndex((entry) => entry.key === key && entry.state === state);
  if (index < 0) return entries;
  if (state === "exit") return entries.filter((_, at) => at !== index);
  return entries.map((entry, at) => (at === index ? { ...entry, state: undefined } : entry));
}
