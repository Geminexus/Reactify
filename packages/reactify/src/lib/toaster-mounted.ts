import { createContext } from "react";

/**
 * Marca, para a árvore de dentro, que o `KitProvider` da raiz já monta o
 * `Toaster`. Interno: só o provider a escreve. Fica neste módulo folha para o
 * primitivo e o host o importarem sem ciclo.
 */
export const ToasterMountedContext = createContext(false);

// Hosts de toast montados agora (o do provider e o `<Toaster />` do app).
let mountedHosts = 0;

/** Registra um host montado; devolve a função que o desregistra. Interno. */
export function registerToasterHost(): () => void {
  mountedHosts += 1;
  return () => {
    mountedHosts -= 1;
  };
}

/** Há algum host de toast montado? Sem ele, `toast()` não aparece em lugar nenhum. */
export function hasToasterHost(): boolean {
  return mountedHosts > 0;
}
