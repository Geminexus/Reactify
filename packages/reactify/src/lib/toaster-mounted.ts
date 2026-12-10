import { createContext } from "react";

/**
 * Marca, para a árvore de dentro, que o `KitProvider` da raiz já monta o
 * `Toaster`. Interno: só o provider a escreve. Fica neste módulo folha para o
 * primitivo e o host o importarem sem ciclo.
 */
export const ToasterMountedContext = createContext(false);

// Hosts de toast montados agora (o do provider e o `<Toaster />` do app), com
// o `duration` que cada um configurou.
const mountedHosts = new Set<{ duration?: number }>();

// O `actionDuration` de cada host, à parte: o primitivo do sonner (legacy) não
// o conhece, então o `ToasterHost` o registra por conta própria.
const mountedActionDurations = new Set<{ actionDuration?: number }>();

/** Registra um host montado; devolve a função que o desregistra. Interno. */
export function registerToasterHost(duration?: number): () => void {
  const host = { duration };
  mountedHosts.add(host);
  return () => {
    mountedHosts.delete(host);
  };
}

/** Registra o `actionDuration` de um host montado; devolve a função que o desregistra. Interno. */
export function registerToasterActionDuration(actionDuration?: number): () => void {
  const entry = { actionDuration };
  mountedActionDurations.add(entry);
  return () => {
    mountedActionDurations.delete(entry);
  };
}

/** Há algum host de toast montado? Sem ele, `toast()` não aparece em lugar nenhum. */
export function hasToasterHost(): boolean {
  return mountedHosts.size > 0;
}

/** O maior `duration` configurado nos hosts montados, ou `undefined` se nenhum configurou. */
export function toasterHostDuration(): number | undefined {
  let longest: number | undefined;
  for (const host of mountedHosts) {
    if (host.duration !== undefined && (longest === undefined || host.duration > longest)) {
      longest = host.duration;
    }
  }
  return longest;
}

/** O maior `actionDuration` configurado nos hosts montados, ou `undefined` se nenhum configurou. */
export function toasterHostActionDuration(): number | undefined {
  let longest: number | undefined;
  for (const entry of mountedActionDurations) {
    const value = entry.actionDuration;
    if (value !== undefined && (longest === undefined || value > longest)) longest = value;
  }
  return longest;
}

// O `actionPlacement` de cada host, na ordem de montagem: vale o do último
// que configurou.
const mountedActionPlacements: { actionPlacement?: "start" | "end" }[] = [];

/** Registra o `actionPlacement` de um host montado; devolve a função que o desregistra. Interno. */
export function registerToasterActionPlacement(actionPlacement?: "start" | "end"): () => void {
  const entry = { actionPlacement };
  mountedActionPlacements.push(entry);
  return () => {
    const index = mountedActionPlacements.indexOf(entry);
    if (index >= 0) mountedActionPlacements.splice(index, 1);
  };
}

/** O `actionPlacement` do último host montado que o configurou, ou `undefined`. */
export function toasterHostActionPlacement(): "start" | "end" | undefined {
  for (let i = mountedActionPlacements.length - 1; i >= 0; i--) {
    const value = mountedActionPlacements[i]?.actionPlacement;
    if (value !== undefined) return value;
  }
  return undefined;
}
