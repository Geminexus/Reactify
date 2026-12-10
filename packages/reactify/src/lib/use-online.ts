import { useSyncExternalStore } from "react";

const listeners = new Set<() => void>();
let attached = false;

function notify() {
  listeners.forEach((listener) => listener());
}

function subscribe(listener: () => void): () => void {
  listeners.add(listener);
  // Um ouvinte por evento para a página toda.
  if (!attached) {
    window.addEventListener("online", notify);
    window.addEventListener("offline", notify);
    attached = true;
  }
  return () => {
    listeners.delete(listener);
    if (listeners.size === 0 && attached) {
      window.removeEventListener("online", notify);
      window.removeEventListener("offline", notify);
      attached = false;
    }
  };
}

const getSnapshot = () => navigator.onLine;
const getServerSnapshot = () => true;

/**
 * Se o aparelho está com rede (`navigator.onLine`), atualizado pelos eventos
 * `online` e `offline`. No servidor e antes de hidratar, `true`. Não diz se o
 * servidor responde: falha de requisição é do `QueryState`.
 *
 * @example
 * const online = useOnline();
 */
export function useOnline(): boolean {
  return useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);
}
