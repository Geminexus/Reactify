import type { BreadcrumbConfig } from "@geminexus/reactify/components/navigation/breadcrumbs/breadcrumbs";
import { FileJsonIcon } from "lucide-react";
import { data } from "react-router";

import { apiJsonHref, loadApiDoc, type ApiDoc } from "../api/api-doc";
import type { SiteMessages } from "../i18n";
import type { NavSection } from "../lib/nav";
import { ApiTable } from "../page/api-table";
import type { RouteHeader, RouteHeaderHandle } from "../site/doc-layout";
import type { Route } from "./+types/api";

// A API sai do JSON gerado no build (`scripts/build-api.mjs`); a rota é
// pré-renderizada para cada componente (`react-router.config.ts`).
export async function loader({ params }: Route.LoaderArgs) {
  const doc = await loadApiDoc(params.name);
  if (!doc) throw data(null, { status: 404 });
  return { doc };
}

// Componentes → a página do componente (quando existe) → API.
function breadcrumbs(doc: ApiDoc, messages: SiteMessages, nav: NavSection[]): BreadcrumbConfig[] {
  const section = nav.find((item) => item.id === "componentes");
  const links = section?.groups.flatMap((group) => group.links) ?? [];
  return [
    { label: messages.sections.componentes, href: links[0]?.href },
    { label: doc.name, href: links.find((link) => link.title === doc.name)?.href },
    { label: messages.api.crumb },
  ];
}

function header(
  loaderData: unknown,
  messages: SiteMessages,
  nav: NavSection[],
): RouteHeader | undefined {
  const doc = (loaderData as { doc?: ApiDoc } | undefined)?.doc;
  if (!doc) return undefined;
  return {
    title: doc.name,
    tabTitle: messages.api.pageTitle(doc.name),
    description: messages.api.pageDescription(doc.name),
    breadcrumbs: breadcrumbs(doc, messages, nav),
    // A peça interna (os `*FieldRenderer`) tem página, mas não aparece na busca.
    searchable: !doc.internal,
    meta: (
      <>
        <code className="font-mono text-meta [overflow-wrap:anywhere] text-muted-foreground">
          {`import { ${doc.name} } from "${doc.import}"`}
        </code>
        <a
          href={apiJsonHref(doc.name)}
          // O nome do arquivo não é conteúdo: fora do índice da busca.
          data-pagefind-ignore="all"
          className="inline-flex items-center gap-1 rounded-sm font-semibold text-foreground underline decoration-primary underline-offset-4 hover:text-primary focus-visible:focus-outline"
        >
          <FileJsonIcon aria-hidden className="size-4" />
          {`${doc.name}.json`}
        </a>
      </>
    ),
  };
}

export const handle: RouteHeaderHandle = { header };

/** A página de API de um componente: as abas e o filtro do `ApiTable`. */
export default function ApiPage({ loaderData }: Route.ComponentProps) {
  return <ApiTable name={loaderData.doc.name} doc={loaderData.doc} />;
}
