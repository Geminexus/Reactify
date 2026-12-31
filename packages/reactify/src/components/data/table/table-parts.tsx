import type { CSSProperties, KeyboardEvent, MouseEvent, ReactNode } from "react";

import { resolveCssLength } from "../../../lib/css-length";
import { hasContent, type ClassNames } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { tableHeaderCellClass } from "../../../lib/table-header";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { followItemLink } from "../data-table/row-expansion";
import type { TableColumn, TablePart } from "./table";

// As linhas da `Table`: cabeçalho, corpo e totais. Interno da peça.

type Align = "start" | "center" | "end";

const alignClass: Record<Align, string> = {
  start: "text-start",
  center: "text-center",
  end: "text-end",
};

// O cabeçalho preso: o fundo é o do contêiner (`bg-surface`), e o fio de
// baixo vira sombra por dentro, porque a borda de uma tabela colapsada não
// acompanha a célula fixa. É o mesmo desenho da `DataTable`.
const stickyHeadClass = "sticky top-0 z-10 bg-surface shadow-[inset_0_-1px_0_var(--color-border)]";

// Clicar num controle de dentro da célula é do controle, não da linha.
const INTERACTIVE = "a, button, input, select, textarea, label, [role=button], [role=link]";

const alignOf = <T,>(column: TableColumn<T>): Align =>
  column.align ?? (column.format === undefined ? "start" : "end");

function widthStyle<T>(column: TableColumn<T>): CSSProperties | undefined {
  return column.width === undefined
    ? undefined
    : { width: resolveCssLength(column.width, `Table: width da coluna "${column.id}"`) };
}

type PartClasses = ClassNames<TablePart> | undefined;

/** A linha do cabeçalho. */
export function TableHeadRow<T>({
  columns,
  sticky,
  classNames,
}: {
  columns: readonly TableColumn<T>[];
  sticky: boolean;
  classNames: PartClasses;
}) {
  return (
    <tr className={cn(!sticky && "border-b border-border")}>
      {columns.map((column) => (
        <th
          key={column.id}
          scope="col"
          data-slot="table-header-cell"
          data-column={column.id}
          data-align={alignOf(column)}
          style={widthStyle(column)}
          className={cn(
            tableHeaderCellClass,
            alignClass[alignOf(column)],
            sticky && stickyHeadClass,
            column.className,
            classNames?.headerCell,
          )}
        >
          {column.header}
        </th>
      ))}
    </tr>
  );
}

interface TableBodyRowsProps<T> {
  items: readonly T[];
  columns: readonly TableColumn<T>[];
  getItemId: ((item: T, index: number) => string | number) | undefined;
  /** O `id` da coluna que nomeia a linha; `undefined`, nenhuma. */
  headerColumn: string | undefined;
  cellDensity: string;
  striped: boolean;
  dividers: boolean;
  onItemClick: ((item: T) => void) | undefined;
  itemHref: ((item: T) => string | undefined) | undefined;
  classNames: PartClasses;
}

const fieldOf = (item: unknown, id: string): unknown =>
  typeof item === "object" && item !== null ? (item as Record<string, unknown>)[id] : undefined;

/** As linhas do corpo. */
export function TableBodyRows<T>({
  items,
  columns,
  getItemId,
  headerColumn,
  cellDensity,
  striped,
  dividers,
  onItemClick,
  itemHref,
  classNames,
}: TableBodyRowsProps<T>) {
  const { linkRenderer: renderLink } = useKit();
  const { formatNumber } = useFormat();
  // O link do item vai na célula que nomeia a linha; sem ela, na primeira.
  const linkColumn = headerColumn ?? columns[0]?.id;
  return items.map((item, index) => {
    const href = itemHref?.(item);
    const clickable = onItemClick !== undefined || href !== undefined;
    const open = (event: MouseEvent<HTMLElement> | KeyboardEvent<HTMLElement>) => {
      if (onItemClick) onItemClick(item);
      else followItemLink(event.currentTarget, event);
    };
    const key = getItemId?.(item, index) ?? (fieldOf(item, "id") as string | number) ?? index;
    return (
      <tr
        key={key}
        data-slot="table-row"
        data-clickable={clickable || undefined}
        // Com `onItemClick`, a linha é a parada de Tab; com `itemHref`, é o link.
        tabIndex={onItemClick ? 0 : undefined}
        onClick={
          clickable
            ? (event) => {
                const from = event.target as Element;
                if (from !== event.currentTarget && from.closest(INTERACTIVE)) return;
                open(event);
              }
            : undefined
        }
        onKeyDown={
          onItemClick
            ? (event) => {
                if (event.target !== event.currentTarget) return;
                if (event.key !== "Enter" && event.key !== " ") return;
                event.preventDefault();
                open(event);
              }
            : undefined
        }
        className={cn(
          dividers && "border-b border-border last:border-b-0",
          striped && "even:bg-muted/50",
          clickable &&
            "cursor-pointer outline-none transition-colors duration-(--duration-fast) hover:bg-muted focus-visible:focus-outline-inset",
          classNames?.row,
        )}
      >
        {columns.map((column) => {
          const raw = column.accessor
            ? column.accessor(item, index)
            : (fieldOf(item, column.id) as ReactNode);
          const formatted =
            column.format === undefined ? raw : (formatNumber(column.format, raw) ?? raw);
          const isHeader = column.id === headerColumn;
          const Cell = isHeader ? "th" : "td";
          const content: ReactNode =
            href !== undefined && column.id === linkColumn
              ? renderLink(href, formatted, {
                  className:
                    "rounded-sm text-foreground underline-offset-4 outline-none hover:underline focus-visible:focus-outline",
                })
              : formatted;
          return (
            <Cell
              key={column.id}
              scope={isHeader ? "row" : undefined}
              data-slot="table-cell"
              data-column={column.id}
              data-align={alignOf(column)}
              data-item-link={href !== undefined && column.id === linkColumn ? "" : undefined}
              className={cn(
                "px-3 align-middle font-normal",
                cellDensity,
                alignClass[alignOf(column)],
                // O texto quebra por palavra (`break-word` não encolhe a coluna
                // abaixo da maior palavra, como o `anywhere` faria), e a coluna
                // que nomeia a linha guarda uma largura de leitura: sem espaço,
                // a tabela rola de lado em vez de empilhar uma palavra por linha.
                (column.nowrap ?? column.format !== undefined)
                  ? "whitespace-nowrap"
                  : cn("wrap-break-word", isHeader && column.width === undefined && "min-w-40"),
                column.format !== undefined && "tabular-nums",
                column.className,
                classNames?.cell,
              )}
            >
              {content}
            </Cell>
          );
        })}
      </tr>
    );
  });
}

/** A linha de totais. */
export function TableFootRow<T>({
  columns,
  headerColumn,
  cellDensity,
  classNames,
}: {
  columns: readonly TableColumn<T>[];
  headerColumn: string | undefined;
  cellDensity: string;
  classNames: PartClasses;
}) {
  return (
    <tr data-slot="table-footer" className={cn("border-t border-border", classNames?.footer)}>
      {columns.map((column) => {
        // O rótulo dos totais ("Total") nomeia a linha quando está na coluna do nome.
        const isHeader = column.id === headerColumn && hasContent(column.footer);
        const Cell = isHeader ? "th" : "td";
        return (
          <Cell
            key={column.id}
            scope={isHeader ? "row" : undefined}
            data-slot="table-cell"
            data-column={column.id}
            data-align={alignOf(column)}
            className={cn(
              "px-3 align-middle font-semibold text-foreground",
              cellDensity,
              alignClass[alignOf(column)],
              column.format !== undefined && "whitespace-nowrap tabular-nums",
              column.className,
              classNames?.cell,
            )}
          >
            {hasContent(column.footer) ? column.footer : null}
          </Cell>
        );
      })}
    </tr>
  );
}
