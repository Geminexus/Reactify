import remarkFrontmatter from "remark-frontmatter";
import remarkGfm from "remark-gfm";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import remarkStringify from "remark-stringify";
import { unified } from "unified";
import { parse as parseYaml } from "yaml";

import { partRows, type ApiDoc, type ApiState, type TypeDoc } from "../api/api-doc";
import { typeJsonPath, typeJsonPattern, typeSlug } from "../api/type-path";
import type { CatalogGroup } from "../catalog/catalog";
import type { ComponentDoc, DocSection } from "../doc/define";
import type { PrimitiveFamilyDoc } from "../doc/primitive-family";
import type { SiteMessages } from "../i18n/pt-BR";
import { fillApiFacts } from "../api/api-facts";
import { fillCodeRegions } from "../lib/code-region";
import { exampleIdOf, examplePath } from "../lib/example-ids";
import { exampleSource } from "../lib/example-source";
import { importLines, type ImportItem } from "../lib/import-lines";
import { sectionIds, type SectionId } from "../lib/sections";
import { AGENT_GUIDE_FILE, markdownHref } from "./href";

// A doc em Markdown para agentes de IA: o `.md` de cada página, o
// `llms.txt` (o índice) e os arquivos que juntam as páginas. Funções puras:
// as rotas de recurso (`app/routes/llms.ts`) carregam os dados e as chamam.

/** O que toda conversão precisa: os textos do idioma e a base do site (`/`, `/Reactify/`). */
export interface MarkdownContext {
  messages: SiteMessages;
  base: string;
}

/**
 * O contexto da página de componente: `pageOf` dá o endereço da página de uma
 * peça do "Veja também" (`pageHrefOf`); sem página, o link vai à API.
 */
export interface ComponentMarkdownContext extends MarkdownContext {
  pageOf?: (name: string) => string | undefined;
}

/** Uma página em Markdown, como entra no `llms.txt` e nos arquivos juntos. */
export interface LlmsPage {
  /** O endereço da página, sem a base e sem o `.md` (`/componentes/chip`). */
  path: string;
  title: string;
  /** Uma frase, Markdown em linha. */
  description: string;
  /** A seção do menu; as páginas de API ficam em `api`, as de tipo em `types`. */
  section: SectionId | "api" | "types";
  /** Peça interna (`ApiDoc.internal`): o `.md` existe, mas fica fora das listas. */
  internal?: boolean;
  markdown: string;
}

export { markdownHref };

// Os links do site num texto Markdown (`[Cor](/estilos/cor)`) apontam para o `.md`.
function rewriteLinks(text: string, base: string): string {
  return text.replace(/\]\((\/(?!\/)[^)\s]*)\)/g, (_, href: string) => {
    return `](${markdownHref(href, base)})`;
  });
}

// ── tabelas ────────────────────────────────────────────────────────────────

// Uma célula de tabela numa linha só, com a barra escapada (a do GFM).
function cell(text: string): string {
  return text
    .replace(/\s*\n\s*/g, " ")
    .replace(/\|/g, "\\|")
    .trim();
}

// Código em linha numa célula; com crase no valor, a cerca fica dupla.
function codeCell(value: string): string {
  const text = cell(value);
  return text.includes("`") ? `\`\` ${text} \`\`` : `\`${text}\``;
}

function table(header: string[], rows: string[][]): string {
  return [
    `| ${header.join(" | ")} |`,
    `| ${header.map(() => "---").join(" | ")} |`,
    ...rows.map((row) => `| ${row.join(" | ")} |`),
  ].join("\n");
}

const heading = (depth: number, text: string) => `${"#".repeat(depth)} ${text}`;

// O nome da prop com as marcas: obrigatória e aceita breakpoint.
function propNameCell(prop: ApiDoc["props"][number], text: SiteMessages["api"]): string {
  const marks = [prop.required && text.required, prop.responsive && text.responsive].filter(
    (mark): mark is string => typeof mark === "string",
  );
  return marks.length > 0 ? `${codeCell(prop.name)} (${marks.join(", ")})` : codeCell(prop.name);
}

// Um `data-*` numa linha: o atributo, os valores do enumerado e quando vale.
function stateLine(state: ApiState): string {
  const values = state.values?.map((value) => `"${value}"`).join(" | ");
  return `\`${state.attr}\`${values ? ` (\`${values}\`)` : ""}: ${state.when}`;
}

/**
 * A API de uma peça em Markdown: Props e Eventos em tabela, Slots e Partes
 * em lista (cada parte com os `data-*` dela), com os títulos no nível
 * `depth` (2 na página de API, 3 dentro da página do componente). A mesma
 * informação da `ApiTable`, do mesmo `ApiDoc`.
 */
export function apiMarkdown(doc: ApiDoc, { messages, base }: MarkdownContext, depth = 2): string {
  const text = messages.api;
  const columns = text.columns;
  const blocks: string[] = [];

  blocks.push(heading(depth, text.tabs.props));
  if (doc.props.length === 0) blocks.push(text.empty.props);
  else {
    blocks.push(
      table(
        [columns.name, columns.type, columns.default, columns.description],
        doc.props.map((prop) => [
          propNameCell(prop, text),
          codeCell(prop.type),
          prop.default === undefined ? "—" : codeCell(prop.default),
          cell(prop.description),
        ]),
      ),
    );
  }
  if (doc.inherits.length > 0) blocks.push(text.inherits(doc.inherits));

  blocks.push(heading(depth, text.tabs.events));
  blocks.push(
    doc.events.length === 0
      ? text.empty.events
      : table(
          [columns.name, columns.type, columns.description],
          doc.events.map((event) => [
            codeCell(event.name),
            codeCell(event.type),
            cell(event.description),
          ]),
        ),
  );

  blocks.push(heading(depth, text.tabs.slots));
  blocks.push(
    doc.slots.length === 0
      ? text.empty.slots
      : doc.slots
          .map((name) => {
            const type = doc.slotTypes?.[name];
            return type ? `- \`slots.${name}\`: ${codeCell(type)}` : `- \`slots.${name}\``;
          })
          .join("\n"),
  );

  blocks.push(heading(depth, text.tabs.parts));
  const parts = partRows(doc);
  blocks.push(
    parts.length === 0
      ? text.empty.parts
      : parts
          .map((part) =>
            [`- \`${part.usage}\``, ...part.states.map((state) => `  - ${stateLine(state)}`)].join(
              "\n",
            ),
          )
          .join("\n"),
  );
  // Os tipos do kit citados, com o `.md` de cada um: o agente abre a definição.
  if (doc.types && doc.types.length > 0) {
    blocks.push(messages.llms.typesCited(typeLinks(doc.types, base)));
  }
  return blocks.join("\n\n");
}

// Os links Markdown para o `.md` de cada tipo, pela chave (`[KitVariant](/api/tipos/KitVariant.md)`).
function typeLinks(ids: readonly string[], base: string): string {
  return ids.map((id) => `[${id}](${markdownHref(`/${typeSlug(id)}`, base)})`).join(", ");
}

/**
 * A página de um tipo do kit em Markdown: título, TSDoc, import, a definição
 * num bloco `ts`, onde é usado (com o `.md` da API de cada peça; o
 * primitivo, com o da família dele, por `families`) e o link do JSON.
 */
export function typePageMarkdown(
  doc: TypeDoc,
  context: MarkdownContext,
  families: Readonly<Record<string, string>>,
): string {
  const { messages, base } = context;
  const text = messages.api.types;
  const json = `${base}${typeJsonPath(doc.id)}`;
  const usedIn = doc.usedIn.map((use) => {
    const primitive = use.path.includes("/") ? use.path.split("/")[1] : undefined;
    const family = primitive && families[primitive];
    const label = primitive
      ? family
        ? `[${text.primitive(primitive)}](${markdownHref(`/primitivos/${family}`, base)})`
        : text.primitive(primitive)
      : `[${use.path}](${markdownHref(`/api/${use.path}`, base)})`;
    return `- ${label}: ${use.members.map((member) => `\`${member}\``).join(", ")}`;
  });
  return [
    heading(1, doc.name),
    doc.description.trim(),
    doc.import ? codeBlock(`import type { ${doc.name} } from "${doc.import}";`) : text.internal,
    `${heading(2, text.definition)}\n\n${codeBlock(doc.definition, undefined, "ts")}`,
    // A chave de cada tipo citado: o nome escrito não diz qual homônimo é.
    doc.types.length > 0 ? messages.llms.typesCited(typeLinks(doc.types, base)) : "",
    usedIn.length > 0 ? `${heading(2, text.usedIn)}\n\n${usedIn.join("\n")}` : "",
    doc.usedByTypes.length > 0
      ? `${heading(2, text.usedByTypes)}\n\n${typeLinks(doc.usedByTypes, base)}`
      : "",
    messages.llms.apiJson(json),
  ]
    .filter((block) => block !== "")
    .join("\n\n")
    .concat("\n");
}

// ── página de componente ───────────────────────────────────────────────────

// Bloco de código; com `name`, a linguagem sai da extensão e o nome do
// arquivo vai na cerca. Crase tripla no fonte alonga a cerca.
function codeBlock(source: string, name?: string, fallback = "tsx"): string {
  const language = (name && /\.([a-z]+)$/.exec(name)?.[1]) ?? fallback;
  const longest = Math.max(2, ...(source.match(/`{3,}/g) ?? []).map((run) => run.length));
  const fence = "`".repeat(longest + 1);
  const info = name ? `${language} title="${name}"` : language;
  return `${fence}${info}\n${source.trimEnd()}\n${fence}`;
}

// Uma linha de import por módulo, com as peças dele na ordem dada.
function importBlock(items: readonly ImportItem[]): string {
  return codeBlock(
    importLines(items)
      .map(({ from, names }) => `import { ${names.join(", ")} } from "${from}";`)
      .join("\n"),
  );
}

function guideSection(section: DocSection, base: string): string {
  return [
    heading(4, section.title),
    rewriteLinks(section.text, base),
    ...section.example.files.map((file) => codeBlock(file.source, file.name)),
  ].join("\n\n");
}

/**
 * A página de um componente em Markdown, na ordem da página: título (o
 * `title` da família ou o nome), resumo, import, API (a tabela de cada
 * `ApiDoc`), Anatomia, Peças (cada membro com a frase, o fonte do exemplo e
 * o link da API), Guia (cada seção com o texto e o fonte de cada arquivo do
 * exemplo), Acessibilidade, "quando usar" e Veja também. O playground de Uso
 * fica de fora: é interação, e os exemplos do Guia já trazem código completo.
 * `pageOf` dá o endereço da página de uma peça do Veja também; sem página,
 * o link vai à API.
 */
export function componentDocMarkdown(
  doc: ComponentDoc,
  apis: readonly ApiDoc[],
  context: ComponentMarkdownContext,
): string {
  const { messages, base } = context;
  const titles = messages.componentDoc.sections;
  // O import de todas as peças da página (Chip e ChipGroup), não só da principal.
  const imports = apis.some((api) => api.name === doc.name)
    ? apis
    : [{ name: doc.name, import: "@geminexus/reactify" }, ...apis];
  const blocks: string[] = [
    heading(1, doc.title ?? doc.name),
    rewriteLinks(doc.summary, base),
    importBlock(imports.map((api) => ({ name: api.name, from: api.import }))),
  ];

  blocks.push(heading(2, titles.api));
  for (const api of apis) {
    // Com mais de uma peça, cada uma ganha o próprio título.
    if (apis.length > 1) blocks.push(heading(3, api.name));
    blocks.push(apiMarkdown(api, context, apis.length > 1 ? 4 : 3));
  }

  if (doc.anatomy) {
    const labels = doc.anatomy.labels ?? {};
    blocks.push(heading(2, titles.anatomy));
    blocks.push(
      [
        `- \`className\`: ${messages.componentDoc.anatomy.root}`,
        ...doc.anatomy.parts.map((part) =>
          labels[part] ? `- \`classNames.${part}\`: ${labels[part]}` : `- \`classNames.${part}\``,
        ),
      ].join("\n"),
    );
  }

  const members = doc.members ?? [];
  if (members.length > 0) {
    blocks.push(heading(2, titles.members));
    for (const member of members) {
      blocks.push(
        heading(3, member.name),
        rewriteLinks(member.text, base),
        ...member.example.files.map((file) => codeBlock(file.source, file.name)),
        `[${messages.componentDoc.apiOf(member.name)}](${markdownHref(`/api/${member.name}`, base)})`,
      );
    }
  }

  blocks.push(heading(2, titles.guide));
  for (const key of ["props", "events", "slots", "examples"] as const) {
    const sections = doc.guide[key] ?? [];
    if (sections.length === 0) continue;
    blocks.push(heading(3, titles[key]));
    for (const section of sections) blocks.push(guideSection(section, base));
  }

  blocks.push(heading(2, titles.a11y));
  const keys = doc.a11y.keys ?? [];
  if (keys.length > 0) {
    const text = messages.componentDoc.a11y;
    blocks.push(
      table(
        [text.keys, text.action],
        keys.map((row) => [
          row.keys.map((key) => codeCell(key)).join(" "),
          cell(rewriteLinks(row.action, base)),
        ]),
      ),
    );
  }
  if (doc.a11y.notes.length > 0) {
    blocks.push(doc.a11y.notes.map((note) => `- ${rewriteLinks(note, base)}`).join("\n"));
  }

  if (doc.whenToUse) {
    blocks.push(heading(2, messages.componentDoc.whenToUse));
    blocks.push(rewriteLinks(doc.whenToUse, base));
  }

  const related = doc.related ?? [];
  if (related.length > 0) {
    blocks.push(heading(2, titles.related));
    blocks.push(
      related
        .map((name) => {
          const href = context.pageOf?.(name) ?? `/api/${name}`;
          return `- [${name}](${markdownHref(href, base)})`;
        })
        .join("\n"),
    );
  }
  return `${blocks.join("\n\n")}\n`;
}

/**
 * A página de uma família de primitivos em Markdown: título, resumo e, por
 * primitivo, o texto, o import das exportações, o fonte do exemplo e a API
 * de cada exportação (`apis`, na ordem de `section.api`).
 */
export function primitiveFamilyMarkdown(
  doc: PrimitiveFamilyDoc,
  apis: readonly ApiDoc[],
  context: MarkdownContext,
): string {
  const { base } = context;
  const byName = new Map(apis.map((api) => [api.name, api]));
  const blocks: string[] = [heading(1, doc.name), rewriteLinks(doc.summary, base)];
  for (const section of doc.sections) {
    const own = section.api.flatMap((name) => byName.get(name) ?? []);
    blocks.push(heading(2, section.title), rewriteLinks(section.text, base));
    if (own.length > 0)
      blocks.push(importBlock(own.map((api) => ({ name: api.name, from: api.import }))));
    blocks.push(...section.example.files.map((file) => codeBlock(file.source, file.name)));
    for (const api of own) {
      if (own.length > 1) blocks.push(heading(3, api.name));
      blocks.push(apiMarkdown(api, context, own.length > 1 ? 4 : 3));
    }
  }
  return `${blocks.join("\n\n")}\n`;
}

/**
 * A lista "Todos os componentes" em Markdown: um título por categoria e um
 * link `.md` por peça (a página do componente ou a de API), com a frase.
 */
export function catalogMarkdown(groups: readonly CatalogGroup[], context: MarkdownContext): string {
  return groups
    .flatMap((group) => [
      heading(2, context.messages.groups[group.id]),
      group.items
        .map((item) => {
          const link = `[${item.name}](${markdownHref(item.href, context.base)})`;
          const description = cell(item.description);
          return description ? `- ${link}: ${description}` : `- ${link}`;
        })
        .join("\n"),
    ])
    .join("\n\n");
}

/** A página de API de uma peça em Markdown: título, TSDoc, import, a API e o link do JSON. */
export function apiPageMarkdown(doc: ApiDoc, context: MarkdownContext): string {
  const json = `${context.base}api/${doc.name}.json`;
  return [
    heading(1, doc.name),
    doc.description.trim(),
    importBlock([{ name: doc.name, from: doc.import }]),
    apiMarkdown(doc, context, 2),
    context.messages.llms.apiJson(json),
    context.messages.llms.typesJson(`${context.base}${typeJsonPattern}`),
  ]
    .filter((block) => block !== "")
    .join("\n\n")
    .concat("\n");
}

// ── página MDX ──────────────────────────────────────────────────────────────

// Os nós do mdast que a conversão olha; o resto passa como veio.
interface MdNode {
  type: string;
  value?: string;
  url?: string;
  name?: string | null;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: MdNode[];
  /** O código de um `import` ou de uma expressão do MDX, já lido pelo `remark-mdx`. */
  data?: { estree?: EsNode };
}

// Um nó do estree (o JavaScript de dentro do MDX), só com o que a conversão olha.
interface EsNode {
  type: string;
  body?: EsNode[];
  expression?: EsNode;
  callee?: EsNode;
  arguments?: EsNode[];
  properties?: EsNode[];
  specifiers?: EsNode[];
  key?: EsNode;
  value?: unknown;
  local?: EsNode;
  source?: EsNode;
  name?: string;
}

const processor = unified()
  .use(remarkParse)
  .use(remarkMdx)
  .use(remarkFrontmatter)
  .use(remarkGfm)
  .use(remarkStringify, { bullet: "-", fences: true, rule: "-" });

const dropped = new Set(["yaml", "mdxjsEsm", "mdxFlowExpression", "mdxTextExpression"]);
const jsx = new Set(["mdxJsxFlowElement", "mdxJsxTextElement"]);

function attribute(node: MdNode, name: string): string | undefined {
  const found = node.attributes?.find(
    (item) => item.type === "mdxJsxAttribute" && item.name === name,
  );
  return typeof found?.value === "string" ? found.value : undefined;
}

// O `<ApiTable name="…">` de um nó, ou `undefined`.
function apiTableName(node: MdNode): string | undefined {
  return jsx.has(node.type) && node.name === "ApiTable" ? attribute(node, "name") : undefined;
}

function collectApiTables(node: MdNode, names: Set<string>): Set<string> {
  const name = apiTableName(node);
  if (name) names.add(name);
  for (const child of node.children ?? []) collectApiTables(child, names);
  return names;
}

// Os imports `?raw` de `examples/` do MDX: o nome local de cada um e o
// caminho do arquivo dentro de `examples/` (`lista` → `x/lista.example.tsx`).
function rawImports(tree: MdNode): Map<string, string> {
  const imports = new Map<string, string>();
  for (const node of tree.children ?? []) {
    if (node.type !== "mdxjsEsm") continue;
    for (const statement of node.data?.estree?.body ?? []) {
      const from = statement.source?.value;
      if (statement.type !== "ImportDeclaration" || typeof from !== "string") continue;
      const file = from.includes("?raw") ? examplePath(from) : undefined;
      const local = statement.specifiers?.find((item) => item.type === "ImportDefaultSpecifier");
      if (file && local?.local?.name) imports.set(local.local.name, file);
    }
  }
  return imports;
}

/** Um `<DocExample>` lido do MDX: o título, o id e os arquivos do `exampleRef`, na ordem. */
interface DocExampleNode {
  id: string;
  title: string;
  /** O nome mostrado (`lista.tsx`) e o caminho em `examples/` (`x/lista.example.tsx`). */
  files: { name: string; path: string }[];
}

// O nome de uma chave do objeto (`"lista.tsx": …` ou `lista: …`).
function keyName(key: EsNode | undefined): string | undefined {
  if (key?.type === "Identifier") return key.name;
  return typeof key?.value === "string" ? key.value : undefined;
}

// O `<DocExample title example>` de um nó, ou `undefined`. O `exampleRef` é
// lido do código, sem executá-lo: o id em texto literal e cada arquivo como
// um import `?raw` de `examples/` do próprio MDX. Uso fora disso lança
// dizendo como escrever.
function docExample(
  node: MdNode,
  imports: ReadonlyMap<string, string>,
): DocExampleNode | undefined {
  if (!jsx.has(node.type) || node.name !== "DocExample") return undefined;
  const title = attribute(node, "title");
  const value = node.attributes?.find(
    (item) => item.type === "mdxJsxAttribute" && item.name === "example",
  )?.value as MdNode | undefined;
  const call = value?.data?.estree?.body?.[0]?.expression;
  const [first, object] = call?.arguments ?? [];
  const id = typeof first?.value === "string" ? first.value : undefined;
  if (
    !title ||
    call?.type !== "CallExpression" ||
    call.callee?.name !== "exampleRef" ||
    first?.type !== "Literal" ||
    !id ||
    object?.type !== "ObjectExpression"
  ) {
    throw new Error(
      `<DocExample>: escreva title="…" em texto e example={exampleRef("<slug>-<nome>", { "<arquivo>": <import ?raw> })}, com o id em texto literal (o .md lê o MDX sem executá-lo).`,
    );
  }
  const files = (object.properties ?? []).map((property) => {
    const name = keyName(property.key);
    const local = (property.value as EsNode | undefined)?.name;
    const path = local === undefined ? undefined : imports.get(local);
    if (!name || !path) {
      throw new Error(
        `<DocExample "${id}">: o arquivo "${name ?? "?"}" do exampleRef deve ser um import \`?raw\` de examples/ no próprio MDX (import x from "…/examples/<slug>/<arquivo>?raw").`,
      );
    }
    return { name, path };
  });
  const entry = files[0]?.path;
  const entryId = entry === undefined ? undefined : exampleIdOf(entry);
  if (entryId !== id) {
    throw new Error(
      `<DocExample "${id}">: o 1º arquivo do exampleRef (${entry ? `examples/${entry}` : "nenhum"}) não é o exemplo "${id}". Ponha primeiro o import de examples/<slug>/<nome>.example.tsx (o id é "<slug>-<nome>").`,
    );
  }
  return { id, title, files };
}

// A chave do Markdown de um `<DocExample>`: o mesmo id pode voltar com outro
// título ou outros arquivos (a lista e a lista no celular), e cada um sai como
// foi escrito.
function exampleKey(example: DocExampleNode): string {
  const files = example.files.map((file) => `${file.name}=${file.path}`).join(",");
  return `${example.id}\n${example.title}\n${files}`;
}

function collectDocExamples(
  node: MdNode,
  imports: ReadonlyMap<string, string>,
  found: DocExampleNode[],
): DocExampleNode[] {
  const example = docExample(node, imports);
  if (example) found.push(example);
  for (const child of node.children ?? []) collectDocExamples(child, imports, found);
  return found;
}

// Tira o que é MDX: import/export, expressões e JSX. O elemento JSX dá lugar
// ao conteúdo dele (o texto de um aviso fica); o `<ApiTable>` vira a tabela,
// o `<DocExample>` vira o título e o código de cada arquivo (`examples`, pelo
// id), e um bloco de `blocks` (`<ComponentCatalog />`), o Markdown dele.
function stripMdx(
  node: MdNode,
  tables: Map<string, string>,
  examples: { imports: ReadonlyMap<string, string>; code: ReadonlyMap<string, string> },
  blocks: Readonly<Record<string, string>>,
  base: string,
): MdNode[] {
  if (dropped.has(node.type)) return [];
  const table = apiTableName(node);
  if (table !== undefined) return [{ type: "html", value: tables.get(table) ?? "" }];
  const example = docExample(node, examples.imports);
  if (example) {
    return [{ type: "html", value: examples.code.get(exampleKey(example)) ?? "" }];
  }
  if (jsx.has(node.type) && node.name && Object.hasOwn(blocks, node.name)) {
    return [{ type: "html", value: blocks[node.name] }];
  }
  if ((node.type === "link" || node.type === "definition") && node.url) {
    node.url = markdownHref(node.url, base);
  }
  const children = node.children?.flatMap((child) =>
    stripMdx(child, tables, examples, blocks, base),
  );
  if (jsx.has(node.type)) return children ?? [];
  if (children) node.children = children;
  return [node];
}

/**
 * Uma página `.mdx` em Markdown: o título e a frase do frontmatter no topo,
 * o texto corrido como está, sem o JSX (o conteúdo de um bloco fica), sem
 * import/export e sem expressões; `<ApiTable name="X">` vira a tabela do
 * `ApiDoc` de X, `<DocExample title="T" example={exampleRef("id", { … })} />`
 * vira `### T` e um bloco por arquivo do `exampleRef`, com o nome (como nas
 * páginas de componente), e um bloco sem texto próprio no MDX (a lista de
 * peças) vira o Markdown dado em `blocks`, pelo nome do elemento. Os links do
 * site apontam para o `.md`.
 */
export async function mdxMarkdown(
  source: string,
  context: MarkdownContext & {
    loadApi: (name: string) => ApiDoc | undefined | Promise<ApiDoc | undefined>;
    /**
     * O texto de um arquivo de `examples/` pelo caminho dentro dela
     * (`x/lista.example.tsx`, `x/dados.ts`); `undefined` quando não existe.
     */
    loadExampleFile: (path: string) => string | undefined | Promise<string | undefined>;
    blocks?: Readonly<Record<string, string>>;
  },
): Promise<string> {
  const tree = processor.parse(source) as MdNode;
  // A cerca `file=examples/…#região` leva o trecho do exemplo real, como na página.
  await fillCodeRegions(tree, context.loadExampleFile);
  // O fato da API citado no texto, como na página.
  await fillApiFacts(tree, context.loadApi);
  const front = tree.children?.find((node) => node.type === "yaml");
  const fields = (front?.value ? parseYaml(front.value) : {}) as {
    title?: string;
    description?: string;
  };
  const tables = new Map<string, string>();
  for (const name of collectApiTables(tree, new Set())) {
    const doc = await context.loadApi(name);
    if (!doc) {
      throw new Error(
        `<ApiTable name="${name}">: sem ApiDoc gerado para "${name}". Use o nome exportado pelo kit (/api/<Nome>).`,
      );
    }
    tables.set(name, apiMarkdown(doc, context, 3));
  }
  const imports = rawImports(tree);
  const code = new Map<string, string>();
  for (const example of collectDocExamples(tree, imports, [])) {
    if (code.has(exampleKey(example))) continue;
    const blocks = [heading(3, example.title)];
    for (const [index, file] of example.files.entries()) {
      const raw = await context.loadExampleFile(file.path);
      if (raw === undefined) {
        throw new Error(
          `<DocExample "${example.id}">: falta examples/${file.path}. Crie examples/<slug>/<nome>.example.tsx (o id é "<slug>-<nome>") e os arquivos que ele importa.`,
        );
      }
      // O de entrada sem o `export default`, como o leitor o cola no app.
      blocks.push(codeBlock(exampleSource(raw, { entry: index === 0 }), file.name));
    }
    code.set(exampleKey(example), blocks.join("\n\n"));
  }
  const [clean] = stripMdx(tree, tables, { imports, code }, context.blocks ?? {}, context.base);
  const body = processor.stringify(clean as never).trim();
  const header = [
    fields.title ? heading(1, fields.title) : "",
    fields.description ? rewriteLinks(fields.description, context.base) : "",
  ].filter(Boolean);
  return `${[...header, body].filter(Boolean).join("\n\n")}\n`;
}

// ── llms.txt e os arquivos juntos ──────────────────────────────────────────

const sectionOrder: readonly LlmsPage["section"][] = [...sectionIds, "api", "types"];

const sectionTitle = (section: LlmsPage["section"], messages: SiteMessages) =>
  section === "api"
    ? messages.llms.api
    : section === "types"
      ? messages.llms.types
      : messages.sections[section];

/**
 * O `llms.txt`: o nome do site, a frase, o parágrafo dos arquivos, o link do
 * guia do agente e, por seção na ordem do menu (a API por último), um link
 * `.md` por página com a frase dela. As páginas entram na ordem dada; a de
 * peça interna fica de fora.
 */
export function llmsIndex(pages: readonly LlmsPage[], context: MarkdownContext): string {
  const { messages, base } = context;
  const blocks = [
    heading(1, messages.siteName),
    `> ${messages.llms.summary}`,
    messages.llms.intro({
      full: `${base}llms-full.txt`,
      components: `${base}llms-components.txt`,
      example: markdownHref("/componentes/button", base),
    }),
    messages.llms.agentGuide(`${base}${AGENT_GUIDE_FILE}`),
    messages.llms.apiJsonFiles({
      component: `${base}api/<Nome>.json`,
      primitive: `${base}api/primitives/<Nome>.json`,
      index: `${base}api/index.json`,
    }),
    messages.llms.typesJson(`${base}${typeJsonPattern}`),
  ];
  const listed = pages.filter((page) => !page.internal);
  for (const section of sectionOrder) {
    const inSection = listed.filter((page) => page.section === section);
    if (inSection.length === 0) continue;
    blocks.push(heading(2, sectionTitle(section, messages)));
    blocks.push(
      inSection
        .map((page) => {
          const description = cell(rewriteLinks(page.description, base));
          const link = `[${page.title}](${markdownHref(page.path, base)})`;
          return description ? `- ${link}: ${description}` : `- ${link}`;
        })
        .join("\n"),
    );
  }
  return `${blocks.join("\n\n")}\n`;
}

// Os `.md` um depois do outro, separados por uma linha horizontal; a peça
// interna fica de fora (o agente não deve escolhê-la).
function joinPages(pages: readonly LlmsPage[]): string {
  const listed = pages.filter((page) => !page.internal);
  return `${listed.map((page) => page.markdown.trim()).join("\n\n---\n\n")}\n`;
}

/** O `llms-full.txt`: todos os `.md` (menos os de peça interna), na ordem dada. */
export function llmsFull(pages: readonly LlmsPage[]): string {
  return joinPages(pages);
}

/** O `llms-components.txt`: só os componentes (as páginas de Componentes, de API e de tipo). */
export function llmsComponents(pages: readonly LlmsPage[]): string {
  return joinPages(
    pages.filter(
      (page) =>
        page.section === "componentes" || page.section === "api" || page.section === "types",
    ),
  );
}
