import { vi } from "vitest";

type Matcher = boolean | ((query: string) => boolean);

const resolve = (matcher: Matcher, query: string) =>
  typeof matcher === "function" ? matcher(query) : matcher;

/**
 * matchMedia falso: cada consulta casa conforme `initial` (um booleano para
 * todas, ou uma função por consulta). Guarda os ouvintes e devolve a função
 * que troca o resultado e dispara `change` à mão. Desfaça com
 * `vi.unstubAllGlobals()`.
 */
export function stubMatchMedia(initial: Matcher) {
  const listeners = new Set<() => void>();
  let current = initial;
  vi.stubGlobal("matchMedia", (query: string) => ({
    get matches() {
      return resolve(current, query);
    },
    media: query,
    addEventListener: (_: string, listener: () => void) => listeners.add(listener),
    removeEventListener: (_: string, listener: () => void) => listeners.delete(listener),
  }));
  return (next: Matcher) => {
    current = next;
    for (const listener of listeners) listener();
  };
}
