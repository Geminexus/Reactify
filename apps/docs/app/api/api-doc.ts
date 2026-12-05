import { use } from "react";

import { firstSentence } from "./first-sentence";

/**
 * Um pedaço de código realçado no build (shiki, o tema dos blocos de código
 * do site): o texto, a cor no tema claro e no escuro (sem cor no espaço) e,
 * no nome de um tipo do dicionário, `ref`, o nome dele (`/api/tipos/<ref>`).
 */
export interface CodeToken {
  text: string;
  light?: string;
  dark?: string;
  ref?: string;
}

/** As linhas de tokens de um trecho de código. */
export type CodeLines = CodeToken[][];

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
  /** O tipo de cada slot (a função que troca a parte), pelo nome. */
  slotTypes?: Record<string, string>;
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
  /** Os tipos do dicionário que a API da peça cita (`KitVariant`, `ButtonPart`). */
  types?: string[];
  /**
   * Cada trecho de código da API realçado, pelo texto: o tipo das props, dos
   * eventos e dos slots (a união longa já quebrada em linhas), o padrão e o
   * uso (`slots.header`, `classNames.icon`).
   */
  highlight?: Record<string, CodeLines>;
}

/**
 * Um tipo do kit citado na API (`/api/types/<Nome>.json`): a definição (a
 * união de alias opaco sai expandida), o TSDoc e quem o cita. O tipo interno
 * (`internal`, sem `import`) entra quando um tipo público o cita.
 */
export interface TypeDoc {
  name: string;
  kind: "type" | "interface";
  import?: string;
  internal?: true;
  description: string;
  /** A declaração, em várias linhas. */
  definition: string;
  /** As peças que citam o tipo (`Button`, `primitives/Button`) e em quais props. */
  usedIn: { path: string; members: string[] }[];
  /** Os tipos do dicionário cuja definição cita este. */
  usedByTypes: string[];
  /** A definição realçada. */
  lines: CodeLines;
}

/** O `/api/index.json`: a versão do formato e os nomes gerados. */
export interface ApiIndex {
  /** Muda quando o formato do `ApiDoc` quebra. */
  version: number;
  components: string[];
  primitives: string[];
  /** Os tipos do dicionário (`types/<Nome>.json`). */
  types: string[];
}

// Um módulo por JSON, carregado só quando pedido (o índice e os tipos ficam fora).
const modules = import.meta.glob<ApiDoc>(
  [
    "../../generated/api/**/*.json",
    "!../../generated/api/index.json",
    "!../../generated/api/types/*.json",
  ],
  { import: "default" },
);

const typeModules = import.meta.glob<TypeDoc>("../../generated/api/types/*.json", {
  import: "default",
});
const typePrefix = "../../generated/api/types/";
const typeCache = new Map<string, Promise<TypeDoc | undefined>>();

/** Um tipo do dicionário pelo nome; `undefined` quando não existe. Em cache, como `loadApiDoc`. */
export function loadTypeDoc(name: string): Promise<TypeDoc | undefined> {
  let pending = typeCache.get(name);
  if (!pending) {
    const load = typeModules[`${typePrefix}${name}.json`];
    pending = load ? load() : Promise.resolve(undefined);
    typeCache.set(name, pending);
  }
  return pending;
}

/** Os nomes dos tipos do dicionário, sem carregar nenhum. */
export function typeDocNames(): string[] {
  return Object.keys(typeModules).map((file) =>
    file.slice(typePrefix.length).replace(/\.json$/, ""),
  );
}

/** O endereço público do JSON de um tipo, com a base do site. */
export function typeJsonHref(name: string): string {
  return `${import.meta.env.BASE_URL}api/types/${name}.json`;
}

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
  return {
    name: doc.name,
    import: doc.import,
    description: firstSentence(doc.description),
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
