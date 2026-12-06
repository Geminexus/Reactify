import path from "node:path";
import type { Config } from "@react-router/dev/config";

import {
  markdownRoutes,
  pageRoutes,
  readApiNames,
  readContent,
  readExampleIds,
  readTypeNames,
  usageFrameSlugs,
} from "./app/lib/content-source.ts";
import { typeSlug } from "./app/api/type-path.ts";
import { defaultLocale, locales } from "./app/lib/locale.ts";
import { relocateBuild, removeResourceData, writeNotFoundPage } from "./app/lib/relocate-build.ts";

/**
 * As páginas de API (`/api/<Nome>`, e `/<idioma>/api/<Nome>`), uma por
 * componente do índice que o `scripts/build-api.mjs` grava antes do build.
 */
const apiNames = () => readApiNames(path.join(import.meta.dirname, "generated/api"));

const typeNames = () => readTypeNames(path.join(import.meta.dirname, "generated/api"));

/** As páginas de API e as de cada tipo do kit (`/api/tipos/<Nome>`), por idioma. */
function apiPaths(): string[] {
  const components = apiNames();
  const types = typeNames();
  return locales.flatMap((locale) => {
    const prefix = locale === defaultLocale ? "" : `/${locale}`;
    return [
      ...components.map((name) => `${prefix}/api/${name}`),
      ...types.map((id) => `${prefix}/${typeSlug(id)}`),
    ];
  });
}

/**
 * As páginas de componente (`/componentes/<slug>`, com a do pt-BR no prefixo
 * de cada idioma sem tradução), o exemplo sozinho de cada arquivo de
 * `examples/` (`/_exemplo/<id>`) e o Uso de casca de cada página com
 * `usage.layout: "app"` (`/_uso/<slug>`).
 */
function componentPaths(): string[] {
  const docs = readContent(path.join(import.meta.dirname, "content")).filter(
    (page) => page.kind === "doc",
  );
  const examples = readExampleIds(path.join(import.meta.dirname, "examples"));
  return [
    ...pageRoutes(docs, locales).map((page) => page.path),
    ...examples.map((id) => `/_exemplo/${id}`),
    ...usageFrameSlugs(docs).map((slug) => `/_uso/${slug}`),
  ];
}

/**
 * Os textos para agentes: `llms.txt`, `llms-full.txt`, `llms-components.txt`
 * e o `.md` de cada página e de cada API (as mesmas rotas de `app/routes.ts`).
 */
function markdownPaths(): string[] {
  const content = readContent(path.join(import.meta.dirname, "content"));
  return markdownRoutes(content, locales, apiNames(), typeNames()).map((item) => item.path);
}

/**
 * Prefixo do site publicado (`DOCS_BASE=/Reactify/` no Pages); padrão `/`.
 * Sempre com barra no fim, como o `base` do Vite pede.
 */
const base = (process.env.DOCS_BASE ?? "").replace(/^\/+|\/+$/g, "");
export const docsBase = base === "" ? "/" : `/${base}/`;

export default {
  // Site estático: toda rota sai em HTML no build (sem 404 de SPA no Pages).
  ssr: false,
  basename: docsBase,
  // `DOCS_BUILD_DIR=build-e2e`: o build do e2e, com o idioma de teste, fica
  // fora do `build` publicável.
  buildDirectory: process.env.DOCS_BUILD_DIR || "build",
  // As rotas vêm do conteúdo (`app/routes.ts`): pré-renderiza todas, mais a
  // API de cada componente (rota com parâmetro, fora do `getStaticPaths`).
  async prerender({ getStaticPaths }) {
    return [...getStaticPaths(), ...apiPaths(), ...componentPaths(), ...markdownPaths()];
  },
  // Com base, as páginas saem em `build/client/<base>/`: sobem para a raiz,
  // ao lado dos assets, e `build/client` fica pronto para publicar na base.
  // Os textos para agentes são rotas de recurso: o `.data` que o React Router
  // grava ao lado de cada um não serve a ninguém e sai. O fallback de SPA
  // vira também o `404.html` que o Pages serve a todo endereço sem arquivo.
  buildEnd({ reactRouterConfig }) {
    const client = path.join(reactRouterConfig.buildDirectory, "client");
    relocateBuild(client, docsBase);
    removeResourceData(client, markdownPaths());
    writeNotFoundPage(client);
  },
} satisfies Config;
