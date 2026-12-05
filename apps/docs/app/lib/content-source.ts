import { readdirSync, readFileSync } from "node:fs";
import path from "node:path";
import { parse as parseYaml } from "yaml";

import { defaultLocale, pathFor } from "./locale.ts";
import type { ContentEntry } from "./nav.ts";
import { componentGroupIds, sectionIds } from "./sections.ts";

// Leitura do conteúdo no Node, na config: as rotas (`app/routes.ts`) e o
// índice do menu (`content-plugin.ts`) saem daqui, do mesmo frontmatter.

/** Uma página do conteúdo: o arquivo (relativo a `content/`) e os campos dela. */
export interface SourcePage {
  file: string;
  entry: ContentEntry;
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

/**
 * Os campos de uma página `.mdx` (`file` relativo a `content/`, como
 * `pt-BR/componentes/button.mdx`): o idioma e o slug vêm do caminho; `title`,
 * `description`, `section`, `order`, `group` e `component`, do frontmatter.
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
  if (section === "componentes" || fields.group !== undefined) {
    entry.group = oneOf(file, "group", fields.group, componentGroupIds);
  }
  if (fields.component !== undefined) entry.component = text(file, "component", fields.component);
  return entry;
}

function listMdx(dir: string): string[] {
  return readdirSync(dir, { recursive: true, encoding: "utf8" })
    .filter((file) => file.endsWith(".mdx"))
    .map((file) => file.split(path.sep).join("/"))
    .sort();
}

/** As páginas `.mdx` de `contentDir`, com os campos validados. */
export function readContent(contentDir: string): SourcePage[] {
  return listMdx(contentDir).map((file) => ({
    file,
    entry: entryFromMdx(file, readFileSync(path.join(contentDir, file), "utf8")),
  }));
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

/**
 * As rotas do início nos idiomas ativos além do pt-BR (`/en`); o do pt-BR é
 * o `index`. Sem elas, a marca e o "voltar ao início" de outro idioma dariam 404.
 */
export function homeRoutes(active: readonly string[]): { id: string; path: string }[] {
  return active
    .filter((locale) => locale !== defaultLocale)
    .map((locale) => ({ id: `home:${locale}`, path: pathFor("", locale) }));
}
