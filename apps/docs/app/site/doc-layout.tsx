import {
  Breadcrumbs,
  type BreadcrumbConfig,
} from "@geminexus/reactify/components/navigation/breadcrumbs/breadcrumbs";
import { AppShell } from "@geminexus/reactify/components/shell/app-shell/app-shell";
import { Drawer } from "@geminexus/reactify/components/shell/drawer/drawer";
import { Page } from "@geminexus/reactify/components/shell/page/page";
import { Container } from "@geminexus/reactify/components/shell/row/row";
import { useMemo } from "react";
import { Outlet, useLocation, useMatches } from "react-router";

import { useSiteLocale, type SiteMessages } from "../i18n";
import { resolvePath } from "../lib/locale";
import type { TocItem } from "../lib/mdx-toc";
import { buildNav, neighbors, type ContentEntry, type NavSection } from "../lib/nav";
import { availablePages, contentEntries, findEntry } from "./content";
import { toKitNav } from "./doc-nav";
import { Pager } from "./pager";
import { SiteAppBar } from "./site-app-bar";
import { TocAside, TocCollapsible } from "./toc";

// O sumário que a página MDX exporta em `handle` (plugin `rehypeToc`).
function useToc(): TocItem[] {
  const matches = useMatches();
  const handle = matches[matches.length - 1]?.handle as { toc?: TocItem[] } | undefined;
  return handle?.toc ?? [];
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
 * A casca das páginas da doc: barra do topo, menu lateral por seção, a
 * página (título, frase e aviso de fallback), o sumário à direita a partir de
 * `lg` e anterior/próxima no pé.
 */
export default function DocLayout() {
  const { pathname } = useLocation();
  const { locale, messages } = useSiteLocale();
  const resolved = resolvePath(pathname, availablePages);
  const entry = findEntry(resolved.locale, resolved.slug);
  const nav = useMemo(() => buildNav(contentEntries, locale), [locale]);
  const kitNav = useMemo(() => toKitNav(nav, messages), [nav, messages]);
  const toc = useToc();
  const { prev, next } = neighbors(nav, resolved.slug);
  const title = entry ? `${entry.title} · Reactify` : "Reactify";

  return (
    <AppShell
      appBar={<SiteAppBar />}
      start={<Drawer nav={kitNav} label={messages.docNavigation} />}
      scroll="document"
    >
      <title>{title}</title>
      {entry && <meta name="description" content={entry.description} />}
      <div className="px-4 py-6 md:px-8 md:py-8">
        <Container width="contained" gutters={false} className="flex gap-10">
          <Page
            className="flex-1 p-0 md:p-0"
            breadcrumbs={entry && <Breadcrumbs items={trail(entry, nav, messages)} />}
            title={entry?.title}
            classNames={{ title: "text-display" }}
            description={entry?.description}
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
