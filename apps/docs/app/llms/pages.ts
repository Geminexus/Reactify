import { compareText } from "@geminexus/reactify/helpers";
import tokensCss from "@geminexus/reactify/foundations/tokens.css?raw";
import { sources } from "virtual:docs-mdx-sources";

import {
  apiDefaults,
  apiDocNames,
  apiSummary,
  loadApiDoc,
  loadTypeDoc,
  typeDocNames,
  type ApiDoc,
} from "../api/api-doc";
import { firstSentence } from "../api/first-sentence";
import { typeSlug } from "../api/type-path";
import { pageHrefOf, siteCatalog } from "../catalog/site-catalog";
import { foundationBlocksMarkdown } from "../foundations/blocks-markdown";
import { loadComponentDoc, loadPrimitiveFamily, primitiveFamilySlugs } from "../doc/docs";
import { siteMessages, uiLocaleOf } from "../i18n";
import { examplePath } from "../lib/example-ids";
import { defaultLocale, pathFor, type Locale } from "../lib/locale";
import { buildNav, type ContentEntry } from "../lib/nav";
import { initialValues, usageJsx } from "../page/usage-values";
import { contentEntries } from "../site/content";
import { agentGuide, type AgentGuideEntry } from "./agent-guide";
import { AGENT_GUIDE_FILE } from "./href";
import {
  apiPageMarkdown,
  catalogMarkdown,
  componentDocMarkdown,
  llmsComponents,
  llmsFull,
  llmsIndex,
  mdxMarkdown,
  primitiveFamilyMarkdown,
  typePageMarkdown,
  type ComponentMarkdownContext,
  type LlmsPage,
  type MarkdownContext,
} from "./markdown";

// A doc de um idioma em Markdown, montada no servidor (no build, pelas rotas
// de recurso de `app/routes/llms.ts`; no dev, a cada pedido). O `.doc.tsx`
// tem JSX e componentes: é importado aqui, dentro do build, como na página.

interface LlmsSite {
  /** As páginas do conteúdo, na ordem do menu. */
  pages: LlmsPage[];
  /** A página de API de cada componente, em ordem alfabética. */
  apis: LlmsPage[];
  /** A página de cada tipo do kit citado na API, em ordem alfabética. */
  types: LlmsPage[];
  /** As peças que já têm a API dentro de uma página de componente. */
  covered: ReadonlySet<string>;
}

/**
 * A base dos links dos textos para agentes. Com `DOCS_SITE_URL` no build (a
 * origem publicada, `https://exemplo.github.io`), os links saem absolutos,
 * como o llmstxt.org pede (o `llms.txt` é lido fora do site); sem ela,
 * relativos à raiz com a base do site (`/Reactify/…`).
 */
function siteBase(): string {
  const origin = (process.env.DOCS_SITE_URL ?? "").replace(/\/+$/, "");
  return `${origin}${import.meta.env.BASE_URL}`;
}

// O texto de cada arquivo de `examples/` (exemplo, dados, peças), pelo
// caminho dentro dela, para o `<DocExample>` do `.mdx`: o mapa sai uma vez, e
// cada arquivo carrega só quando uma página o pede.
const exampleFiles = new Map(
  Object.entries(
    import.meta.glob<string>("../../examples/**/*.{ts,tsx,css}", {
      query: "?raw",
      import: "default",
    }),
  ).flatMap(([key, load]) => {
    const file = examplePath(key);
    return file ? [[file, load] as const] : [];
  }),
);

/** O texto de um arquivo de `examples/` (`x/dados.ts`); `undefined` sem arquivo. */
function loadExampleFile(path: string): Promise<string | undefined> | undefined {
  return exampleFiles.get(path)?.();
}

async function requireApi(name: string): Promise<ApiDoc> {
  const doc = await loadApiDoc(name);
  if (!doc) throw new Error(`llms: sem ApiDoc gerado para "${name}" (scripts/build-api.mjs).`);
  return doc;
}

// O `.md` de uma página do conteúdo: o `.mdx` convertido (a lista de peças
// entra pelo `<ComponentCatalog />`), a família de primitivos ou o `ComponentDoc`.
async function pageMarkdown(
  entry: ContentEntry,
  context: ComponentMarkdownContext,
  covered: Set<string>,
): Promise<string> {
  const source = sources[`${entry.locale}/${entry.slug}.mdx`];
  if (source !== undefined) {
    const blocks = {
      ComponentCatalog: catalogMarkdown(siteCatalog(entry.locale), context),
      ...foundationBlocksMarkdown(tokensCss, context.messages),
    };
    return mdxMarkdown(source, {
      ...context,
      loadApi: loadApiDoc,
      loadExampleFile,
      blocks,
    });
  }
  const slug = entry.slug.split("/").pop() ?? "";
  if (entry.section === "primitivos") {
    const family = await loadPrimitiveFamily(entry.locale, slug);
    const names = family.sections.flatMap((section) => section.api);
    const apis = await Promise.all(names.map((name) => requireApi(`primitives/${name}`)));
    return primitiveFamilyMarkdown(family, apis, context);
  }
  const doc = await loadComponentDoc(entry.locale, slug);
  for (const name of doc.api) covered.add(name);
  return componentDocMarkdown(doc, await Promise.all(doc.api.map(requireApi)), context);
}

async function buildSite(locale: Locale): Promise<LlmsSite> {
  // O Veja também leva à página da peça (ou à âncora na página que a cobre):
  // o mapa sai uma vez por idioma, não por página.
  const pageHrefs = pageHrefOf(locale);
  const context: ComponentMarkdownContext = {
    messages: siteMessages(locale),
    base: siteBase(),
    pageOf: (name) => pageHrefs.get(name),
  };
  // Página sem tradução: a do pt-BR, no endereço do idioma (como no site).
  const entryOf = (slug: string) =>
    contentEntries.find((entry) => entry.locale === locale && entry.slug === slug) ??
    contentEntries.find((entry) => entry.locale === defaultLocale && entry.slug === slug);
  const covered = new Set<string>();
  const links = buildNav(contentEntries, locale).flatMap((section) =>
    section.groups.flatMap((group) => group.links),
  );
  const pages = await Promise.all(
    links.map(async (link): Promise<LlmsPage> => {
      const entry = entryOf(link.slug);
      if (!entry) throw new Error(`llms: a página "${link.slug}" sumiu do índice.`);
      return {
        path: link.href,
        title: entry.title,
        description: entry.description,
        section: entry.section,
        markdown: await pageMarkdown(entry, context, covered),
      };
    }),
  );
  // Só os componentes (os primitivos ganham página por família, V13b).
  const names = [...apiDocNames()]
    .filter((name) => !name.includes("/"))
    .sort((a, b) => compareText(a, b, locale));
  const apis = await Promise.all(
    names.map(async (name): Promise<LlmsPage> => {
      const doc = await requireApi(name);
      return {
        // Por idioma, como a página HTML da API.
        path: pathFor(`api/${name}`, locale),
        title: name,
        description: apiSummary(doc).description,
        section: "api",
        internal: doc.internal === true,
        markdown: apiPageMarkdown(doc, context),
      };
    }),
  );
  // A página de cada tipo do kit; a do tipo interno fica fora das listas. O
  // primitivo que usa o tipo liga à página da família dele.
  const families = await primitiveFamilySlugs();
  const types = await Promise.all(
    typeDocNames()
      .sort((a, b) => compareText(a, b, locale))
      .map(async (name): Promise<LlmsPage> => {
        const doc = await loadTypeDoc(name);
        if (!doc) throw new Error(`llms: sem tipo gerado para "${name}" (scripts/build-api.mjs).`);
        return {
          path: pathFor(typeSlug(name), locale),
          title: name,
          description: firstSentence(doc.description),
          section: "types",
          internal: doc.internal === true,
          markdown: typePageMarkdown(doc, context, families),
        };
      }),
  );
  return { pages, apis, types, covered };
}

const cache = new Map<Locale, Promise<LlmsSite>>();

// No build, uma montagem serve a todos os arquivos; no dev, cada pedido relê
// (a página editada aparece sem reiniciar).
function llmsSite(locale: Locale): Promise<LlmsSite> {
  if (import.meta.env.DEV) return buildSite(locale);
  let pending = cache.get(locale);
  if (!pending) {
    pending = buildSite(locale);
    cache.set(locale, pending);
  }
  return pending;
}

// As peças do guia do agente, das páginas de componente do pt-BR: a peça da
// página, com o Uso no estado inicial (o código que o playground abre), e
// cada membro, só com a frase. Peça interna fica de fora; o nome repetido
// (membro que também tem página) fica com a página.
async function agentGuideEntries(): Promise<AgentGuideEntry[]> {
  const locale = defaultLocale;
  const docs = await Promise.all(
    contentEntries
      .filter(
        (entry) =>
          entry.locale === locale &&
          entry.section === "componentes" &&
          sources[`${locale}/${entry.slug}.mdx`] === undefined,
      )
      .map((entry) => loadComponentDoc(locale, entry.slug.split("/").pop() ?? "")),
  );
  const fromOf = (api: ApiDoc | undefined) => api?.import ?? "@geminexus/reactify";
  const pages = await Promise.all(
    docs.map(async (doc): Promise<AgentGuideEntry> => {
      const api = await loadApiDoc(doc.name);
      const defaults = api ? apiDefaults(api) : {};
      const values = initialValues(doc.usage.controls, defaults);
      return {
        name: doc.name,
        purpose: doc.summary,
        from: fromOf(api),
        usage: usageJsx(doc.name, doc.usage, values, defaults),
      };
    }),
  );
  const members = await Promise.all(
    docs.flatMap((doc) =>
      (doc.members ?? []).map(async (member) => {
        const api = await loadApiDoc(member.name);
        if (api?.internal) return undefined;
        const entry: AgentGuideEntry = {
          name: member.name,
          purpose: firstSentence(member.text),
          from: fromOf(api),
          usage: "",
        };
        return entry;
      }),
    ),
  );
  const byName = new Map<string, AgentGuideEntry>();
  for (const entry of [...pages, ...members]) {
    if (entry && !byName.has(entry.name)) byName.set(entry.name, entry);
  }
  return [...byName.values()];
}

let guideCache: Promise<string> | undefined;

// Como o `llmsSite`: no build, uma montagem; no dev, cada pedido relê.
function agentGuideText(): Promise<string> {
  const build = async () => agentGuide(await agentGuideEntries());
  if (import.meta.env.DEV) return build();
  guideCache ??= build();
  return guideCache;
}

/** Um arquivo de texto para agentes: o conteúdo e o tipo. */
export interface LlmsFile {
  text: string;
  type: "text/plain" | "text/markdown";
}

/**
 * O arquivo de um endereço (sem a base): `/llms.txt`, `/llms-full.txt`,
 * `/llms-components.txt`, `/guia-do-agente.md` (do pt-BR) ou o `.md` de uma
 * página ou de uma API.
 * Os arquivos juntos levam a API só das peças sem página de componente, que
 * já traz a tabela, e nunca a de peça interna (`markdown.ts` a pula); o `.md`
 * dela existe. `undefined` quando o endereço não é de nenhum.
 */
export async function llmsFile(pathname: string): Promise<LlmsFile | undefined> {
  const texts: Record<string, (pages: LlmsPage[], context: MarkdownContext) => string> = {
    "/llms.txt": llmsIndex,
    "/llms-full.txt": llmsFull,
    "/llms-components.txt": llmsComponents,
  };
  const joined = texts[pathname];
  if (joined) {
    const site = await llmsSite(defaultLocale);
    const pages = [
      ...site.pages,
      ...site.apis.filter((api) => !site.covered.has(api.title)),
      ...site.types,
    ];
    const context = { messages: siteMessages(defaultLocale), base: siteBase() };
    return { text: joined(pages, context), type: "text/plain" };
  }
  if (pathname === `/${AGENT_GUIDE_FILE}`) {
    return { text: await agentGuideText(), type: "text/markdown" };
  }
  if (!pathname.endsWith(".md")) return undefined;
  const path = pathname.slice(0, -".md".length);
  const site = await llmsSite(uiLocaleOf(path));
  const page = [...site.pages, ...site.apis, ...site.types].find((item) => item.path === path);
  return page && { text: page.markdown, type: "text/markdown" };
}
