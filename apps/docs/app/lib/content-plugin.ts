import { readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

import { DOC_FILE, readContent } from "./content-source.ts";

const VIRTUAL_ID = "virtual:docs-content";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;
const SOURCES_ID = "virtual:docs-mdx-sources";
const RESOLVED_SOURCES_ID = `\0${SOURCES_ID}`;

/**
 * Plugin do índice do conteúdo: `virtual:docs-content` exporta `entries`
 * (`ContentEntry[]`), o frontmatter de todas as páginas, lido no Node. O menu
 * e o anterior/próxima leem o índice sem carregar o corpo de cada página.
 * `virtual:docs-mdx-sources` exporta `sources` (o texto de cada `.mdx`, pelo
 * caminho em `content/`), só para as rotas dos `.md` (no servidor).
 * Mudar uma página no dev invalida os dois e recarrega; criar ou apagar uma
 * reinicia o servidor (as rotas mudam). Criar ou apagar um exemplo de
 * `examplesDir` também reinicia: a rota `/_exemplo/<id>` só existe com algum.
 */
export function contentIndex(contentDir: string, examplesDir: string): Plugin {
  const inContent = (file: string) =>
    file.startsWith(contentDir + path.sep) && (file.endsWith(".mdx") || DOC_FILE.test(file));
  const isExample = (file: string) =>
    file.startsWith(examplesDir + path.sep) && file.endsWith(".example.tsx");
  return {
    name: "docs-content-index",
    resolveId(id) {
      if (id === VIRTUAL_ID) return RESOLVED_ID;
      return id === SOURCES_ID ? RESOLVED_SOURCES_ID : undefined;
    },
    load(id) {
      if (id === RESOLVED_SOURCES_ID) {
        const sources = Object.fromEntries(
          readContent(contentDir)
            .filter((page) => page.kind === "mdx")
            .map((page) => [page.file, readFileSync(path.join(contentDir, page.file), "utf8")]),
        );
        return `export const sources = ${JSON.stringify(sources)};`;
      }
      if (id !== RESOLVED_ID) return undefined;
      const entries = readContent(contentDir).map((page) => page.entry);
      return `export const entries = ${JSON.stringify(entries)};`;
    },
    configureServer(server) {
      const reload = (file: string) => {
        if (!inContent(file)) return;
        for (const environment of Object.values(server.environments)) {
          for (const id of [RESOLVED_ID, RESOLVED_SOURCES_ID]) {
            const module = environment.moduleGraph.getModuleById(id);
            if (module) environment.moduleGraph.invalidateModule(module);
          }
        }
        server.ws.send({ type: "full-reload" });
      };
      // Página nova ou apagada muda as rotas, que o `app/routes.ts` lê do
      // disco ao subir: o servidor reinicia para relê-las.
      const restart = (file: string) => {
        if (inContent(file) || isExample(file)) void server.restart();
      };
      server.watcher.on("add", restart);
      server.watcher.on("change", reload);
      server.watcher.on("unlink", restart);
    },
  };
}
