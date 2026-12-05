import { valueToEstree } from "estree-util-value-to-estree";
import type { Root } from "hast";
import { toString } from "hast-util-to-string";
import { visit } from "unist-util-visit";

/** Um título do sumário "Nesta página". */
export interface TocItem {
  id: string;
  title: string;
  level: 2 | 3;
}

/**
 * Plugin rehype das páginas MDX: junta os `h2` e `h3` (com o `id` que o
 * `rehype-slug` pôs) e exporta `handle = { toc }` do módulo. A página é uma
 * rota do React Router: a casca lê o sumário por `useMatches()`, já no HTML
 * pré-renderizado.
 */
export function rehypeToc() {
  return (tree: Root) => {
    const toc: TocItem[] = [];
    visit(tree, "element", (node) => {
      if (node.tagName !== "h2" && node.tagName !== "h3") return;
      const id = node.properties.id;
      if (typeof id !== "string") return;
      toc.push({ id, title: toString(node), level: node.tagName === "h2" ? 2 : 3 });
    });
    tree.children.unshift({
      type: "mdxjsEsm",
      value: "",
      data: {
        estree: {
          type: "Program",
          sourceType: "module",
          body: [
            {
              type: "ExportNamedDeclaration",
              specifiers: [],
              attributes: [],
              declaration: {
                type: "VariableDeclaration",
                kind: "const",
                declarations: [
                  {
                    type: "VariableDeclarator",
                    id: { type: "Identifier", name: "handle" },
                    init: valueToEstree({ toc }),
                  },
                ],
              },
            },
          ],
        },
      },
    } as unknown as Root["children"][number]);
  };
}
