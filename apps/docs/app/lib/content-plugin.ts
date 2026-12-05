import path from "node:path";
import type { Plugin } from "vite";

import { readContent } from "./content-source.ts";

const VIRTUAL_ID = "virtual:docs-content";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/**
 * Plugin do índice do conteúdo: `virtual:docs-content` exporta `entries`
 * (`ContentEntry[]`), o frontmatter de todas as páginas, lido no Node. O menu
 * e o anterior/próxima leem o índice sem carregar o corpo de cada página.
 * Mudar uma página no dev invalida o índice e recarrega.
 */
export function contentIndex(contentDir: string): Plugin {
  const inContent = (file: string) =>
    file.startsWith(contentDir + path.sep) && file.endsWith(".mdx");
  return {
    name: "docs-content-index",
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      const entries = readContent(contentDir).map((page) => page.entry);
      return `export const entries = ${JSON.stringify(entries)};`;
    },
    configureServer(server) {
      const reload = (file: string) => {
        if (!inContent(file)) return;
        for (const environment of Object.values(server.environments)) {
          const module = environment.moduleGraph.getModuleById(RESOLVED_ID);
          if (module) environment.moduleGraph.invalidateModule(module);
        }
        server.ws.send({ type: "full-reload" });
      };
      server.watcher.on("add", reload);
      server.watcher.on("change", reload);
      server.watcher.on("unlink", reload);
    },
  };
}
