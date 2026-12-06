import { compareText } from "@geminexus/reactify/helpers";

import { defaultLocale, pathFor } from "./locale";
import { componentGroupIds, sectionIds, type ComponentGroupId, type SectionId } from "./sections";

export { componentGroupIds, sectionIds, type ComponentGroupId, type SectionId };

/**
 * Uma página do conteúdo: o frontmatter de um `.mdx` ou os campos de um
 * `.doc.ts`. `slug` é o caminho dentro do idioma (`componentes/button`).
 */
export interface ContentEntry {
  slug: string;
  locale: string;
  title: string;
  description: string;
  section: SectionId;
  order: number;
  /** A categoria, só em Componentes. */
  group?: ComponentGroupId;
  /** O componente documentado, nas páginas de componente. */
  component?: string;
  /** As peças a mais da página de componente (os `members[].name`), lidas sem executar o arquivo. */
  covers?: string[];
}

export interface NavLink {
  slug: string;
  title: string;
  href: string;
}

/**
 * Um grupo do menu: numa seção comum, o grupo único da seção (mesmo `id`);
 * em Componentes, uma categoria.
 */
export interface NavGroup {
  id: SectionId | ComponentGroupId;
  links: NavLink[];
}

export interface NavSection {
  id: SectionId;
  groups: NavGroup[];
}

function byOrderThenTitle(locale: string) {
  return (a: ContentEntry, b: ContentEntry) =>
    a.order - b.order || compareText(a.title, b.title, locale);
}

// As páginas do idioma e, fora do pt-BR, as do pt-BR que ainda não têm
// tradução (mesmo slug), que abrem no prefixo do idioma com o aviso de fallback.
function entriesFor(entries: ContentEntry[], locale: string): ContentEntry[] {
  const own = entries.filter((entry) => entry.locale === locale);
  if (locale === defaultLocale) return own;
  const translated = new Set(own.map((entry) => entry.slug));
  const fallback = entries.filter(
    (entry) => entry.locale === defaultLocale && !translated.has(entry.slug),
  );
  return [...own, ...fallback];
}

/**
 * O menu de um idioma: as seções na ordem de `sectionIds` (seção sem página
 * fica de fora), Componentes por categoria na ordem de `componentGroupIds`
 * (a página sem categoria, a de entrada, num grupo com o `id` da seção antes
 * delas), e as páginas por `order` e depois título.
 */
export function buildNav(entries: ContentEntry[], locale: string): NavSection[] {
  const sorted = entriesFor(entries, locale).sort(byOrderThenTitle(locale));
  const toLink = (entry: ContentEntry): NavLink => ({
    slug: entry.slug,
    title: entry.title,
    href: pathFor(entry.slug, locale),
  });
  const nav: NavSection[] = [];
  for (const section of sectionIds) {
    const inSection = sorted.filter((entry) => entry.section === section);
    if (inSection.length === 0) continue;
    if (section !== "componentes") {
      nav.push({ id: section, groups: [{ id: section, links: inSection.map(toLink) }] });
      continue;
    }
    // A página de entrada ("Todos os componentes") vem antes das categorias.
    const overview = inSection.filter((entry) => entry.group === undefined).map(toLink);
    const groups: NavGroup[] = overview.length > 0 ? [{ id: section, links: overview }] : [];
    for (const group of componentGroupIds) {
      const links = inSection.filter((entry) => entry.group === group).map(toLink);
      if (links.length > 0) groups.push({ id: group, links });
    }
    nav.push({ id: section, groups });
  }
  return nav;
}

/** A página anterior e a próxima na ordem do menu, atravessando seções. */
export function neighbors(nav: NavSection[], slug: string): { prev?: NavLink; next?: NavLink } {
  const links = nav.flatMap((section) => section.groups.flatMap((group) => group.links));
  const index = links.findIndex((link) => link.slug === slug);
  if (index === -1) return {};
  return { prev: links[index - 1], next: links[index + 1] };
}
