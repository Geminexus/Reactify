import { Suspense, use, useEffect, useState, type ComponentType } from "react";
import { data, useLoaderData, type LoaderFunctionArgs } from "react-router";

import { apiDefaults, loadApiDoc } from "../api/api-doc";
import { componentDocLocale, loadComponentDoc } from "../doc/docs";
import { useSiteLocale } from "../i18n";
import { defaultLocale } from "../lib/locale";
import { exampleBoxClass } from "../page/example";
import { themeFromQuery, usageValuesOf, type UsageReadyMessage } from "../page/frame-query";
import { initialValues, propsOf } from "../page/usage-values";
// Tipos à mão, sem o `./+types/usage`: a rota só existe quando alguma página
// tem Uso de casca (`routes.ts`), e o typegen não gera o de rota ausente.
type LoaderData = Awaited<ReturnType<typeof loader>>;

// O Uso de casca (`usage.layout: "app"`) sozinho, para o iframe do
// playground: o `main` e o link de pular da casca ficam fora da página do
// site. Uma rota pré-renderizada por página com esse Uso
// (`react-router.config.ts`).
export async function loader({ params }: LoaderFunctionArgs) {
  const slug = params.slug ?? "";
  if (!componentDocLocale(defaultLocale, slug)) throw data(null, { status: 404 });
  return { slug };
}

function UsageBody({ slug }: { slug: string }) {
  const { locale } = useSiteLocale();
  const doc = use(loadComponentDoc(componentDocLocale(locale, slug) ?? defaultLocale, slug));
  const api = use(loadApiDoc(doc.name));
  const defaults = api ? apiDefaults(api) : {};
  const { controls, children } = doc.usage;
  const [values, setValues] = useState(() => initialValues(controls, defaults));
  // Os valores chegam da página a cada mudança de controle; o aviso de
  // pronto pede os atuais (a página pode ter mudado antes da carga).
  useEffect(() => {
    const onMessage = (event: MessageEvent) => {
      if (event.source !== window.parent || event.origin !== window.location.origin) return;
      const next = usageValuesOf(event.data, slug);
      if (next) setValues(next);
    };
    window.addEventListener("message", onMessage);
    if (window.parent !== window) {
      const ready: UsageReadyMessage = { type: "reactify-usage-ready", slug };
      window.parent.postMessage(ready, window.location.origin);
    }
    return () => window.removeEventListener("message", onMessage);
  }, [slug]);
  const { live } = propsOf(controls, values, defaults);
  const Component = doc.usage.component as ComponentType<Record<string, unknown>>;
  return (
    <div className={exampleBoxClass("app", "fill")}>
      <Component {...live}>{children}</Component>
    </div>
  );
}

/**
 * `/_uso/<slug>?tema=dark&lang=pt-BR`. Desenha só no navegador: o tema e o
 * idioma vêm do endereço, que a página pré-renderizada não conhece.
 */
export default function UsageRoute() {
  const loaderData = useLoaderData<LoaderData>();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return (
    <>
      <title>{loaderData.slug}</title>
      <meta name="robots" content="noindex" />
      <script dangerouslySetInnerHTML={{ __html: themeFromQuery }} />
      {mounted && (
        <Suspense>
          <UsageBody slug={loaderData.slug} />
        </Suspense>
      )}
    </>
  );
}
