import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import mdx from "@mdx-js/rollup";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import rehypeSlug from "rehype-slug";
import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import { defineConfig } from "vite";

import { kitAlias } from "../storybook/.storybook/kit-alias.ts";
import { apiCatalog } from "./app/lib/catalog-plugin.ts";
import { contentIndex } from "./app/lib/content-plugin.ts";
import { fillApiFactTags, remarkApiFacts } from "./app/api/api-facts.ts";
import { regionFilesOf, remarkCodeRegion } from "./app/lib/code-region.ts";
import { rehypeToc } from "./app/lib/mdx-toc.ts";
import { docsBase } from "./react-router.config.ts";

const contentDir = path.resolve(import.meta.dirname, "content");
const examplesDir = path.resolve(import.meta.dirname, "examples");
const apiDir = path.resolve(import.meta.dirname, "generated/api");

// O texto de um arquivo de `examples/` para a cerca que pede uma região.
const readExample = (file: string) => {
  const full = path.join(examplesDir, file);
  return existsSync(full) ? readFileSync(full, "utf8") : undefined;
};

// A API gerada de uma peça, para o fato citado no texto (`<ApiDefault of="Page.width" />`).
const readApi = (name: string) => {
  const full = path.join(apiDir, `${name}.json`);
  return existsSync(full) ? JSON.parse(readFileSync(full, "utf8")) : undefined;
};

export default defineConfig({
  // O mesmo prefixo do `basename` do React Router: os assets saem dele.
  base: docsBase,
  // O idioma de teste (`DOCS_TEST_LOCALE=1`, só no build do e2e) no bundle:
  // `app/lib/locale.ts` lê esta constante.
  define: { __DOCS_TEST_LOCALE__: JSON.stringify(process.env.DOCS_TEST_LOCALE === "1") },
  plugins: [
    // O MDX depende dos arquivos que as cercas de região citam: no dev, mudar
    // só a região no exemplo atualiza a página (o `remark` lê o arquivo do
    // disco, fora do grafo do Vite).
    {
      name: "docs-region-deps",
      enforce: "pre",
      transform(code, id) {
        if (!id.split("?")[0].endsWith(".mdx")) return;
        for (const file of regionFilesOf(code)) this.addWatchFile(path.join(examplesDir, file));
      },
    },
    // O fato da API no texto do `.doc.tsx` (`text: '… <ApiDefault of="Card.variant" />'`):
    // a mesma marcação do MDX, trocada no fonte pelo fato da API gerada.
    {
      name: "docs-api-fact-tags",
      enforce: "pre",
      transform(code, id) {
        if (!/\.doc\.tsx?$/.test(id.split("?")[0])) return;
        const next = fillApiFactTags(code, readApi);
        return next === code ? undefined : { code: next, map: null };
      },
    },
    // O MDX vem antes do React Router: a página `.mdx` é um módulo de rota, e o
    // plugin do React Router lê as exportações (como o `handle` do sumário)
    // do JS já compilado.
    {
      enforce: "pre",
      ...mdx({
        providerImportSource: "@mdx-js/react",
        // O GFM dá as tabelas do texto corrido, como no `.md` da página; a
        // cerca `file=examples/…#região` sai com o trecho do exemplo real.
        remarkPlugins: [
          remarkFrontmatter,
          remarkGfm,
          [remarkCodeRegion, { read: readExample }],
          // O fato da API no texto (`<ApiDefault of="Page.width" />`) sai da API gerada.
          [remarkApiFacts, { load: readApi }],
        ],
        rehypePlugins: [rehypeSlug, rehypeToc],
      }),
    },
    contentIndex(contentDir, examplesDir),
    apiCatalog(path.resolve(import.meta.dirname, "generated/api")),
    tailwindcss(),
    reactRouter(),
  ],
  build: {
    rolldownOptions: {
      output: {
        // As deps pesadas que o kit usa em toda página (o Base UI com o
        // Floating UI e o motion) saem em chunks próprios: nenhum passa de
        // 500 kB e o cache de uma não cai quando o site muda.
        codeSplitting: {
          groups: [
            { name: "base-ui", test: /node_modules[\\/](@base-ui|@floating-ui|tabbable)[\\/]/ },
            {
              name: "motion",
              test: /node_modules[\\/](motion-dom|motion-utils|framer-motion)[\\/]/,
            },
          ],
        },
      },
    },
  },
  // O site importa o kit pelos caminhos públicos, resolvidos no fonte do
  // pacote: uma cópia só do kit e HMR sem build (o `tsconfig.json` tem os
  // `paths` equivalentes).
  resolve: { alias: kitAlias(path.resolve(import.meta.dirname, "../../packages/reactify/src")) },
  // Docker com bind mount: sem polling o dev não vê edição do host. As pastas
  // de build (`build`, `build-e2e`, `build-agent-guide`, `build-shots`, `build-pages`) ficam
  // fora: milhares de arquivos lidos a cada 300 ms, sem nada que o dev use.
  server: {
    watch: {
      usePolling: true,
      interval: 300,
      ignored: [path.join(import.meta.dirname, "build*/**")],
    },
  },
});
