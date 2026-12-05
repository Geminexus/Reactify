import path from "node:path";
import mdx from "@mdx-js/rollup";
import { reactRouter } from "@react-router/dev/vite";
import tailwindcss from "@tailwindcss/vite";
import rehypeSlug from "rehype-slug";
import remarkFrontmatter from "remark-frontmatter";
import { defineConfig } from "vite";

import { kitAlias } from "../storybook/.storybook/kit-alias.ts";
import { contentIndex } from "./app/lib/content-plugin.ts";
import { rehypeToc } from "./app/lib/mdx-toc.ts";
import { docsBase } from "./react-router.config.ts";

const contentDir = path.resolve(import.meta.dirname, "content");

export default defineConfig({
  // O mesmo prefixo do `basename` do React Router: os assets saem dele.
  base: docsBase,
  plugins: [
    // O MDX vem antes do React Router: a página `.mdx` é um módulo de rota, e o
    // plugin do React Router lê as exportações (como o `handle` do sumário)
    // do JS já compilado.
    {
      enforce: "pre",
      ...mdx({
        providerImportSource: "@mdx-js/react",
        remarkPlugins: [remarkFrontmatter],
        rehypePlugins: [rehypeSlug, rehypeToc],
      }),
    },
    contentIndex(contentDir),
    tailwindcss(),
    reactRouter(),
  ],
  // O site importa o kit pelos caminhos públicos, resolvidos no fonte do
  // pacote: uma cópia só do kit e HMR sem build (o `tsconfig.json` tem os
  // `paths` equivalentes).
  resolve: { alias: kitAlias(path.resolve(import.meta.dirname, "../../packages/reactify/src")) },
  // Docker com bind mount: sem polling o dev não vê edição do host.
  server: { watch: { usePolling: true, interval: 300 } },
});
