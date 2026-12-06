import type { ApiDoc } from "./api-doc";

// Fatos da API citados no texto corrido, lidos do JSON gerado dos tipos e do
// TSDoc do kit, nunca escritos à mão: o padrão de uma prop, os valores dela e
// os slots ou partes de uma peça. Nome que não existe lança com o que fazer.

/** Os tipos de fato que o MDX cita, pelo nome do componente do MDX. */
export const apiFactKinds = {
  ApiDefault: "default",
  ApiValues: "values",
  ApiSlots: "slots",
  ApiParts: "parts",
} as const;

export type ApiFactTag = keyof typeof apiFactKinds;
export type ApiFactKind = (typeof apiFactKinds)[ApiFactTag];

/** A referência de um fato: `Page.width` (prop) ou `DataTable` (peça). */
export interface ApiFactRef {
  component: string;
  prop?: string;
}

/**
 * Lê o `of` de um fato. `default` e `values` pedem `Peça.prop`; `slots` e
 * `parts`, só a peça.
 *
 * @example parseApiFactRef("Page.width", "default") // { component: "Page", prop: "width" }
 */
export function parseApiFactRef(of: string, kind: ApiFactKind): ApiFactRef {
  const [component, prop, ...rest] = of.split(".");
  const needsProp = kind === "default" || kind === "values";
  if (!component || rest.length > 0 || (needsProp ? !prop : prop !== undefined)) {
    throw new Error(
      needsProp
        ? `of="${of}": escreva a peça e a prop, como of="Page.width".`
        : `of="${of}": escreva só a peça, como of="DataTable".`,
    );
  }
  return { component, prop };
}

/** Os valores de um tipo de união de literais (`"a" | "b"`), sem as aspas. */
function unionValues(type: string): string[] | undefined {
  const parts = type.split("|").map((part) => part.trim());
  return parts.every((part) => /^"[^"]*"$|^(true|false|\d+)$/.test(part))
    ? parts.map((part) => part.replace(/^"|"$/g, ""))
    : undefined;
}

/**
 * O fato pedido, como lista de textos para mostrar em código (`"full"`,
 * `summary`). Prop sem padrão literal, tipo que não é união de literais ou
 * nome inexistente lançam com o que fazer.
 */
export function apiFact(doc: ApiDoc, kind: ApiFactKind, ref: ApiFactRef): string[] {
  const where = ref.prop ? `${ref.component}.${ref.prop}` : ref.component;
  if (kind === "slots" || kind === "parts") {
    const items = kind === "slots" ? doc.slots : doc.parts;
    if (items.length === 0) throw new Error(`${where} não tem ${kind} na API gerada.`);
    return items;
  }
  const prop = doc.props.find((item) => item.name === ref.prop);
  if (!prop) {
    throw new Error(
      `${where}: a prop "${ref.prop}" não existe na API de ${ref.component} (/api/${ref.component}).`,
    );
  }
  if (kind === "default") {
    if (prop.default === undefined) {
      throw new Error(
        `${where} não tem padrão literal na API gerada: confira o TSDoc (@default) ou a desestruturação da peça.`,
      );
    }
    return [prop.default];
  }
  const values = unionValues(prop.resolvedType ?? prop.type);
  if (!values) {
    throw new Error(`${where}: o tipo (${prop.type}) não é uma lista de valores literais.`);
  }
  return values.map((value) => (/^(true|false|\d+)$/.test(value) ? value : `"${value}"`));
}

/** Um nó do mdast com o que a troca dos fatos usa. */
interface FactNode {
  type: string;
  name?: string | null;
  value?: string;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: FactNode[];
}

const factElements = new Set(["mdxJsxTextElement", "mdxJsxFlowElement"]);

// Os nós que trocam um `<ApiDefault of="…" />`: cada item em código, separados por vírgula.
function factNodes(items: readonly string[]): FactNode[] {
  return items.flatMap((item, index) => [
    ...(index > 0 ? [{ type: "text", value: ", " }] : []),
    { type: "inlineCode", value: item },
  ]);
}

/**
 * Troca, na árvore do MDX (mdast), cada `<ApiDefault>`, `<ApiValues>`,
 * `<ApiSlots>` e `<ApiParts>` pelo fato lido da API gerada. `load` devolve o
 * `ApiDoc` pelo nome, ou `undefined` (o que lança dizendo o que fazer).
 */
export async function fillApiFacts(
  tree: FactNode,
  load: (name: string) => ApiDoc | undefined | Promise<ApiDoc | undefined>,
): Promise<void> {
  const visit = async (node: FactNode) => {
    const children = node.children;
    if (!children) return;
    for (let index = 0; index < children.length; index += 1) {
      const child = children[index];
      const tag = child.name as ApiFactTag | undefined;
      if (factElements.has(child.type) && tag && Object.hasOwn(apiFactKinds, tag)) {
        const of = child.attributes?.find((item) => item.name === "of")?.value;
        if (typeof of !== "string") throw new Error(`<${tag}>: falta o of="Peça.prop".`);
        const kind = apiFactKinds[tag];
        const ref = parseApiFactRef(of, kind);
        const doc = await load(ref.component);
        if (!doc) {
          throw new Error(
            `<${tag} of="${of}">: sem API gerada para "${ref.component}". Use o nome exportado pelo kit (/api/<Nome>).`,
          );
        }
        const replacement = factNodes(apiFact(doc, kind, ref));
        // Sozinho numa linha, o elemento é bloco: o texto vai num parágrafo.
        const nodes =
          child.type === "mdxJsxFlowElement"
            ? [{ type: "paragraph", children: replacement }]
            : replacement;
        children.splice(index, 1, ...nodes);
        index += nodes.length - 1;
        continue;
      }
      await visit(child);
    }
  };
  await visit(tree);
}

/**
 * O plugin do remark que faz o `fillApiFacts` na compilação do MDX.
 *
 * @example remarkPlugins: [[remarkApiFacts, { load: (name) => readApi(name) }]]
 */
export function remarkApiFacts(options: {
  load: (name: string) => ApiDoc | undefined | Promise<ApiDoc | undefined>;
}) {
  return (tree: FactNode) => fillApiFacts(tree, options.load);
}
