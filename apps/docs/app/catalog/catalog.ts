import { compareText } from "@geminexus/reactify/helpers";

import { primitiveAnchor } from "../doc/primitive-family";
import { pathFor } from "../lib/locale";
import { componentGroupIds, type ComponentGroupId } from "../lib/sections";

/** O que a lista de peças lê de cada `ApiDoc` de componente. */
export interface CatalogApi {
  name: string;
  /** A 1ª frase do TSDoc, numa linha. */
  description: string;
  /** Peça interna (`@internal`): fica fora da lista. */
  internal?: boolean;
}

export interface CatalogItem {
  name: string;
  description: string;
  /** A página do componente, quando existe; senão, a página de API. */
  href: string;
  hasPage: boolean;
  /** O título da página que cobre a peça (`covers`); a peça com página própria não tem. */
  memberOf?: string;
}

/** A miniatura de uma peça, já em HTML, e a escala com que o quadro a reduz. */
export interface CatalogThumbnail {
  html: string;
  scale: number;
}

/**
 * A miniatura do membro sem a própria: o nome da peça da página, cuja
 * miniatura o catálogo reusa (o HTML vai uma vez só no `.data`).
 */
export interface CatalogThumbnailRef {
  ref: string;
}

export type CatalogThumbnailEntry = CatalogThumbnail | CatalogThumbnailRef;

/**
 * A miniatura de uma peça no catálogo: a própria ou, no membro, a da página
 * referida. Sem miniatura, `undefined`.
 */
export function resolveThumbnail(
  thumbnails: Readonly<Record<string, CatalogThumbnailEntry>>,
  name: string,
): CatalogThumbnail | undefined {
  const entry = thumbnails[name];
  if (entry && "ref" in entry) {
    const page = thumbnails[entry.ref];
    return page && !("ref" in page) ? page : undefined;
  }
  return entry;
}

export interface CatalogGroup {
  id: ComponentGroupId;
  items: CatalogItem[];
}

export interface BuildCatalogOptions {
  apis: readonly CatalogApi[];
  /** A categoria de cada peça pública (`componentCategories`). */
  categories: Readonly<Partial<Record<string, ComponentGroupId>>>;
  /**
   * As páginas de componente do idioma: o componente, o endereço, a
   * categoria que o `defineComponentDoc` declara (tem de ser a do mapa) e a
   * frase da página (vence a 1ª frase do TSDoc). `covers` são as peças a
   * mais da página (os `members`), que levam à âncora de cada uma.
   */
  pages: readonly {
    component: string;
    /** O título da página ("Campos de texto"); padrão: `component`. */
    title?: string;
    href: string;
    group?: ComponentGroupId;
    description?: string;
    covers?: readonly string[];
  }[];
  locale: string;
}

// A peça coberta por uma página (membro): o endereço da âncora dela e o
// título da página. Duas páginas para a mesma peça lançam, citando as duas.
function coveredHrefs(
  pages: BuildCatalogOptions["pages"],
): Map<string, { href: string; title: string }> {
  const own = new Map(pages.map((page) => [page.component, page.href]));
  // A página que cobre cada peça (sem a âncora), para citar no erro.
  const coveredBy = new Map<string, string>();
  const covered = new Map<string, { href: string; title: string }>();
  for (const page of pages) {
    for (const name of page.covers ?? []) {
      if (name === page.component) {
        throw new Error(
          `Todos os componentes: "${name}" já é o name da página ${page.href}. Tire-o dos \`members\` dela.`,
        );
      }
      const other = own.get(name) ?? coveredBy.get(name);
      if (other !== undefined) {
        throw new Error(
          `Todos os componentes: "${name}" está em duas páginas, ${other} e ${page.href}. Deixe-o numa só (no \`name\` ou nos \`members\` dela).`,
        );
      }
      coveredBy.set(name, page.href);
      covered.set(name, {
        href: `${page.href}#${primitiveAnchor(name)}`,
        title: page.title ?? page.component,
      });
    }
  }
  return covered;
}

/**
 * Todas as peças públicas por categoria (V13), na ordem do menu e, dentro
 * de cada uma, por nome. A peça interna fica de fora. Cada item leva à
 * página do componente, quando ela existe, à âncora dele na página que o
 * cobre (`covers`) ou à página de API. Peça pública sem categoria, ou peça
 * em duas páginas, lança: o build para em vez de ela sumir da lista.
 */
export function buildCatalog({
  apis,
  categories,
  pages,
  locale,
}: BuildCatalogOptions): CatalogGroup[] {
  const pageOf = new Map(pages.map((page) => [page.component, page]));
  const coveredOf = coveredHrefs(pages);
  const byGroup = new Map<ComponentGroupId, CatalogItem[]>();
  for (const api of apis) {
    if (api.internal) continue;
    const group = categories[api.name];
    if (!group) {
      throw new Error(
        `Todos os componentes: "${api.name}" não tem categoria. Ponha-o em componentCategories (app/catalog/categories.ts).`,
      );
    }
    const page = pageOf.get(api.name);
    // Duas fontes da categoria (o mapa e a página): divergindo, a peça
    // apareceria numa categoria no menu e noutra aqui.
    if (page?.group && page.group !== group) {
      throw new Error(
        `Todos os componentes: "${api.name}" está em "${group}" no componentCategories (app/catalog/categories.ts), mas a página dele declara "${page.group}". Use a mesma categoria nos dois.`,
      );
    }
    const covered = coveredOf.get(api.name);
    const items = byGroup.get(group) ?? [];
    items.push({
      name: api.name,
      description: page?.description ?? api.description,
      href: page?.href ?? covered?.href ?? pathFor(`api/${api.name}`, locale),
      hasPage: page !== undefined || covered !== undefined,
      ...(page === undefined && covered ? { memberOf: covered.title } : {}),
    });
    byGroup.set(group, items);
  }
  return componentGroupIds
    .filter((id) => byGroup.has(id))
    .map((id) => ({
      id,
      items: (byGroup.get(id) ?? []).sort((a, b) => compareText(a.name, b.name, locale)),
    }));
}
