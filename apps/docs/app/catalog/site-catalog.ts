import { apis } from "virtual:api-catalog";

import { defaultLocale, pathFor } from "../lib/locale";
import { contentEntries } from "../site/content";
import { buildCatalog, type CatalogGroup } from "./catalog";
import { componentCategories } from "./categories";

/**
 * As peças públicas do site por categoria, num idioma: as do `ApiDoc` gerado,
 * cada uma com a página de componente do idioma (ou a do pt-BR, sem
 * tradução) ou a de API.
 */
export function siteCatalog(locale: string): CatalogGroup[] {
  const pages = new Map<string, string>();
  // O pt-BR primeiro: a página do idioma, quando existe, vence.
  for (const entry of contentEntries) {
    if (!entry.component) continue;
    if (entry.locale === defaultLocale && !pages.has(entry.component)) {
      pages.set(entry.component, pathFor(entry.slug, locale));
    }
  }
  for (const entry of contentEntries) {
    if (entry.component && entry.locale === locale) {
      pages.set(entry.component, pathFor(entry.slug, locale));
    }
  }
  return buildCatalog({
    apis,
    categories: componentCategories,
    pages: [...pages].map(([component, href]) => ({ component, href })),
    locale,
  });
}
