import { Suspense, use } from "react";
import {
  data,
  useLoaderData,
  type ClientLoaderFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";

import { loadApiDoc } from "../api/api-doc";
import { loadPrimitiveFamily, preloadExamples, primitiveFamilyLocale } from "../doc/docs";
import { PrimitiveFamilyPage } from "../doc/primitive-family-page";
import { primitiveFamilyToc } from "../doc/primitive-family";
import { uiLocaleOf } from "../i18n";
import { withoutBase } from "../lib/locale";
// Tipos à mão, sem o `./+types/primitive-family`: a rota só existe quando há
// um `primitivos/*.doc.ts` (`routes.ts`), e o typegen não gera o de rota ausente.
type LoaderData = Awaited<ReturnType<typeof loader>>;

// O doc, os exemplos e as APIs (o `ApiTable` lê o JSON pelo cache) ficam
// prontos antes de desenhar: a página pré-renderizada sai inteira.
async function loadPage(locale: string, slug: string) {
  const doc = await loadPrimitiveFamily(locale, slug);
  await Promise.all([
    preloadExamples(doc),
    ...doc.sections.flatMap((section) =>
      section.api.map((name) => loadApiDoc(`primitives/${name}`)),
    ),
  ]);
  return doc;
}

export async function loader({ params, request }: LoaderFunctionArgs) {
  const slug = params.slug ?? "";
  const ui = uiLocaleOf(withoutBase(new URL(request.url).pathname, import.meta.env.BASE_URL));
  const locale = primitiveFamilyLocale(ui, slug);
  if (!locale) throw data(null, { status: 404 });
  const doc = await loadPage(locale, slug);
  // O sumário da casca (`doc-layout.tsx` o lê do `loaderData`).
  return { locale, slug, toc: primitiveFamilyToc(doc) };
}

export async function clientLoader({ serverLoader }: ClientLoaderFunctionArgs) {
  const loaded = (await serverLoader()) as LoaderData;
  await loadPage(loaded.locale, loaded.slug);
  return loaded;
}

function Page({ locale, slug }: { locale: string; slug: string }) {
  const doc = use(loadPrimitiveFamily(locale, slug));
  return <PrimitiveFamilyPage doc={doc} />;
}

/** A página de uma família de primitivos (`/primitivos/<slug>`). */
export default function PrimitiveFamilyRoute() {
  const loaderData = useLoaderData<LoaderData>();
  return (
    <Suspense>
      <Page locale={loaderData.locale} slug={loaderData.slug} />
    </Suspense>
  );
}
