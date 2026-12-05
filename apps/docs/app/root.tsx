import { MDXProvider } from "@mdx-js/react";
import { KitProvider, type LinkRenderer } from "@geminexus/reactify/lib/kit-provider";
import { themeScript, type KitResolvedTheme } from "@geminexus/reactify/lib/theme";
import { useMemo, type ReactNode } from "react";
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
import { locales, type Locale } from "./lib/locale";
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

// A rota `/_exemplo/<id>?tema=dark&lang=en` (o `iframe` das molduras de
// exemplo) tem o tema e o idioma da página que a abriu, não o tema gravado do
// site nem o idioma do endereço (a rota não tem prefixo de idioma).
function exampleFrame(
  pathname: string,
  search: string,
): { theme?: KitResolvedTheme; locale?: Locale } {
  if (!pathname.startsWith("/_exemplo/")) return {};
  const query = new URLSearchParams(search);
  const theme = query.get("tema");
  const lang = query.get("lang") ?? "";
  return {
    theme: theme === "light" || theme === "dark" ? theme : undefined,
    locale: (locales as readonly string[]).includes(lang) ? (lang as Locale) : undefined,
  };
}

export function Layout({ children }: { children: ReactNode }) {
  const { pathname, search } = useLocation();
  const frame = exampleFrame(pathname, search);
  const frameTheme = frame.theme;
  const locale = frame.locale ?? uiLocaleOf(pathname);
  const site = useMemo(() => ({ locale, messages: siteMessages(locale) }), [locale]);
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

// Endereço sem página (o fallback de SPA do build cai aqui) e erro de render.
export function ErrorBoundary({ error }: Route.ErrorBoundaryProps) {
  return (
    <NotFound kind={isRouteErrorResponse(error) && error.status === 404 ? "notFound" : "error"} />
  );
}
