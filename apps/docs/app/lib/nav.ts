import { compareText } from "@geminexus/reactify/helpers";

import { defaultLocale, pathFor } from "./locale";
import {
  componentGroupIds,
  groupsOfSection,
  sectionGroupIds,
  sectionIds,
  type ComponentGroupId,
  type SectionGroupId,
  type SectionId,
} from "./sections";

export {
  componentGroupIds,
  sectionGroupIds,
  sectionIds,
  type ComponentGroupId,
  type SectionGroupId,
  type SectionId,
};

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
  /** A categoria em Componentes; nas outras seções, um grupo dela (`receitas` em Começar). */
  group?: ComponentGroupId | SectionGroupId;
  /** O componente documentado, nas páginas de componente. */
  component?: string;
  /** As peças a mais da página de componente (os `members[].name`), lidas sem executar o arquivo. */
  covers?: string[];
  /** Os ids dos exemplos de uma página `.mdx` (os `exampleRef("<id>")`), carregados antes de desenhar. */
  examples?: string[];
}

export interface NavLink {
  slug: string;
  title: string;
  href: string;
}

/**
 * Um grupo do menu: numa seção comum, o das páginas sem grupo (mesmo `id`
 * da seção) e um por grupo dela (`receitas`); em Componentes, uma categoria.
 */
export interface NavGroup {
  id: SectionId | ComponentGroupId | SectionGroupId;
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
 * fica de fora), Componentes por categoria na ordem de `componentGroupIds` e
 * as outras seções pelos grupos de `sectionGroupIds`. Em toda seção, as
 * páginas sem grupo (em Componentes, a de entrada) ficam num grupo com o `id`
 * da seção, antes dos outros; as páginas, por `order` e depois título.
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
    const ungrouped = inSection.filter((entry) => entry.group === undefined).map(toLink);
    const groups: NavGroup[] = ungrouped.length > 0 ? [{ id: section, links: ungrouped }] : [];
    const groupIds = section === "componentes" ? componentGroupIds : groupsOfSection(section);
    for (const group of groupIds) {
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
