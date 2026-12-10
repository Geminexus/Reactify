import { createContext } from "react";

/**
 * Marca, para a árvore de dentro, que o `KitProvider` da raiz já monta o
 * `Toaster`. Interno: só o provider a escreve. Fica neste módulo folha para o
 * primitivo e o host o importarem sem ciclo.
 */
export const ToasterMountedContext = createContext(false);

// Hosts de toast montados agora (o do provider e o `<Toaster />` do app), com
// o `duration` e o `actionDuration` que cada um configurou.
const mountedHosts = new Set<{ duration?: number; actionDuration?: number }>();

/** Registra um host montado; devolve a função que o desregistra. Interno. */
export function registerToasterHost(duration?: number, actionDuration?: number): () => void {
  const host = { duration, actionDuration };
  mountedHosts.add(host);
  return () => {
    mountedHosts.delete(host);
  };
}

/** Há algum host de toast montado? Sem ele, `toast()` não aparece em lugar nenhum. */
export function hasToasterHost(): boolean {
  return mountedHosts.size > 0;
}

function longestOf(
  pick: (host: { duration?: number; actionDuration?: number }) => number | undefined,
) {
  let longest: number | undefined;
  for (const host of mountedHosts) {
    const value = pick(host);
    if (value !== undefined && (longest === undefined || value > longest)) longest = value;
  }
  return longest;
}

/** O maior `duration` configurado nos hosts montados, ou `undefined` se nenhum configurou. */
export function toasterHostDuration(): number | undefined {
  return longestOf((host) => host.duration);
}

/** O maior `actionDuration` configurado nos hosts montados, ou `undefined` se nenhum configurou. */
export function toasterHostActionDuration(): number | undefined {
  return longestOf((host) => host.actionDuration);
}
