import { use } from "react";

/**
 * A API de uma peça, gerada dos tipos do kit por `scripts/build-api.mjs`
 * (antes do `dev` e do `build`). O mesmo JSON alimenta a tabela e sai em
 * `/api/<Nome>.json` (primitivos em `/api/primitives/<Nome>.json`).
 */
export interface ApiDoc {
  name: string;
  description: string;
  /** O módulo do import: `@geminexus/reactify` ou `@geminexus/reactify/primitives`. */
  import: string;
  props: { name: string; type: string; default?: string; description: string; required: boolean }[];
  /** As props `on*`. */
  events: { name: string; type: string; description: string }[];
  /** As chaves do tipo de `slots`. */
  slots: string[];
  /** As partes de `classNames` (`<nome>Parts`). */
  parts: string[];
}

/** Os nomes gerados: componentes (com página) e primitivos. */
export interface ApiIndex {
  components: string[];
  primitives: string[];
}

// Um módulo por JSON, carregado só quando pedido (o índice fica fora).
const modules = import.meta.glob<ApiDoc>(
  ["../../generated/api/**/*.json", "!../../generated/api/index.json"],
  { import: "default" },
);

const prefix = "../../generated/api/";
const cache = new Map<string, Promise<ApiDoc | undefined>>();

/**
 * A API de uma peça pelo caminho do JSON (`Button`, `primitives/Button`);
 * `undefined` quando não existe. A promessa fica em cache: o `use` do React
 * recebe sempre a mesma.
 */
export function loadApiDoc(name: string): Promise<ApiDoc | undefined> {
  let pending = cache.get(name);
  if (!pending) {
    const load = modules[`${prefix}${name}.json`];
    pending = load ? load() : Promise.resolve(undefined);
    cache.set(name, pending);
  }
  return pending;
}

/** `loadApiDoc` dentro de um componente (suspende até o JSON chegar). */
export function useApiDoc(name: string): ApiDoc | undefined {
  return use(loadApiDoc(name));
}

/** O endereço público do JSON da peça, com a base do site. */
export function apiJsonHref(name: string): string {
  return `${import.meta.env.BASE_URL}api/${name}.json`;
}
