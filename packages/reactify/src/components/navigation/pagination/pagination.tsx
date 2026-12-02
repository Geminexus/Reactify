import { Button } from "../../actions/button/button";
import { useKit } from "../../../lib/kit-provider";
import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "../../../primitives/pagination";

export interface PaginationProps {
  /** Página atual, a partir de 1. */
  page: number;
  /** Total de páginas. */
  pageCount: number;
  /** Recebe a página escolhida (a partir de 1); quem controla `page` a troca. */
  onPageChange: (page: number) => void;
}

export type PageSlot = number | "gap-start" | "gap-end";

/**
 * Páginas a mostrar: a primeira, a última e a vizinhança da atual, com
 * reticências onde há salto. Até 7 páginas aparecem todas.
 */
export function pageWindow(page: number, pageCount: number): PageSlot[] {
  if (pageCount <= 7) return Array.from({ length: pageCount }, (_, index) => index + 1);
  const start = Math.max(2, Math.min(page - 1, pageCount - 4));
  const end = Math.min(pageCount - 1, Math.max(page + 1, 5));
  const slots: PageSlot[] = [1];
  if (start > 2) slots.push("gap-start");
  for (let value = start; value <= end; value++) slots.push(value);
  if (end < pageCount - 1) slots.push("gap-end");
  slots.push(pageCount);
  return slots;
}

/**
 * Paginação por botões. No celular mostra só anterior, "Página X de Y" e
 * próxima; a partir de `sm`, a janela de números.
 */
export function Pagination({ page, pageCount, onPageChange }: PaginationProps) {
  const { messages, icons } = useKit();
  if (pageCount <= 1) return null;
  const isFirst = page <= 1;
  const isLast = page >= pageCount;

  return (
    <PaginationRoot aria-label={messages.pagination}>
      <PaginationContent>
        <PaginationItem>
          <Button
            variant="text"
            color="neutral"
            size="icon"
            aria-label={messages.previousPage}
            disabled={isFirst}
            onClick={() => onPageChange(page - 1)}
          >
            {icons.prev}
          </Button>
        </PaginationItem>
        <PaginationItem className="px-2 text-ui tabular-nums sm:hidden" aria-live="polite">
          {messages.pageOf(page, pageCount)}
        </PaginationItem>
        {pageWindow(page, pageCount).map((slot) =>
          typeof slot === "string" ? (
            <PaginationItem key={slot} className="hidden sm:block">
              <PaginationEllipsis />
            </PaginationItem>
          ) : (
            <PaginationItem key={slot} className="hidden sm:block">
              <Button
                variant={slot === page ? "outlined" : "text"}
                color="neutral"
                size="icon"
                aria-label={messages.pageNumber(slot)}
                aria-current={slot === page ? "page" : undefined}
                className="tabular-nums"
                onClick={() => onPageChange(slot)}
              >
                {slot}
              </Button>
            </PaginationItem>
          ),
        )}
        <PaginationItem>
          <Button
            variant="text"
            color="neutral"
            size="icon"
            aria-label={messages.nextPage}
            disabled={isLast}
            onClick={() => onPageChange(page + 1)}
          >
            {icons.next}
          </Button>
        </PaginationItem>
      </PaginationContent>
    </PaginationRoot>
  );
}
