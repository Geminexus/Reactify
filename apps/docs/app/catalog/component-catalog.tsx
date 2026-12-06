import { BracesIcon, ChevronRightIcon, CornerDownRightIcon } from "lucide-react";
import { useMemo } from "react";
import { Link, useLoaderData } from "react-router";

import { useSiteLocale } from "../i18n";
import { InlineMarkdown } from "../page/markdown-text";
import { resolveThumbnail } from "./catalog";
import type { CatalogLoaderData } from "./catalog-loader.server";
import { siteCatalog } from "./site-catalog";
import { ThumbnailFrame, ThumbnailPlaceholder } from "./thumbnail-frame";

/**
 * "Todos os componentes": as peças públicas por categoria, cada uma num
 * cartão com a miniatura e a frase do TSDoc. A que tem página leva a ela; a
 * coberta por outra página leva à âncora dela e diz em que página mora; a
 * que ainda não tem, à página de API (marcada com "API", com o nome no lugar
 * da miniatura). O título de cada categoria é âncora
 * (`/componentes#formulario`), para a home levar direto a ela. As
 * miniaturas chegam em HTML pelo loader da página (`catalog-loader.server`).
 */
export function ComponentCatalog() {
  const { locale, messages } = useSiteLocale();
  const groups = useMemo(() => siteCatalog(locale), [locale]);
  const thumbnails = useLoaderData<CatalogLoaderData | undefined>()?.thumbnails ?? {};
  const text = messages.catalog;
  return (
    <div className="flex flex-col gap-12">
      {groups.map((group) => (
        <section key={group.id} aria-labelledby={`catalogo-${group.id}`} className="@container">
          <h2
            id={group.id}
            className="mb-4 flex scroll-mt-24 items-baseline gap-2 text-heading text-foreground"
          >
            <span id={`catalogo-${group.id}`}>{messages.groups[group.id]}</span>
            <span className="text-ui font-normal text-muted-foreground tabular-nums">
              {group.items.length}
            </span>
          </h2>
          {/* 1 coluna com o cartão em linha abaixo de 480 px de lista; 2 até
              820 px; 3 a partir dele (a lista mede a seção, não a tela). */}
          <ul className="m-0 grid list-none grid-cols-1 gap-3 p-0 @min-[30rem]:grid-cols-2 @min-[51.25rem]:grid-cols-3">
            {group.items.map((item) => {
              const thumbnail = item.hasPage ? resolveThumbnail(thumbnails, item.name) : undefined;
              return (
                <li key={item.name} className="flex">
                  <Link
                    to={item.href}
                    className="group flex w-full min-w-0 overflow-hidden rounded-lg border border-border bg-card transition-colors duration-(--duration-fast) hover:border-primary-outline/60 hover:bg-accent focus-visible:focus-outline @min-[30rem]:flex-col"
                  >
                    {thumbnail ? (
                      <ThumbnailFrame scale={thumbnail.scale}>
                        <div dangerouslySetInnerHTML={{ __html: thumbnail.html }} />
                      </ThumbnailFrame>
                    ) : (
                      <ThumbnailPlaceholder name={item.name} />
                    )}
                    <span className="flex min-w-0 flex-1 flex-col gap-1 px-3.5 py-3">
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
                      {item.memberOf && (
                        <span className="mt-0.5 inline-flex items-center gap-1 self-start text-meta font-medium text-brand-accent-foreground">
                          <CornerDownRightIcon aria-hidden className="size-3.5 shrink-0" />
                          {text.memberOf(item.memberOf)}
                        </span>
                      )}
                    </span>
                  </Link>
                </li>
              );
            })}
          </ul>
        </section>
      ))}
    </div>
  );
}
