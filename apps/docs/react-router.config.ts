import path from "node:path";
import type { Config } from "@react-router/dev/config";

import { relocateBuild } from "./app/lib/relocate-build.ts";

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
  // As rotas vêm do conteúdo (`app/routes.ts`): pré-renderiza todas.
  async prerender({ getStaticPaths }) {
    return getStaticPaths();
  },
  // Com base, as páginas saem em `build/client/<base>/`: sobem para a raiz,
  // ao lado dos assets, e `build/client` fica pronto para publicar na base.
  buildEnd({ reactRouterConfig }) {
    relocateBuild(path.join(reactRouterConfig.buildDirectory, "client"), docsBase);
  },
} satisfies Config;
