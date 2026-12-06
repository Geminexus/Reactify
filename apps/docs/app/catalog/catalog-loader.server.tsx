import { KitProvider } from "@geminexus/reactify/lib/kit-provider";
import type { LoaderFunctionArgs } from "react-router";

import { componentDocLocale, loadComponentDoc } from "../doc/docs";
import { kitLocaleOf, uiLocaleOf } from "../i18n";
import { withoutBase } from "../lib/locale";
import { contentEntries } from "../site/content";
import { catalogThumbnails, type CatalogThumbnail } from "./thumbnails";

/** O que a página de "Todos os componentes" recebe do loader. */
export interface CatalogLoaderData {
  /** A miniatura de cada peça com página (ou coberta por uma), em HTML. */
  thumbnails: Record<string, CatalogThumbnail>;
}

/**
 * O loader de "Todos os componentes" (`componentes.mdx`): roda só no build,
 * na pré-renderização. Carrega o doc de cada página de componente do idioma
 * (ou o do pt-BR, sem tradução) e desenha as miniaturas em HTML, no locale
 * do kit do idioma. O navegador recebe só esse HTML (no da página e no
 * `.data` da navegação), nunca os docs.
 */
export async function loader({ request }: LoaderFunctionArgs): Promise<CatalogLoaderData> {
  const ui = uiLocaleOf(withoutBase(new URL(request.url).pathname, import.meta.env.BASE_URL));
  const slugs = new Set(
    contentEntries
      .filter((entry) => entry.component !== undefined && entry.section === "componentes")
      .map((entry) => entry.slug.split("/").at(-1) ?? entry.slug),
  );
  const docs = await Promise.all(
    [...slugs].flatMap((slug) => {
      const locale = componentDocLocale(ui, slug);
      return locale ? [loadComponentDoc(locale, slug)] : [];
    }),
  );
  return {
    thumbnails: catalogThumbnails(docs, (node) => (
      <KitProvider locale={kitLocaleOf(ui)} toaster={false}>
        {node}
      </KitProvider>
    )),
  };
}
