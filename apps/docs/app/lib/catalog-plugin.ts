import { existsSync, readFileSync } from "node:fs";
import path from "node:path";
import type { Plugin } from "vite";

import { firstSentence } from "../api/first-sentence.ts";

const VIRTUAL_ID = "virtual:api-catalog";
const RESOLVED_ID = `\0${VIRTUAL_ID}`;

/**
 * Plugin da lista de peças: `virtual:api-catalog` exporta `apis`, o nome, a
 * 1ª frase do TSDoc e o `internal` de cada componente do `ApiDoc` gerado
 * (`generated/api`), lidos no Node. "Todos os componentes" e a home leem a
 * lista sem carregar os 80 JSON no navegador.
 */
export function apiCatalog(generatedDir: string): Plugin {
  return {
    name: "docs-api-catalog",
    resolveId(id) {
      return id === VIRTUAL_ID ? RESOLVED_ID : undefined;
    },
    load(id) {
      if (id !== RESOLVED_ID) return undefined;
      const index = path.join(generatedDir, "index.json");
      const names: string[] = existsSync(index)
        ? (JSON.parse(readFileSync(index, "utf8")) as { components: string[] }).components
        : [];
      const apis = names.map((name) => {
        const doc = JSON.parse(readFileSync(path.join(generatedDir, `${name}.json`), "utf8")) as {
          description: string;
          internal?: true;
        };
        return {
          name,
          description: firstSentence(doc.description),
          ...(doc.internal ? { internal: true } : {}),
        };
      });
      return `export const apis = ${JSON.stringify(apis)};`;
    },
  };
}
