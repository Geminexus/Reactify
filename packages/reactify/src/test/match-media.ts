import { vi } from "vitest";

type Matcher = boolean | ((query: string) => boolean);

const resolve = (matcher: Matcher, query: string) =>
  typeof matcher === "function" ? matcher(query) : matcher;

/**
 * Se a consulta de breakpoint casa numa tela de `width` px (rem de 16px), como o
 * navegador: `(min-width: 48rem)` e a negação `not all and (min-width: 48rem)`.
 * Consulta de outro formato não casa.
 */
export function matchesWidth(query: string, width: number): boolean {
  const match = /\(min-width: (\d+(?:\.\d+)?)(rem|px)\)/.exec(query);
  if (!match) return false;
  const px = Number(match[1]) * (match[2] === "rem" ? 16 : 1);
  return width >= px !== query.startsWith("not all and ");
}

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
