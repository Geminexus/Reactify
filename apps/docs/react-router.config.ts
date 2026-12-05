import fs from "node:fs";
import path from "node:path";
import type { Config } from "@react-router/dev/config";

import { pageRoutes, readContent, readExampleIds } from "./app/lib/content-source.ts";
import { defaultLocale, locales } from "./app/lib/locale.ts";
import { relocateBuild } from "./app/lib/relocate-build.ts";

/**
 * As páginas de API (`/api/<Nome>`, e `/<idioma>/api/<Nome>`), uma por
 * componente do índice que o `scripts/build-api.mjs` grava antes do build.
 */
function apiPaths(): string[] {
  const index = path.join(import.meta.dirname, "generated/api/index.json");
  if (!fs.existsSync(index)) return [];
  const { components } = JSON.parse(fs.readFileSync(index, "utf8")) as { components: string[] };
  return locales.flatMap((locale) => {
    const prefix = locale === defaultLocale ? "" : `/${locale}`;
    return components.map((name) => `${prefix}/api/${name}`);
  });
}

/**
 * As páginas de componente (`/componentes/<slug>`, com a do pt-BR no prefixo
 * de cada idioma sem tradução) e o exemplo sozinho de cada arquivo de
 * `examples/` (`/_exemplo/<id>`).
 */
function componentPaths(): string[] {
  const docs = readContent(path.join(import.meta.dirname, "content")).filter(
    (page) => page.kind === "doc",
  );
  const examples = readExampleIds(path.join(import.meta.dirname, "examples"));
  return [
    ...pageRoutes(docs, locales).map((page) => page.path),
    ...examples.map((id) => `/_exemplo/${id}`),
  ];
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
  // As rotas vêm do conteúdo (`app/routes.ts`): pré-renderiza todas, mais a
  // API de cada componente (rota com parâmetro, fora do `getStaticPaths`).
  async prerender({ getStaticPaths }) {
    return [...getStaticPaths(), ...apiPaths(), ...componentPaths()];
  },
  // Com base, as páginas saem em `build/client/<base>/`: sobem para a raiz,
  // ao lado dos assets, e `build/client` fica pronto para publicar na base.
  buildEnd({ reactRouterConfig }) {
    relocateBuild(path.join(reactRouterConfig.buildDirectory, "client"), docsBase);
  },
} satisfies Config;
