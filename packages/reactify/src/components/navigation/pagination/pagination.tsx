import type { ComponentProps, ReactNode } from "react";

import { Button } from "../../actions/button/button";
import { cn } from "../../../lib/utils";
import { renderSlot, type ClassNames, type Slots } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import {
  Pagination as PaginationRoot,
  PaginationContent,
  PaginationEllipsis,
  PaginationItem,
} from "../../../primitives/pagination";

/** O desenho da paginação: ver `PaginationProps.variant`. */
export type PaginationVariant = "numbers" | "arrows" | "edges" | "compact";

export interface PaginationProps extends Omit<ComponentProps<"nav">, "children"> {
  /** Página atual, a partir de 1. */
  page: number;
  /** Total de páginas. */
  pageCount: number;
  /** Recebe a página escolhida (a partir de 1); quem controla `page` a troca. */
  onPageChange: (page: number) => void;
  /**
   * O desenho (padrão `numbers`):
   * - `numbers`: janela de números com reticências a partir de `sm` (640px);
   *   abaixo disso, só anterior, "Página X de Y" e próxima.
   * - `arrows`: só anterior e próxima; "Página X de Y" fica oculto, mas lido
   *   por leitor de tela (`aria-live`).
   * - `edges`: primeira, anterior, "X de Y", próxima e última.
   * - `compact`: anterior, "Página X de Y" e próxima.
   *
   * Só `numbers` muda com a largura. Na DataTable, o rodapé usa a Pagination
   * sem prop própria: a variante vem dos padrões (`KitDefaults`, chave
   * `Pagination`).
   */
  variant?: PaginationVariant;
  /**
   * Só em `numbers`: primeira e última página (« e ») nas pontas. Seguem a
   * visibilidade dos números: abaixo de `sm` somem com eles.
   */
  showEdges?: boolean;
  /** Páginas de cada lado da atual na janela de `numbers` (padrão 1). */
  siblings?: number;
  /** Páginas coladas em cada ponta da janela de `numbers` (padrão 1). */
  boundaries?: number;
  /** Classes extras na raiz da paginação (o `nav`). */
  className?: string;
  /**
   * Classes por parte (`paginationParts`): `first`, `prev`, `next` e `last`
   * (os botões de seta), `page` (cada número que não é o atual), `current`
   * (só a página atual, no lugar de `page`), `ellipsis` (as reticências) e
   * `summary` (o texto "X de Y"). Em `numbers`, os números, as reticências e
   * as bordas só aparecem a partir de `sm` (640px) e o `summary` só abaixo
   * dele, por classes responsivas do kit: para vencê-las, use a mesma
   * variante (`sm:block`).
   */
  classNames?: ClassNames<PaginationPart>;
  /**
   * Conteúdo do `summary`, em toda variante que o desenha (inclusive o
   * `sr-only` de `arrows`); recebe `{ page, pageCount }` e o padrão.
   */
  slots?: Slots<{ summary: { page: number; pageCount: number } }>;
}

/** As partes da Pagination que aceitam classe em `classNames`. */
export const paginationParts = [
  "first",
  "prev",
  "next",
  "last",
  "page",
  "current",
  "ellipsis",
  "summary",
] as const;
export type PaginationPart = (typeof paginationParts)[number];

export type PageSlot = number | "gap-start" | "gap-end";

function range(from: number, to: number): number[] {
  return Array.from({ length: Math.max(0, to - from + 1) }, (_, index) => from + index);
}

/**
 * Páginas a mostrar: as `boundaries` das pontas e a vizinhança da atual
 * (`siblings` de cada lado), com reticências onde há salto. Uma reticência
 * nunca esconde uma página só: ali entra a própria página. Cabendo tudo
 * (`pageCount <= 2 * boundaries + 2 * siblings + 3`), todas aparecem.
 */
export function pageWindow(
  page: number,
  pageCount: number,
  { siblings = 1, boundaries = 1 }: { siblings?: number; boundaries?: number } = {},
): PageSlot[] {
  if (pageCount <= 2 * boundaries + 2 * siblings + 3) return range(1, pageCount);
  const start = Math.max(
    Math.min(page - siblings, pageCount - boundaries - 2 * siblings - 1),
    boundaries + 2,
  );
  const end = Math.min(
    Math.max(page + siblings, boundaries + 2 * siblings + 2),
    pageCount - boundaries - 1,
  );
  return [
    ...range(1, boundaries),
    ...(start > boundaries + 2 ? (["gap-start"] as const) : [boundaries + 1]),
    ...range(start, end),
    ...(end < pageCount - boundaries - 1 ? (["gap-end"] as const) : [pageCount - boundaries]),
    ...range(pageCount - boundaries + 1, pageCount),
  ];
}

interface StepButtonProps {
  label: string;
  icon: ReactNode;
  disabled: boolean;
  className?: string;
  onClick: () => void;
}

// Botão de ícone das pontas e das setas.
function StepButton({ label, icon, disabled, className, onClick }: StepButtonProps) {
  return (
    <Button
      variant="text"
      color="neutral"
      size="icon"
      aria-label={label}
      className={className}
      disabled={disabled}
      onClick={onClick}
    >
      {icon}
    </Button>
  );
}

/**
 * Paginação por botões, em quatro variantes (`variant`): `numbers` (janela de
 * números, padrão), `arrows`, `edges` e `compact`. Só `numbers` muda por
 * largura: abaixo de `sm` (640px) cai em anterior, "Página X de Y" e próxima.
 * A janela de `numbers` aceita `siblings` e `boundaries`, e `showEdges` põe
 * primeira e última nas pontas.
 *
 * `variant`, `showEdges`, `siblings`, `boundaries`, `className`, `classNames`
 * e `slots` aceitam padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `Pagination`) e somam às da instância. O rodapé da DataTable usa esta peça
 * e só a configura por esses padrões.
 */
export function Pagination(allProps: PaginationProps) {
  const {
    page,
    pageCount,
    onPageChange,
    variant = "numbers",
    showEdges = false,
    siblings,
    boundaries,
    className,
    classNames,
    slots,
    ...rest
  } = useKitDefaults("Pagination", allProps);
  const { messages, icons } = useKit();
  if (pageCount <= 1) return null;
  const isFirst = page <= 1;
  const isLast = page >= pageCount;
  const isNumbers = variant === "numbers";
  const hasEdges = variant === "edges" || (isNumbers && showEdges);
  // Em `numbers`, as bordas seguem os números: só a partir de `sm`.
  const edgeItemClass = isNumbers ? "hidden sm:block" : undefined;

  const summaryText = () =>
    variant === "edges" ? messages.pageOfShort(page, pageCount) : messages.pageOf(page, pageCount);
  const summaryClass =
    variant === "arrows" ? "sr-only" : cn("px-2 text-ui tabular-nums", isNumbers && "sm:hidden");

  return (
    <PaginationRoot aria-label={messages.pagination} {...rest} className={className}>
      <PaginationContent>
        {hasEdges && (
          <PaginationItem className={edgeItemClass}>
            <StepButton
              label={messages.firstPage}
              icon={icons.first}
              className={classNames?.first}
              disabled={isFirst}
              onClick={() => onPageChange(1)}
            />
          </PaginationItem>
        )}
        <PaginationItem>
          <StepButton
            label={messages.previousPage}
            icon={icons.prev}
            className={classNames?.prev}
            disabled={isFirst}
            onClick={() => onPageChange(page - 1)}
          />
        </PaginationItem>
        <PaginationItem className={cn(summaryClass, classNames?.summary)} aria-live="polite">
          {renderSlot(slots?.summary, { page, pageCount }, summaryText)}
        </PaginationItem>
        {isNumbers &&
          pageWindow(page, pageCount, { siblings, boundaries }).map((slot) =>
            typeof slot === "string" ? (
              <PaginationItem key={slot} className="hidden sm:block">
                <PaginationEllipsis className={classNames?.ellipsis} />
              </PaginationItem>
            ) : (
              <PaginationItem key={slot} className="hidden sm:block">
                <Button
                  variant={slot === page ? "outlined" : "text"}
                  color="neutral"
                  size="icon"
                  aria-label={messages.pageNumber(slot)}
                  aria-current={slot === page ? "page" : undefined}
                  className={cn(
                    "tabular-nums",
                    slot === page ? classNames?.current : classNames?.page,
                  )}
                  onClick={() => onPageChange(slot)}
                >
                  {slot}
                </Button>
              </PaginationItem>
            ),
          )}
        <PaginationItem>
          <StepButton
            label={messages.nextPage}
            icon={icons.next}
            className={classNames?.next}
            disabled={isLast}
            onClick={() => onPageChange(page + 1)}
          />
        </PaginationItem>
        {hasEdges && (
          <PaginationItem className={edgeItemClass}>
            <StepButton
              label={messages.lastPage}
              icon={icons.last}
              className={classNames?.last}
              disabled={isLast}
              onClick={() => onPageChange(pageCount)}
            />
          </PaginationItem>
        )}
      </PaginationContent>
    </PaginationRoot>
  );
}
