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
  type: "mdxJsxFlowElement" | "mdxJsxTextElement";
  name: string | null;
  attributes: { type: string; name?: string; value?: unknown }[];
}

// O `<DocExample>` de um nó, ou `undefined`. No meio de um parágrafo ele
// lança: a moldura e o `h3` são bloco, e o `<p>` em volta seria HTML inválido.
function docExampleOf(node: unknown): JsxNode | undefined {
  const jsx = node as JsxNode;
  if (jsx.name !== "DocExample") return undefined;
  if (jsx.type === "mdxJsxTextElement") {
    throw new Error(
      "<DocExample> é bloco: deixe-o sozinho na linha, com uma linha em branco antes e depois (no meio de um parágrafo, o MDX o põe dentro de um <p>).",
    );
  }
  return jsx.type === "mdxJsxFlowElement" ? jsx : undefined;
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
  // Os `id` da página, os dos títulos e os escritos à mão num `DocExample`,
  // reservados antes de gerar qualquer âncora.
  const used = new Set<string>();
  // Dono de cada `id` escrito à mão: dois exemplos na mesma âncora fariam o
  // link do sumário levar sempre ao primeiro.
  const handWritten = new Map<string, string>();
  visit(tree, (node) => {
    if (node.type === "element" && typeof node.properties.id === "string") {
      used.add(node.properties.id);
    }
    const jsx = docExampleOf(node);
    const own = jsx?.attributes.find((item) => item.name === "id")?.value;
    if (typeof own !== "string") return;
    const title = jsx?.attributes.find((item) => item.name === "title")?.value;
    // O título que não é texto (uma expressão) vira um rótulo, não `[object Object]`.
    const label = typeof title === "string" ? `title="${title}"` : "sem título literal";
    if (handWritten.has(own)) {
      throw new Error(
        `<DocExample ${label}>: o id="${own}" já é do <DocExample ${handWritten.get(own)}>. Dê outro id a um dos dois, ou tire-o para gerar um do título.`,
      );
    }
    handWritten.set(own, label);
    used.add(own);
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
    const jsx = docExampleOf(node);
    if (!jsx) return;
    const title = jsx.attributes.find((item) => item.name === "title")?.value;
    if (typeof title !== "string") return;
    // Âncora escrita à mão (`id="…"`) vale como veio.
    const own = jsx.attributes.find((item) => item.name === "id");
    if (own !== undefined && typeof own.value !== "string") {
      throw new Error(
        `<DocExample title="${title}">: escreva a âncora em texto, id="…" (o sumário a lê sem executar o MDX), ou tire-a para gerar uma do título.`,
      );
    }
    if (typeof own?.value === "string") {
      toc.push({ id: own.value, title, level: 3 });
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
