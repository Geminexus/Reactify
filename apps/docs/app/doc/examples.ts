import type { ComponentType } from "react";

import { EXAMPLE_FILE } from "../lib/example-ids";
import { track } from "../lib/track";

type ExampleModule = { default: ComponentType };

// Um módulo por exemplo, carregado só quando pedido.
const modules = import.meta.glob<ExampleModule>("../../examples/*/*.example.tsx");

const prefix = "../../examples/";
const byId = new Map<string, () => Promise<ExampleModule>>();
const files = new Map<string, string>();
for (const [file, load] of Object.entries(modules)) {
  const match = EXAMPLE_FILE.exec(file.slice(prefix.length));
  if (!match) continue;
  const id = `${match[1]}-${match[2]}`;
  byId.set(id, load);
  files.set(id, file.slice("../../".length));
}

/** O arquivo do exemplo, relativo a `apps/docs` (`examples/button/acoes-do-pedido.example.tsx`). */
export function exampleFile(id: string): string | undefined {
  return files.get(id);
}

/** Os ids dos exemplos de `examples/`. */
export function exampleIdSet(): ReadonlySet<string> {
  return new Set(byId.keys());
}

const cache = new Map<string, Promise<ExampleModule>>();

/**
 * O módulo de um exemplo pelo id (`button-acoes-do-pedido`). A promessa fica
 * em cache e marcada (`track`): o `use` do React recebe sempre a mesma, e a
 * que o loader já esperou não suspende.
 */
export function loadExample(id: string): Promise<ExampleModule> {
  let pending = cache.get(id);
  if (!pending) {
    const load = byId.get(id);
    pending = track(
      load
        ? load()
        : Promise.reject(
            new Error(
              `Exemplo "${id}" sem arquivo: crie examples/<slug>/<nome>.example.tsx (o id é "<slug>-<nome>").`,
            ),
          ),
    );
    // Sem `catch`, a rejeição de um id que ninguém vai usar vira aviso no console.
    pending.catch(() => {});
    cache.set(id, pending);
  }
  return pending;
}

/** Se o exemplo existe. */
export function hasExample(id: string): boolean {
  return byId.has(id);
}
