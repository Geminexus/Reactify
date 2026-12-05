import { apiDocNames } from "../api/api-doc";
import type { TocItem } from "../lib/mdx-toc";
import type { DocSection } from "./define";
import { exampleIdSet } from "./examples";

/**
 * Um primitivo na página da família: o título (o nome dele), uma frase, um
 * exemplo pequeno e as exportações principais, cada uma com a tabela de API
 * (`/api/primitives/<Nome>.json`).
 */
export interface PrimitiveSection extends DocSection {
  /** Nomes exportados por `@geminexus/reactify/primitives` (`Input`, `InputGroupAddon`). */
  api: string[];
}

/**
 * A página de uma família de primitivos (V13b): o primitivo é camada de
 * customização, sem página própria; a família junta os da mesma ideia
 * (entradas, sobreposição, conteúdo…). `name`, `slug` e `summary` são texto
 * literal no arquivo: o menu os lê sem executá-lo.
 */
export interface PrimitiveFamilyDoc {
  name: string;
  slug: string;
  /** Uma frase, Markdown em linha. */
  summary: string;
  sections: PrimitiveSection[];
}

/** O id da âncora de um primitivo na página (`input`, `input-group`). */
export function primitiveAnchor(title: string): string {
  return title
    .replace(/([a-z0-9])([A-Z])/g, "$1-$2")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

/** O sumário da página: um item por primitivo. */
export function primitiveFamilyToc(doc: PrimitiveFamilyDoc): TocItem[] {
  return doc.sections.map((section) => ({
    id: primitiveAnchor(section.title),
    title: section.title,
    level: 2,
  }));
}

/**
 * Declara a página de uma família de primitivos
 * (`content/<idioma>/primitivos/<slug>.doc.ts`). Devolve o próprio doc; em
 * dev, avisa por `console.error` a API sem JSON e o exemplo sem arquivo.
 *
 * @example
 * export default definePrimitiveFamily({ name: "Entradas", slug: "entradas", summary: "…", sections: [] });
 */
export function definePrimitiveFamily(doc: PrimitiveFamilyDoc): PrimitiveFamilyDoc {
  if (!import.meta.env.DEV) return doc;
  const where = `definePrimitiveFamily("${doc.slug}")`;
  const apis = apiDocNames();
  const examples = exampleIdSet();
  for (const section of doc.sections) {
    for (const name of section.api) {
      if (apis.size > 0 && !apis.has(`primitives/${name}`)) {
        console.error(
          `${where}: o primitivo "${name}" não tem API gerada. Use o nome exportado por @geminexus/reactify/primitives.`,
        );
      }
    }
    if (!examples.has(section.example.id)) {
      console.error(
        `${where}: o exemplo "${section.example.id}" não tem arquivo. Crie examples/<slug>/<nome>.example.tsx (o id é "<slug>-<nome>").`,
      );
    }
  }
  return doc;
}
