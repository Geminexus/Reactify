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
  /**
   * As props declaradas no kit (as variantes do `cva` contam). `type` é o
   * tipo como o TS escreve, numa linha; `default` é um literal de JS (string
   * com aspas duplas, número, booleano, objeto) e falta quando o padrão não é
   * um literal.
   */
  props: { name: string; type: string; default?: string; description: string; required: boolean }[];
  /** As props `on*`. */
  events: { name: string; type: string; description: string }[];
  /** As chaves do tipo de `slots`. */
  slots: string[];
  /** As chaves do tipo de `classNames`, na ordem de `<nome>Parts` quando a lista existe. */
  parts: string[];
  /**
   * Os pacotes cujas props a peça também aceita e repassa (`react` para as
   * nativas do elemento, `@base-ui/react`); elas não entram em `props`.
   */
  inherits: string[];
  /**
   * Exportada pela raiz, mas só o kit a usa (`@internal` no TSDoc, como os
   * `*FieldRenderer`): fica fora das listas para agentes e de "todas as peças".
   */
  internal?: true;
}

/** O `/api/index.json`: a versão do formato e os nomes gerados. */
export interface ApiIndex {
  /** Muda quando o formato do `ApiDoc` quebra. */
  version: number;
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

/**
 * Os padrões das props como valores (`"outlined"`, `false`, `3`). O padrão
 * que não é JSON (objeto escrito como JS) fica de fora.
 */
export function apiDefaults(doc: ApiDoc): Record<string, unknown> {
  const defaults: Record<string, unknown> = {};
  for (const prop of doc.props) {
    if (prop.default === undefined) continue;
    try {
      defaults[prop.name] = JSON.parse(prop.default);
    } catch {
      // Literal de JS que o JSON não lê: o playground o trata como sem padrão.
    }
  }
  return defaults;
}

/**
 * O recorte da API que a página de componente usa: o nome, o import, a 1ª
 * frase do TSDoc (numa linha) e os padrões. É o que o loader serializa, em
 * vez do `ApiDoc` inteiro.
 */
export interface ApiSummary {
  name: string;
  import: string;
  description: string;
  defaults: Record<string, unknown>;
}

export function apiSummary(doc: ApiDoc): ApiSummary {
  const paragraph = doc.description
    .split(/\n\s*\n/)[0]
    .replace(/\s*\n\s*/g, " ")
    .trim();
  return {
    name: doc.name,
    import: doc.import,
    description: paragraph.split(/(?<=[.!?])\s/)[0] ?? "",
    defaults: apiDefaults(doc),
  };
}

/** Os nomes com JSON gerado (`Button`, `primitives/Button`), sem carregar nenhum. */
export function apiDocNames(): ReadonlySet<string> {
  return new Set(
    Object.keys(modules).map((file) => file.slice(prefix.length).replace(/\.json$/, "")),
  );
}

/** `loadApiDoc` dentro de um componente (suspende até o JSON chegar). */
export function useApiDoc(name: string): ApiDoc | undefined {
  return use(loadApiDoc(name));
}

/** O endereço público do JSON da peça, com a base do site. */
export function apiJsonHref(name: string): string {
  return `${import.meta.env.BASE_URL}api/${name}.json`;
}
