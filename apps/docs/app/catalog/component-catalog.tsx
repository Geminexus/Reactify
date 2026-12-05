import { BracesIcon, ChevronRightIcon } from "lucide-react";
import { useMemo } from "react";
import { Link } from "react-router";

import { useSiteLocale } from "../i18n";
import { InlineMarkdown } from "../page/markdown-text";
import { siteCatalog } from "./site-catalog";

/**
 * "Todos os componentes": as peças públicas por categoria, cada uma com a
 * frase do TSDoc. A que tem página leva a ela; a que ainda não tem, à página
 * de API (marcada com "API"). O título de cada categoria é âncora
 * (`/componentes#formulario`), para a home levar direto a ela.
 */
export function ComponentCatalog() {
  const { locale, messages } = useSiteLocale();
  const groups = useMemo(() => siteCatalog(locale), [locale]);
  const text = messages.catalog;
  return (
    <div className="flex flex-col gap-12">
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`catalogo-${group.id}`}>
          <h2
            id={group.id}
            className="mb-4 flex scroll-mt-24 items-baseline gap-2 text-heading text-foreground"
          >
            <span id={`catalogo-${group.id}`}>{messages.groups[group.id]}</span>
            <span className="text-ui font-normal text-muted-foreground tabular-nums">
              {group.items.length}
            </span>
          </h2>
          <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 sm:grid-cols-2 2xl:grid-cols-3">
            {group.items.map((item) => (
              <li key={item.name} className="flex">
                <Link
                  to={item.href}
                  className="group flex w-full min-w-0 flex-col gap-1 rounded-lg border border-border bg-card px-4 py-3 transition-colors duration-(--duration-fast) hover:border-primary-outline/60 hover:bg-accent focus-visible:focus-outline"
                >
                  <span className="flex items-center gap-2">
                    <code className="min-w-0 flex-1 font-mono text-ui font-semibold [overflow-wrap:anywhere] text-foreground group-hover:text-primary-outline">
                      {item.name}
                    </code>
                    {item.hasPage ? (
                      <ChevronRightIcon
                        aria-hidden
                        className="size-4 shrink-0 text-muted-foreground"
                      />
                    ) : (
                      <span className="inline-flex shrink-0 items-center gap-1 text-meta text-muted-foreground">
                        <BracesIcon aria-hidden className="size-3.5" />
                        <span>{text.apiOnly}</span>
                      </span>
                    )}
                  </span>
                  {item.description && (
                    <span className="text-meta text-pretty text-muted-foreground">
                      <InlineMarkdown text={item.description} />
                    </span>
                  )}
                </Link>
              </li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
