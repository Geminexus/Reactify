import { ChevronLeftIcon, ChevronRightIcon } from "lucide-react";
import { Link } from "react-router";

import { useSiteLocale } from "../i18n";
import type { NavLink } from "../lib/nav";

const cardClass =
  "group flex min-w-0 flex-1 items-center gap-3 rounded-xl border border-border px-4 py-3.5 transition-colors duration-(--duration-fast) hover:border-muted-foreground/60 hover:bg-accent/40 focus-visible:focus-outline";

/** Anterior e próxima no pé da página, na ordem do menu. */
export function Pager({ prev, next }: { prev?: NavLink; next?: NavLink }) {
  const { messages } = useSiteLocale();
  if (!prev && !next) return null;
  return (
    <nav
      aria-label={messages.pager}
      // Fora do índice da busca: o título da vizinha não é conteúdo desta página.
      data-pagefind-ignore="all"
      className="mt-12 flex flex-col gap-3 sm:flex-row sm:gap-4"
    >
      {prev ? (
        <Link to={prev.href} rel="prev" className={cardClass}>
          <ChevronLeftIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
          <span className="flex min-w-0 flex-col">
            <span className="text-meta text-muted-foreground">{messages.previous}</span>
            <span className="text-title break-words text-foreground">{prev.title}</span>
          </span>
        </Link>
      ) : (
        <span aria-hidden className="hidden flex-1 sm:block" />
      )}
      {next ? (
        <Link to={next.href} rel="next" className={`${cardClass} justify-end text-end`}>
          <span className="flex min-w-0 flex-col">
            <span className="text-meta text-muted-foreground">{messages.next}</span>
            <span className="text-title break-words text-foreground">{next.title}</span>
          </span>
          <ChevronRightIcon aria-hidden className="size-4 shrink-0 text-muted-foreground" />
        </Link>
      ) : (
        <span aria-hidden className="hidden flex-1 sm:block" />
      )}
    </nav>
  );
}
