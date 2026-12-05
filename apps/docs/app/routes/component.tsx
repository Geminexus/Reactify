import { Suspense, use } from "react";
import {
  data,
  useLoaderData,
  type ClientLoaderFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";

import { apiSummary, loadApiDoc, type ApiDoc, type ApiSummary } from "../api/api-doc";
import { ComponentDocPage } from "../doc/component-doc-page";
import { docToc } from "../doc/define";
import { componentDocLocale, loadComponentDoc, preloadExamples } from "../doc/docs";
import { siteMessages, uiLocaleOf } from "../i18n";
// Tipos à mão, sem o `./+types/component`: a rota só existe quando há um
// `.doc.ts` (`routes.ts`), e o typegen não gera o tipo de rota ausente.
type LoaderData = Awaited<ReturnType<typeof loader>>;

// O endereço sem a base do site (`/Reactify/en/…` → `/en/…`).
function withoutBase(pathname: string): string {
  const base = import.meta.env.BASE_URL.replace(/\/$/, "");
  return base && pathname.startsWith(base) ? pathname.slice(base.length) || "/" : pathname;
}

async function loadPage(locale: string, slug: string) {
  const doc = await loadComponentDoc(locale, slug);
  await preloadExamples(doc);
  return doc;
}

// O doc (`content/<idioma>/componentes/<slug>.doc.ts`, ou o do pt-BR sem
// tradução), os exemplos e as APIs ficam prontos antes de desenhar: a página
// pré-renderizada sai inteira. O loader devolve só o que serializa; o doc
// (com componentes) sai do cache do módulo.
export async function loader({ params, request }: LoaderFunctionArgs) {
  const slug = params.slug ?? "";
  const ui = uiLocaleOf(withoutBase(new URL(request.url).pathname));
  const locale = componentDocLocale(ui, slug);
  if (!locale) throw data(null, { status: 404 });
  const doc = await loadPage(locale, slug);
  // Só o recorte que a página usa (nome, import, 1ª frase, padrões): o JSON
  // inteiro iria duas vezes, no HTML e no `.data`.
  const apis = (await Promise.all(doc.api.map((name) => loadApiDoc(name))))
    .filter((api): api is ApiDoc => api !== undefined)
    .map(apiSummary);
  return {
    locale,
    slug,
    apis,
    // O sumário da casca (`doc-layout.tsx` o lê do `loaderData`).
    toc: docToc(doc, siteMessages(ui).componentDoc.sections),
  };
}

// Na navegação pelo site, o módulo do doc e os exemplos chegam junto com os dados.
export async function clientLoader({ serverLoader }: ClientLoaderFunctionArgs) {
  const loaded = (await serverLoader()) as LoaderData;
  await loadPage(loaded.locale, loaded.slug);
  return loaded;
}

function Page({ locale, slug, apis }: { locale: string; slug: string; apis: ApiSummary[] }) {
  const doc = use(loadComponentDoc(locale, slug));
  return <ComponentDocPage doc={doc} apis={apis} />;
}

/** A página de um componente (`/componentes/<slug>`), desenhada pelo `ComponentDocPage`. */
export default function ComponentRoute() {
  const loaderData = useLoaderData<LoaderData>();
  return (
    <Suspense>
      <Page locale={loaderData.locale} slug={loaderData.slug} apis={loaderData.apis} />
    </Suspense>
  );
}
