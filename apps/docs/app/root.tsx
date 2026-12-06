import { MDXProvider } from "@mdx-js/react";
import { KitProvider, type LinkRenderer } from "@geminexus/reactify/lib/kit-provider";
import { themeScript } from "@geminexus/reactify/lib/theme";
import { useEffect, useMemo, useSyncExternalStore, type ReactNode } from "react";
import {
  isRouteErrorResponse,
  Link,
  Links,
  Meta,
  Outlet,
  Scripts,
  ScrollRestoration,
  useLocation,
} from "react-router";

import type { Route } from "./+types/root";
import stylesheet from "./app.css?url";
import { kitLocaleOf, siteMessages, SiteLocaleContext, uiLocaleOf } from "./i18n";
import { frameQuery } from "./page/frame-query";
import { mdxComponents } from "./site/mdx-components";
import { NotFound } from "./site/not-found";

/** Chave do tema no `localStorage`: a mesma no script do `<head>` e no provider. */
const THEME_KEY = "reactify-docs-theme";

export const links: Route.LinksFunction = () => [
  {
    rel: "icon",
    type: "image/svg+xml",
    href: `${import.meta.env.BASE_URL}brand/favicon-color.svg`,
  },
  { rel: "stylesheet", href: stylesheet },
];

// Estável, fora do componente: o kit desenha os links (menu, botões com
// `href`) pelo `Link` do router, que soma o `basename`.
const linkRenderer: LinkRenderer = (href, children, props) => (
  <Link to={href} {...props}>
    {children}
  </Link>
);

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  // As rotas de iframe (`/_exemplo/<id>`, `/_uso/<slug>`) seguem o tema e o
  // idioma da página que as abriu.
  const frame = frameQuery(pathname, search);
  const frameTheme = frame.theme;
  const locale = frame.locale ?? uiLocaleOf(pathname);
  const site = useMemo(() => ({ locale, messages: siteMessages(locale) }), [locale]);
  // `data-hydrated` no `<html>`: a casca hidratou e os botões respondem (o
  // e2e espera por ele antes de clicar; o HTML pré-renderizado já mostra os
  // botões antes disso).
  useEffect(() => {
    document.documentElement.dataset.hydrated = "";
  }, []);
  return (
    // O script do tema troca a classe do `<html>` antes do React: a diferença
    // na hidratação é esperada.
    <html lang={locale} suppressHydrationWarning>
      <head>
        <meta charSet="utf-8" />
        <meta name="viewport" content="width=device-width, initial-scale=1" />
        <script dangerouslySetInnerHTML={{ __html: themeScript({ storageKey: THEME_KEY }) }} />
        <Meta />
        <Links />
      </head>
      <body>
        <SiteLocaleContext.Provider value={site}>
          <KitProvider
            locale={kitLocaleOf(locale)}
            theme={frameTheme}
            themeStorageKey={frameTheme ? null : THEME_KEY}
            linkRenderer={linkRenderer}
            currentPath={pathname}
          >
            <MDXProvider components={mdxComponents}>{children}</MDXProvider>
          </KitProvider>
        </SiteLocaleContext.Provider>
        <ScrollRestoration />
        <Scripts />
      </body>
    </html>
  );
}

export default function Root() {
  return <Outlet />;
}

const noSubscribe = () => () => {};

// Endereço sem página (o fallback de SPA do build, o `404.html` do Pages, cai
// aqui) e erro de render. O HTML do fallback traz a casca vazia: a página só
// entra depois de hidratar, para a hidratação bater com ele.
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  const hydrated = useSyncExternalStore(
    noSubscribe,
    () => true,
    () => false,
  );
  if (!hydrated) return null;
  return (
    <NotFound kind={isRouteErrorResponse(error) && error.status === 404 ? "notFound" : "error"} />
  );
}
