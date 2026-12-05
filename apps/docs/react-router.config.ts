import type { Config } from "@react-router/dev/config";

/**
 * Prefixo do site publicado (`DOCS_BASE=/reactify/` no Pages); padrão `/`.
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
} satisfies Config;
