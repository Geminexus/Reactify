import { apis } from "virtual:api-catalog";

import { defaultLocale, pathFor } from "../lib/locale";
import type { ContentEntry } from "../lib/nav";
import { contentEntries } from "../site/content";
import { buildCatalog, type CatalogGroup } from "./catalog";
import { componentCategories } from "./categories";

/**
 * As peças públicas do site por categoria, num idioma: as do `ApiDoc` gerado,
 * cada uma com a página de componente do idioma (ou a do pt-BR, sem
 * tradução), a âncora dela na página que a cobre (`members`) ou a de API.
 */
export function siteCatalog(locale: string): CatalogGroup[] {
  const pages = new Map<string, ContentEntry>();
  // O pt-BR primeiro: a página do idioma, quando existe, vence.
  for (const entry of contentEntries) {
    if (entry.component && entry.locale === defaultLocale) pages.set(entry.component, entry);
  }
  for (const entry of contentEntries) {
    if (entry.component && entry.locale === locale) pages.set(entry.component, entry);
  }
  return buildCatalog({
    apis,
    categories: componentCategories,
    pages: [...pages].map(([component, entry]) => ({
      component,
      href: pathFor(entry.slug, locale),
      group: entry.group,
      description: entry.description,
      covers: entry.covers,
    })),
    locale,
  });
}
