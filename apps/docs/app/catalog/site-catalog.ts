import { apis } from "virtual:api-catalog";

import { defaultLocale, pathFor } from "../lib/locale";
import { componentGroupIds, type ContentEntry } from "../lib/nav";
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
      title: entry.title,
      href: pathFor(entry.slug, locale),
      // Só a categoria de Componentes; o grupo de outra seção (Receitas) não conta.
      group: componentGroupIds.find((id) => id === entry.group),
      description: entry.description,
      covers: entry.covers,
    })),
    locale,
  });
}

/**
 * O endereço de cada peça com página num idioma (a página dela ou a âncora
 * na página que a cobre); peça sem página fica de fora. O "Veja também" leva
 * a ele, e à API quando a peça não está aqui.
 */
export function pageHrefOf(locale: string): ReadonlyMap<string, string> {
  return new Map(
    siteCatalog(locale)
      .flatMap((group) => group.items)
      .filter((item) => item.hasPage)
      .map((item) => [item.name, item.href]),
  );
}
