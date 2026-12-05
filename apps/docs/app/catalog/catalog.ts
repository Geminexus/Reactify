import { compareText } from "@geminexus/reactify/helpers";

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
   * frase da página (vence a 1ª frase do TSDoc).
   */
  pages: readonly {
    component: string;
    href: string;
    group?: ComponentGroupId;
    description?: string;
  }[];
  locale: string;
}

/**
 * Todas as peças públicas por categoria (V13), na ordem do menu e, dentro
 * de cada uma, por nome. A peça interna fica de fora. Cada item leva à
 * página do componente, quando ela existe, ou à página de API. Peça pública
 * sem categoria lança: o build para em vez de ela sumir da lista.
 */
export function buildCatalog({
  apis,
  categories,
  pages,
  locale,
}: BuildCatalogOptions): CatalogGroup[] {
  const pageOf = new Map(pages.map((page) => [page.component, page]));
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
    const items = byGroup.get(group) ?? [];
    items.push({
      name: api.name,
      description: page?.description ?? api.description,
      href: page?.href ?? pathFor(`api/${api.name}`, locale),
      hasPage: page !== undefined,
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
