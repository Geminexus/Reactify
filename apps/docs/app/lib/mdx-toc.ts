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

// O elemento JSX do MDX como chega ao hast (`mdx-jsx`), só com o que o sumário lê.
interface JsxNode {
  type: "mdxJsxFlowElement";
  name: string | null;
  attributes: { type: string; name?: string; value?: unknown }[];
}

// A âncora de um título, como a do `rehype-slug`: minúsculas, sem pontuação
// e com hífen no lugar do espaço (os acentos ficam).
function slug(text: string): string {
  return text
    .toLowerCase()
    .trim()
    .replace(/[^\p{L}\p{N}\s-]/gu, "")
    .replace(/\s/g, "-");
}

/**
 * O sumário de uma página MDX, na ordem do texto: os `h2` e `h3` (com o `id`
 * que o `rehype-slug` pôs) e o título de cada `<DocExample title="…">` como
 * `h3`. O `DocExample` ganha o atributo `id` (a âncora do `h3` dele), sem
 * repetir nenhum `id` da página.
 */
export function collectToc(tree: Root): TocItem[] {
  const used = new Set<string>();
  visit(tree, "element", (node) => {
    if (typeof node.properties.id === "string") used.add(node.properties.id);
  });
  const toc: TocItem[] = [];
  visit(tree, (node) => {
    if (node.type === "element") {
      if (node.tagName !== "h2" && node.tagName !== "h3") return;
      const id = node.properties.id;
      if (typeof id !== "string") return;
      toc.push({ id, title: toString(node), level: node.tagName === "h2" ? 2 : 3 });
      return;
    }
    const jsx = node as unknown as JsxNode;
    if (jsx.type !== "mdxJsxFlowElement" || jsx.name !== "DocExample") return;
    const title = jsx.attributes.find((item) => item.name === "title")?.value;
    if (typeof title !== "string") return;
    // Âncora escrita à mão (`id="…"`) vale como veio.
    const own = jsx.attributes.find((item) => item.name === "id")?.value;
    if (typeof own === "string") {
      toc.push({ id: own, title, level: 3 });
      return;
    }
    const base = slug(title);
    let id = base;
    for (let count = 1; used.has(id); count += 1) id = `${base}-${count}`;
    used.add(id);
    jsx.attributes.push({ type: "mdxJsxAttribute", name: "id", value: id });
    toc.push({ id, title, level: 3 });
  });
  return toc;
}

/**
 * Plugin rehype das páginas MDX: junta o sumário (`collectToc`) e exporta
 * `handle = { toc }` do módulo. A página é uma rota do React Router: a casca
 * lê o sumário por `useMatches()`, já no HTML pré-renderizado.
 */
export function rehypeToc() {
  return (tree: Root) => {
    const toc = collectToc(tree);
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
