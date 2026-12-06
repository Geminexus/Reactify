import { existsSync, readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import remarkMdx from "remark-mdx";
import remarkParse from "remark-parse";
import ts from "typescript";
import { unified } from "unified";
import { parse as parseYaml } from "yaml";

import { typeSlug } from "../api/type-path.ts";
import { AGENT_GUIDE_FILE } from "../llms/href.ts";
import { EXAMPLE_FILE, exampleIds } from "./example-ids.ts";
import { defaultLocale, pathFor } from "./locale.ts";
import type { ContentEntry } from "./nav.ts";
import { componentGroupIds, groupsOfSection, sectionGroupIds, sectionIds } from "./sections.ts";

// Leitura do conteúdo no Node, na config: as rotas (`app/routes.ts`) e o
// índice do menu (`content-plugin.ts`) saem daqui, do mesmo frontmatter.

/**
 * Uma página do conteúdo: o arquivo (relativo a `content/`), o formato (texto
 * corrido em `.mdx` ou o objeto de uma página de componente em `.doc.ts`) e
 * os campos dela.
 */
export interface SourcePage {
  file: string;
  kind: "mdx" | "doc";
  entry: ContentEntry;
  /** Página de componente com o Uso de casca (`usage.layout: "app"`), desenhado no iframe de `/_uso/<slug>`. */
  usageFrame?: boolean;
}

/** Uma rota de página: `id` único, endereço público e o arquivo que a desenha. */
export interface PageRoute {
  id: string;
  path: string;
  file: string;
}

const FRONTMATTER = /^---\r?\n([\s\S]*?)\r?\n---(?:\r?\n|$)/;

function fail(file: string, message: string): never {
  throw new Error(`content/${file}: ${message}`);
}

function oneOf<T extends string>(
  file: string,
  field: string,
  value: unknown,
  options: readonly T[],
): T {
  if (typeof value === "string" && (options as readonly string[]).includes(value))
    return value as T;
  return fail(file, `\`${field}\` deve ser um de ${options.join(", ")} (veio ${String(value)}).`);
}

function text(file: string, field: string, value: unknown): string {
  if (typeof value === "string" && value.trim() !== "") return value;
  return fail(file, `\`${field}\` é obrigatório e deve ser texto.`);
}

// Os nós do MDX que a busca dos exemplos olha: o JSX e o estree da expressão.
interface MdxNode {
  type: string;
  name?: string | null;
  attributes?: { type: string; name?: string; value?: unknown }[];
  children?: MdxNode[];
}
interface EsNode {
  type: string;
  body?: EsNode[];
  expression?: EsNode;
  callee?: EsNode;
  arguments?: EsNode[];
  name?: string;
  value?: unknown;
}

const mdxParser = unified().use(remarkParse).use(remarkMdx);

/**
 * Os ids dos `<DocExample example={exampleRef("<id>", …)} />` de um corpo MDX,
 * sem repetir, na ordem: só o JSX de verdade, lido pelo estree (como o `.md`
 * o lê). O `exampleRef` mostrado numa cerca de código ou na prosa não conta;
 * o id que não é texto literal fica para o `.md`, que lança dizendo como
 * escrever.
 */
export function docExampleIds(body: string): string[] {
  const ids = new Set<string>();
  const visit = (node: MdxNode) => {
    const isJsx = node.type === "mdxJsxFlowElement" || node.type === "mdxJsxTextElement";
    if (isJsx && node.name === "DocExample") {
      const value = node.attributes?.find((item) => item.name === "example")?.value as
        { data?: { estree?: EsNode } } | undefined;
      const call = value?.data?.estree?.body?.[0]?.expression;
      const first = call?.arguments?.[0];
      if (
        call?.type === "CallExpression" &&
        call.callee?.name === "exampleRef" &&
        first?.type === "Literal" &&
        typeof first.value === "string"
      ) {
        ids.add(first.value);
      }
    }
    for (const child of node.children ?? []) visit(child);
  };
  visit(mdxParser.parse(body) as MdxNode);
  return [...ids];
}

/**
 * Lança quando uma página `.mdx` pede um exemplo (`ContentEntry.examples`)
 * sem arquivo em `examples/`: a casca o carregaria e a página inteira
 * quebraria. `exampleIds` são os ids existentes (`readExampleIds`).
 */
export function assertExamplesExist(
  pages: readonly SourcePage[],
  exampleIds: readonly string[],
): void {
  const existing = new Set(exampleIds);
  for (const page of pages) {
    for (const id of page.entry.examples ?? []) {
      if (!existing.has(id)) {
        fail(
          page.file,
          `o exemplo "${id}" do <DocExample> não tem arquivo. Crie examples/<slug>/<nome>.example.tsx (o id é "<slug>-<nome>") ou corrija o id do exampleRef.`,
        );
      }
    }
  }
}

/**
 * Os campos de uma página `.mdx` (`file` relativo a `content/`, como
 * `pt-BR/componentes/button.mdx`): o idioma e o slug vêm do caminho; `title`,
 * `description`, `section`, `order`, `group` e `component`, do frontmatter.
 * `group` é a categoria em Componentes e, nas outras seções, um dos
 * `sectionGroupIds` dela (`receitas` em Começar).
 * Campo faltando ou fora das opções lança erro com o arquivo e a correção: o
 * build para em vez de sumir com a página do menu.
 */
export function entryFromMdx(file: string, source: string): ContentEntry {
  const match = FRONTMATTER.exec(source);
  if (!match) fail(file, "falta o frontmatter (`---` com title, description e section).");
  const data: unknown = parseYaml(match[1]);
  if (typeof data !== "object" || data === null) fail(file, "o frontmatter deve ser um objeto.");
  const fields = data as Record<string, unknown>;
  const [locale, ...rest] = file.replace(/\.mdx$/, "").split("/");
  const section = oneOf(file, "section", fields.section, sectionIds);
  const entry: ContentEntry = {
    locale,
    slug: rest.join("/"),
    title: text(file, "title", fields.title),
    description: text(file, "description", fields.description),
    section,
    order: 0,
  };
  if (fields.order !== undefined) {
    if (typeof fields.order !== "number") fail(file, "`order` deve ser um número.");
    entry.order = fields.order;
  }
  // A página de entrada de Componentes (`componentes.mdx`, "Todos os
  // componentes") fica acima das categorias, sem nenhuma.
  const sectionRoot = entry.slug === section && fields.group === undefined;
  if (section === "componentes" && !sectionRoot) {
    entry.group = oneOf(file, "group", fields.group, componentGroupIds);
  } else if (fields.group !== undefined) {
    // Fora de Componentes, o grupo só vale na seção que o declara (`receitas`
    // em Começar): em outra, a página cairia num grupo que o menu não tem.
    const options = groupsOfSection(section);
    if (options.length === 0) {
      const where = Object.entries(sectionGroupIds)
        .map(([id, groups]) => `${groups.join(", ")} (section: ${id})`)
        .join("; ");
      fail(file, `\`group\` não vale em \`section: ${section}\`. Os grupos são: ${where}.`);
    }
    entry.group = oneOf(file, "group", fields.group, options);
  }
  if (fields.component !== undefined) entry.component = text(file, "component", fields.component);
  // Os exemplos do `<DocExample>`: a casca os carrega antes de desenhar a
  // página, e a navegação não mostra o "carregando" de cada um. Sem
  // `exampleRef` no corpo não há exemplo a achar: o parse fica de fora, e o
  // build do MDX acusa o erro de sintaxe que houver.
  const body = source.slice(match[0].length);
  if (!body.includes("exampleRef")) return entry;
  let examples: string[];
  try {
    examples = docExampleIds(body);
  } catch (error) {
    fail(file, `o MDX não abre: ${(error as Error).message}`);
  }
  if (examples.length > 0) entry.examples = examples;
  return entry;
}

/** O arquivo de uma página de componente: `<slug>.doc.ts` ou `.doc.tsx`. */
export const DOC_FILE = /\.doc\.tsx?$/;

/**
 * As pastas de `.doc.ts` e a função que declara a página em cada uma: a de
 * componente (`componentes/<slug>.doc.ts`) e a de uma família de primitivos
 * (`primitivos/<slug>.doc.ts`, V13b).
 */
export const docKinds = {
  componentes: "defineComponentDoc",
  primitivos: "definePrimitiveFamily",
} as const;
type DocFolder = keyof typeof docKinds;

// O objeto passado à função de declaração (`define`) no arquivo, ou `undefined`.
function docLiteral(
  source: ts.SourceFile,
  define: (typeof docKinds)[DocFolder],
): ts.ObjectLiteralExpression | undefined {
  let found: ts.ObjectLiteralExpression | undefined;
  const visit = (node: ts.Node) => {
    if (found) return;
    if (
      ts.isCallExpression(node) &&
      ts.isIdentifier(node.expression) &&
      node.expression.text === define &&
      node.arguments[0] &&
      ts.isObjectLiteralExpression(node.arguments[0])
    ) {
      found = node.arguments[0];
      return;
    }
    ts.forEachChild(node, visit);
  };
  visit(source);
  return found;
}

// O valor de um campo do objeto, ou `undefined` quando o campo não está lá.
function fieldValue(object: ts.ObjectLiteralExpression, field: string): ts.Expression | undefined {
  const property = object.properties.find(
    (item): item is ts.PropertyAssignment =>
      ts.isPropertyAssignment(item) &&
      (ts.isIdentifier(item.name) || ts.isStringLiteral(item.name)) &&
      item.name.text === field,
  );
  return property?.initializer;
}

// Um campo de texto literal do objeto (o menu lê o arquivo sem executá-lo).
// `label` é o nome do campo na mensagem (`members[0].name`).
function literal(
  file: string,
  object: ts.ObjectLiteralExpression,
  field: string,
  label = field,
): string {
  const value = fieldValue(object, field);
  if (value && (ts.isStringLiteral(value) || ts.isNoSubstitutionTemplateLiteral(value))) {
    // O menu lê o texto cru, sem a API: a marcação sairia literal no cartão.
    if (/<Api(?:Default|Values|Slots|Parts)\b/.test(value.text)) {
      return fail(
        file,
        `\`${label}\` não aceita <ApiDefault>, <ApiValues>, <ApiSlots> nem <ApiParts> (o menu o lê sem a API): cite o fato no texto do guia.`,
      );
    }
    return text(file, label, value.text);
  }
  return fail(
    file,
    `\`${label}\` deve ser texto literal no próprio arquivo (o menu o lê sem executar o módulo).`,
  );
}

// O `name` de cada membro (`members: [{ name: "TextareaField", … }]`): o
// catálogo leva a peça à âncora dela na página. Sem `members`, nenhum.
function memberNames(file: string, object: ts.ObjectLiteralExpression): string[] | undefined {
  const value = fieldValue(object, "members");
  if (value === undefined) return undefined;
  if (!ts.isArrayLiteralExpression(value)) {
    return fail(
      file,
      "`members` deve ser uma lista literal no próprio arquivo, com um objeto por membro (o menu a lê sem executar o módulo).",
    );
  }
  return value.elements.map((element, index) => {
    const label = `members[${index}].name`;
    if (!ts.isObjectLiteralExpression(element)) {
      return fail(
        file,
        `\`${label}\` deve ser texto literal num objeto do próprio arquivo (o menu o lê sem executar o módulo).`,
      );
    }
    return literal(file, element, "name", label);
  });
}

/**
 * Os campos de uma página `.doc.ts`, lidos do objeto da declaração sem
 * executar o arquivo. Na de componente (`pt-BR/componentes/button.doc.ts`,
 * `defineComponentDoc`), `name`, `slug`, `category` e `summary` têm de ser
 * texto literal: o título é o `title` (ou o nome), a frase é o `summary` e a
 * categoria é o grupo do menu; o `name` de cada membro (`members`), também
 * literal, vai em `covers`. Na de uma família de primitivos
 * (`pt-BR/primitivos/entradas.doc.ts`, `definePrimitiveFamily`), `name`,
 * `slug` e `summary`.
 */
export function entryFromDoc(file: string, source: string): ContentEntry {
  return pageFromDoc(file, source).entry;
}

/**
 * A página `.doc.ts` inteira, numa leitura só do arquivo: a entrada do menu
 * (`entryFromDoc`) e, na de componente, se o Uso vai ao iframe de
 * `/_uso/<slug>` (`usageFrame`, de `usage.layout: "app"`).
 */
export function pageFromDoc(file: string, source: string): SourcePage {
  const [locale, ...rest] = file.replace(DOC_FILE, "").split("/");
  // A rota e o carregamento (`app/doc/docs.ts`) só cobrem estas duas pastas.
  if (rest.length !== 2 || !(rest[0] in docKinds)) {
    fail(
      file,
      "a página `.doc.ts` fica em `<idioma>/componentes/<slug>.doc.ts` (componente) ou em `<idioma>/primitivos/<slug>.doc.ts` (família de primitivos).",
    );
  }
  const folder = rest[0] as DocFolder;
  const define = docKinds[folder];
  const tree = ts.createSourceFile(file, source, ts.ScriptTarget.Latest, false, ts.ScriptKind.TSX);
  const object = docLiteral(tree, define);
  if (!object) fail(file, `o arquivo deve exportar \`${define}({ … })\`.`);
  const slug = literal(file, object, "slug");
  const fileSlug = rest[rest.length - 1];
  if (slug !== fileSlug) {
    fail(file, `\`slug\` deve ser o nome do arquivo ("${fileSlug}"); veio "${slug}".`);
  }
  const name = literal(file, object, "name");
  if (folder === "primitivos") {
    const family: ContentEntry = {
      locale,
      slug: rest.join("/"),
      title: name,
      description: literal(file, object, "summary"),
      section: "primitivos",
      order: 0,
    };
    return { file, kind: "doc", entry: family };
  }
  // A miniatura é o cartão da peça em "Todos os componentes": sem ela, o
  // cartão sairia só com o nome. Conferida aqui, sem executar o arquivo, o
  // dev e o build param na página que falta.
  if (fieldValue(object, "thumbnail") === undefined) {
    fail(
      file,
      "falta `thumbnail`: a peça viva, com dados plausíveis, que o cartão de “Todos os componentes” mostra reduzida (ajuste o tamanho com `thumbnailScale`). Os `members` sem a própria herdam a da página.",
    );
  }
  const entry: ContentEntry = {
    locale,
    slug: rest.join("/"),
    // A página de uma família tem título próprio ("Campos de texto").
    title: fieldValue(object, "title") === undefined ? name : literal(file, object, "title"),
    description: literal(file, object, "summary"),
    section: "componentes",
    group: oneOf(file, "category", literal(file, object, "category"), componentGroupIds),
    order: 0,
    component: name,
  };
  const covers = memberNames(file, object);
  if (covers) entry.covers = covers;
  const page: SourcePage = { file, kind: "doc", entry };
  if (usesAppFrame(file, object)) page.usageFrame = true;
  return page;
}

// Se o Uso da página de componente desenha a casca (`usage.layout: "app"`),
// lido do objeto sem executar o arquivo: esse Uso vai ao iframe de
// `/_uso/<slug>`, que a pré-renderização só gera para estas páginas. Por isso
// o `usage` é um objeto literal e o `layout` dele, quando há, texto literal.
function usesAppFrame(file: string, object: ts.ObjectLiteralExpression): boolean {
  const usage = fieldValue(object, "usage");
  if (!usage || !ts.isObjectLiteralExpression(usage)) {
    return fail(
      file,
      "`usage` deve ser um objeto literal no próprio arquivo (`usage: { component, controls }`): a pré-renderização lê o `layout` dele sem executar o módulo.",
    );
  }
  const layout = fieldValue(usage, "layout");
  if (layout === undefined) return false;
  if (ts.isStringLiteral(layout) || ts.isNoSubstitutionTemplateLiteral(layout)) {
    return layout.text === "app";
  }
  return fail(
    file,
    '`usage.layout` deve ser texto literal no próprio arquivo (`layout: "app"`): a pré-renderização lê o arquivo sem executá-lo para gerar o iframe do Uso.',
  );
}

/** Os slugs das páginas cujo Uso vai ao iframe (`/_uso/<slug>`), sem repetir entre idiomas. */
export function usageFrameSlugs(pages: readonly SourcePage[]): string[] {
  const slugs = pages
    .filter((page) => page.usageFrame)
    .map((page) => page.entry.slug.split("/").at(-1) ?? page.entry.slug);
  return [...new Set(slugs)];
}

/**
 * O que das páginas decide as rotas e a lista pré-renderizada (o endereço de
 * cada uma e o Uso de casca), em texto: no dev, quando muda, o servidor
 * reinicia para relê-las (`content-plugin.ts`); mudar só o texto não conta.
 */
export function routeSignature(pages: readonly SourcePage[]): string {
  return pages
    .map((page) => `${page.kind}:${page.file}:${page.entry.slug}${page.usageFrame ? ":app" : ""}`)
    .join("\n");
}

function listFiles(dir: string, accept: (file: string) => boolean): string[] {
  if (!existsSync(dir)) return [];
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .map((file) => file.split(path.sep).join("/"))
    .filter(accept)
    .sort();
}

/**
 * As páginas de `contentDir`, com os campos validados: as `.mdx` e as
 * páginas de componente (`componentes/<slug>.doc.ts`).
 */
export function readContent(contentDir: string): SourcePage[] {
  const pages = listFiles(contentDir, (file) => file.endsWith(".mdx") || DOC_FILE.test(file)).map(
    (file) => {
      const source = readFileSync(path.join(contentDir, file), "utf8");
      if (file.endsWith(".mdx")) {
        return { file, kind: "mdx" as const, entry: entryFromMdx(file, source) };
      }
      return pageFromDoc(file, source);
    },
  );
  assertUniqueSlugs(pages);
  return pages;
}

/**
 * Lança quando dois arquivos do mesmo idioma dão o mesmo endereço (um `.mdx`
 * e um `.doc.ts`, ou `.doc.ts` e `.doc.tsx`): só um viraria a página.
 */
export function assertUniqueSlugs(pages: readonly SourcePage[]): void {
  const seen = new Map<string, string>();
  for (const page of pages) {
    const key = `${page.entry.locale}:${page.entry.slug}`;
    const other = seen.get(key);
    if (other) fail(page.file, `o endereço já é de content/${other}. Apague um dos dois.`);
    seen.set(key, page.file);
  }
}

export { EXAMPLE_FILE, exampleIds };

/** Os ids dos exemplos de `examplesDir` (a rota `/_exemplo/<id>` de cada um). */
export function readExampleIds(examplesDir: string): string[] {
  return exampleIds(listFiles(examplesDir, (file) => EXAMPLE_FILE.test(file)));
}

/**
 * As rotas das páginas: uma por página de idioma ativo e, para cada idioma
 * ativo além do pt-BR, a página do pt-BR sem tradução no prefixo dele (o
 * site a mostra com o aviso de fallback).
 */
export function pageRoutes(pages: SourcePage[], active: readonly string[]): PageRoute[] {
  const toRoute = (page: SourcePage, locale: string): PageRoute => ({
    id: `${locale}:${page.entry.slug}`,
    path: pathFor(page.entry.slug, locale),
    file: page.file,
  });
  const routes = pages
    .filter((page) => active.includes(page.entry.locale))
    .map((page) => toRoute(page, page.entry.locale));
  const defaults = pages.filter((page) => page.entry.locale === defaultLocale);
  for (const locale of active) {
    if (locale === defaultLocale) continue;
    const own = new Set(
      pages.filter((page) => page.entry.locale === locale).map((page) => page.entry.slug),
    );
    for (const page of defaults) {
      if (!own.has(page.entry.slug)) routes.push(toRoute(page, locale));
    }
  }
  return routes;
}

/** Os componentes com `ApiDoc` gerado (`generated/api/index.json`); vazio antes da 1ª geração. */
export function readApiNames(generatedDir: string): string[] {
  const index = path.join(generatedDir, "index.json");
  if (!existsSync(index)) return [];
  return (JSON.parse(readFileSync(index, "utf8")) as { components: string[] }).components;
}

/** Os tipos do dicionário (`generated/api/index.json`, `types`); vazio antes da 1ª geração. */
export function readTypeNames(generatedDir: string): string[] {
  const index = path.join(generatedDir, "index.json");
  if (!existsSync(index)) return [];
  return (JSON.parse(readFileSync(index, "utf8")) as { types?: string[] }).types ?? [];
}

/**
 * As rotas dos textos para agentes (rotas de recurso, pré-renderizadas como
 * arquivo): `llms.txt`, `llms-full.txt`, `llms-components.txt` e o guia do
 * agente (`guia-do-agente.md`) na raiz, o `.md` de cada página (o endereço
 * dela com `.md`, nos mesmos idiomas das páginas), o de cada página de API
 * (`/api/<Nome>.md`, em cada idioma ativo, como a página HTML) e o de cada
 * tipo (`/api/tipos/<Nome>.md`). Os `llms*.txt` e o guia são só do pt-BR.
 */
export function markdownRoutes(
  pages: SourcePage[],
  active: readonly string[],
  apiNames: readonly string[],
  typeNames: readonly string[] = [],
): { id: string; path: string }[] {
  return [
    { id: "llms", path: "/llms.txt" },
    { id: "llms-full", path: "/llms-full.txt" },
    { id: "llms-components", path: "/llms-components.txt" },
    { id: "agent-guide", path: `/${AGENT_GUIDE_FILE}` },
    ...pageRoutes(pages, active).map((page) => ({ id: `md:${page.id}`, path: `${page.path}.md` })),
    // Por idioma, como a página HTML de API (`/en/api/Button`).
    ...active.flatMap((locale) =>
      apiNames.map((name) => ({
        id: `md:api:${locale}:${name}`,
        path: `${pathFor(`api/${name}`, locale)}.md`,
      })),
    ),
    ...active.flatMap((locale) =>
      typeNames.map((name) => ({
        id: `md:type:${locale}:${name}`,
        path: `${pathFor(typeSlug(name), locale)}.md`,
      })),
    ),
  ];
}

/**
 * As rotas do início nos idiomas ativos além do pt-BR (`/en`); o do pt-BR é
 * o `index`. Sem elas, a marca e o "voltar ao início" de outro idioma dariam 404.
 */
export function homeRoutes(active: readonly string[]): { id: string; path: string }[] {
  return active
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => ({ id: `home:${locale}`, path: pathFor("", locale) }));
}
