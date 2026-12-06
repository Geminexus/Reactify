import {
  Breadcrumbs,
  type BreadcrumbConfig,
} from "@geminexus/reactify/components/navigation/breadcrumbs/breadcrumbs";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { Drawer } from "@geminexus/reactify/components/shell/drawer/drawer";
import { Page } from "@geminexus/reactify/components/shell/page/page";
import { Container } from "@geminexus/reactify/components/shell/row/row";
import { useEffect, useMemo, type ReactNode } from "react";
import {
  Outlet,
  useLocation,
  useMatches,
  useNavigationType,
  type ClientLoaderFunctionArgs,
  type LoaderFunctionArgs,
} from "react-router";

import { loadExample } from "../doc/examples";
import { pageTitle, useSiteLocale, type SiteMessages } from "../i18n";
import { markdownHref } from "../llms/href";
import { resolvePath, withoutBase } from "../lib/locale";
import type { TocItem } from "../lib/mdx-toc";
import { buildNav, neighbors, type ContentEntry, type NavSection } from "../lib/nav";
import { InlineMarkdown, plainText } from "../page/markdown-text";
import { availablePages, contentEntries, findEntry } from "./content";
import { toKitNav } from "./doc-nav";
import { Pager } from "./pager";
import { SiteAppBar } from "./site-app-bar";
import { TocAside, TocCollapsible } from "./toc";

// O sumário que a página MDX exporta em `handle` (plugin `rehypeToc`), ou o
// que a página de componente devolve no loader (sai das seções do doc).
function useToc(): TocItem[] {
  const matches = useMatches();
  const leaf = matches[matches.length - 1];
  const handle = leaf?.handle as { toc?: TocItem[] } | undefined;
  const loaded = leaf?.loaderData as { toc?: TocItem[] } | undefined;
  return handle?.toc ?? loaded?.toc ?? [];
}

/** O cabeçalho que uma rota fora do conteúdo (a página de API) dá à casca. */
export interface RouteHeader {
  /** O `h1`. */
  title: string;
  /** O título da aba, quando difere do `h1` ("API do Button"). */
  tabTitle?: string;
  /** Vai só para o `<meta name="description">`. */
  description: string;
  breadcrumbs: BreadcrumbConfig[];
  /** Ao lado do título (o import, o link do JSON). */
  meta?: ReactNode;
  /** `false` tira a página da busca (a API de uma peça interna). Padrão `true`. */
  searchable?: boolean;
}

/**
 * O `handle` de uma rota fora do conteúdo: monta o cabeçalho a partir dos
 * dados do loader, do dicionário e do menu.
 */
export interface RouteHeaderHandle {
  header: (data: unknown, messages: SiteMessages, nav: NavSection[]) => RouteHeader | undefined;
}

function useRouteHeader(messages: SiteMessages, nav: NavSection[]): RouteHeader | undefined {
  const matches = useMatches();
  const leaf = matches[matches.length - 1];
  const handle = leaf?.handle as Partial<RouteHeaderHandle> | undefined;
  return handle?.header?.(leaf?.loaderData, messages, nav);
}

// A trilha até a página: a seção e, em Componentes, a categoria (cada uma
// leva à primeira página dela) e a página aberta.
function trail(entry: ContentEntry, nav: NavSection[], messages: SiteMessages): BreadcrumbConfig[] {
  const section = nav.find((item) => item.id === entry.section);
  const group = section?.groups.find((item) => item.id === (entry.group ?? entry.section));
  const items: BreadcrumbConfig[] = [
    { label: messages.sections[entry.section], href: section?.groups[0]?.links[0]?.href },
  ];
  if (entry.group) {
    items.push({ label: messages.groups[entry.group], href: group?.links[0]?.href });
  }
  items.push({ label: entry.title });
  return items;
}

/**
 * Leva à vista a âncora da URL ao chegar numa página por link (o cartão de um
 * membro em "Todos os componentes" aponta para `/componentes/<slug>#<membro>`).
 * O `ScrollRestoration` procura a âncora antes de a página nova terminar de
 * desenhar e, sem achá-la, deixa a página no topo. Só na navegação PUSH: o
 * voltar e o avançar mantêm a posição que o `ScrollRestoration` restaura.
 * Depois de rolar, o foco vai ao alvo, para o leitor de tela chegar à seção.
 */
function useHashOnArrival(pathname: string) {
  const navigationType = useNavigationType();
  useEffect(() => {
    if (navigationType !== "PUSH" || window.location.hash === "") return;
    let id: string;
    try {
      id = decodeURIComponent(window.location.hash.slice(1));
    } catch {
      // Hash malformado (`#%E0%A4%A`): não há alvo para levar à vista.
      return;
    }
    const target = document.getElementById(id);
    if (!target) return;
    target.scrollIntoView();
    // O título não é focável: `tabIndex={-1}` deixa o foco chegar sem pô-lo no Tab.
    if (target.tabIndex < 0 && !target.hasAttribute("tabindex")) target.tabIndex = -1;
    target.focus({ preventScroll: true });
  }, [pathname, navigationType]);
}

// Os exemplos da página `.mdx` (os do `<DocExample>`) prontos antes de
// desenhar: na pré-renderização a página sai inteira, e na navegação o
// `use` acha a promessa resolvida (o cache de `doc/examples.ts`), sem o
// "carregando" de cada moldura.
async function preloadPageExamples(request: Request): Promise<null> {
  const pathname = withoutBase(new URL(request.url).pathname, import.meta.env.BASE_URL);
  // O `.data` da pré-renderização é o da página de mesmo endereço.
  const resolved = resolvePath(pathname.replace(/\.data$/, ""), availablePages);
  const entry = findEntry(resolved.locale, resolved.slug);
  await Promise.all((entry?.examples ?? []).map((id) => loadExample(id)));
  return null;
}

export async function loader({ request }: LoaderFunctionArgs) {
  return preloadPageExamples(request);
}

// Na navegação pelo site, sem buscar o `.data`: só os exemplos da página.
export async function clientLoader({ request }: ClientLoaderFunctionArgs) {
  return preloadPageExamples(request);
}

// A casca não tem parâmetro próprio: sem isto, ir de uma página `.mdx` a
// outra não rodaria o `clientLoader` e os exemplos da nova não carregariam.
export function shouldRevalidate() {
  return true;
}

/**
 * A casca das páginas da doc: barra do topo, menu lateral por seção, a
 * página (título, frase e aviso de fallback), o sumário à direita a partir de
 * `lg` e anterior/próxima no pé.
 */
export default function DocLayout() {
  const { pathname } = useLocation();
  useHashOnArrival(pathname);
  const { locale, messages } = useSiteLocale();
  const resolved = resolvePath(pathname, availablePages);
  const entry = findEntry(resolved.locale, resolved.slug);
  const nav = useMemo(() => buildNav(contentEntries, locale), [locale]);
  const kitNav = useMemo(() => toKitNav(nav, messages), [nav, messages]);
  const toc = useToc();
  const routeHeader = useRouteHeader(messages, nav);
  const { prev, next } = neighbors(nav, resolved.slug);
  const title = pageTitle(messages, entry?.title ?? routeHeader?.tabTitle ?? routeHeader?.title);
  const breadcrumbs = entry ? trail(entry, nav, messages) : routeHeader?.breadcrumbs;
  const description = entry?.description ?? routeHeader?.description;
  const searchable = entry !== undefined || routeHeader?.searchable !== false;
  // A versão em Markdown da página (para agentes que leem o HTML): o mesmo
  // endereço, sem a barra final, com `.md`.
  const markdown = markdownHref(
    withoutBase(pathname, import.meta.env.BASE_URL),
    import.meta.env.BASE_URL,
  );

  return (
    <AppShell
      appBar={<SiteAppBar />}
      start={<Drawer nav={kitNav} label={messages.docNavigation} />}
      scroll="document"
    >
      <title>{title}</title>
      {description && <meta name="description" content={plainText(description)} />}
      {(entry || routeHeader) && <link rel="alternate" type="text/markdown" href={markdown} />}
      <div className="px-4 py-6 md:px-8 md:py-8">
        <Container width="contained" gutters={false} className="flex gap-10">
          <Page
            className="flex-1 p-0 md:p-0"
            // O que a busca (Pagefind, no build) indexa: só a página, com a
            // seção para agrupar o resultado; a rota fora do conteúdo é a API.
            data-pagefind-body={searchable ? "" : undefined}
            data-pagefind-meta={searchable ? `section:${entry?.section ?? "api"}` : undefined}
            breadcrumbs={
              breadcrumbs && <Breadcrumbs items={breadcrumbs} data-pagefind-ignore="all" />
            }
            title={entry?.title ?? routeHeader?.title}
            meta={routeHeader?.meta}
            classNames={{ title: "text-display" }}
            description={entry && <InlineMarkdown text={entry.description} />}
            alerts={
              resolved.fallback
                ? [
                    {
                      id: "fallback",
                      tone: "info",
                      title: messages.fallbackTitle,
                      children: messages.fallbackBody,
                    },
                  ]
                : undefined
            }
          >
            <div className="flex flex-col gap-6">
              <TocCollapsible items={toc} />
              <div>
                <Outlet />
              </div>
            </div>
            <Pager prev={prev} next={next} />
          </Page>
          <TocAside items={toc} />
        </Container>
      </div>
    </AppShell>
  );
}
