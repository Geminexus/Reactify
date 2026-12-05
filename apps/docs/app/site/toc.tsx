import {
  Collapsible,
  CollapsibleContent,
  CollapsibleTrigger,
} from "@geminexus/reactify/primitives/collapsible";
import { ChevronDownIcon } from "lucide-react";

import { useSiteLocale } from "../i18n";
import type { TocItem } from "../lib/mdx-toc";

function TocLinks({ items }: { items: TocItem[] }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map((item) => (
        <li key={item.id}>
          <a
            href={`#${item.id}`}
            className={
              item.level === 3
                ? "block rounded-sm py-1 ps-5 pe-2 text-meta text-muted-foreground hover:text-foreground focus-visible:focus-outline"
                : "block rounded-sm px-2 py-1 text-meta text-muted-foreground hover:text-foreground focus-visible:focus-outline"
            }
          >
            {item.title}
          </a>
        </li>
      ))}
    </ul>
  );
}

/**
 * O sumário "Nesta página": coluna presa à direita a partir de `lg`. Sem
 * títulos na página, não aparece.
 */
export function TocAside({ items }: { items: TocItem[] }) {
  const { messages } = useSiteLocale();
  if (items.length === 0) return null;
  return (
    <nav
      aria-label={messages.onThisPage}
      className="sticky top-8 hidden w-52 shrink-0 self-start lg:block"
    >
      <p className="mb-2 px-2 text-meta font-semibold text-foreground">{messages.onThisPage}</p>
      <TocLinks items={items} />
    </nav>
  );
}

/** O sumário abaixo de `lg`: um painel recolhido no topo da página. */
export function TocCollapsible({ items }: { items: TocItem[] }) {
  const { messages } = useSiteLocale();
  if (items.length === 0) return null;
  return (
    <Collapsible data-pagefind-ignore="all" className="rounded-lg border border-border lg:hidden">
      <CollapsibleTrigger className="group flex min-h-11 w-full items-center justify-between rounded-lg px-3.5 text-ui font-semibold focus-visible:focus-outline">
        {messages.onThisPage}
        <ChevronDownIcon
          aria-hidden
          className="size-4 text-muted-foreground transition-transform duration-(--duration-fast) group-data-[panel-open]:rotate-180"
        />
      </CollapsibleTrigger>
      <CollapsibleContent>
        <nav aria-label={messages.onThisPage} className="px-1.5 pb-2">
          <TocLinks items={items} />
        </nav>
      </CollapsibleContent>
    </Collapsible>
  );
}
