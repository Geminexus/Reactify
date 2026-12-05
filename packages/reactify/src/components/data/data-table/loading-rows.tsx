import type { ColumnConfig } from "./columns";
import { columnAlign } from "./column-rules";
import {
  actionsCellDensityClass,
  cardActionsCellClass,
  cardDataCellClass,
  cardMenuColumn,
  cardRowClass,
  cardSelectCellClass,
  cellDensityClass,
} from "./row-card";
import { expandCellClass } from "./row-expansion";
import type { KitDensity } from "../../../foundations/vocabulary";
import { cn } from "../../../lib/utils";
import { Skeleton as SkeletonBlock } from "../../../primitives/skeleton";

// Linhas da primeira carga da `DataTable`. Uso interno da tabela.

// O traço no lugar do valor: o mesmo alinhamento da célula real (no cartão, no início).
const traceAlignClass = {
  start: "",
  center: "mx-auto @max-2xl:mx-0",
  end: "ml-auto @max-2xl:ml-0",
} as const;

// Comprimentos que se alternam entre as linhas: o esqueleto lê como texto, não como grade.
const lineFactors = [1, 0.7, 0.85, 0.6, 0.9];

/**
 * Traço do valor pelo tipo da coluna: número e datas com o tamanho típico,
 * texto variando por linha. O traço nunca passa da célula (`max-w-full`):
 * numa coluna com `width`, quem manda é a coluna.
 */
function traceWidth<R>(column: ColumnConfig<R>, row: number): string {
  switch (column.type) {
    case "number":
      return "4rem";
    case "status":
      return "6rem";
    case "date":
      return "6.5rem";
    case "custom":
      return "7rem";
    case "actions":
      return "2.25rem";
    case undefined:
    case "text":
      return `calc(11rem * ${lineFactors[row % lineFactors.length]})`;
  }
}

/**
 * As linhas do esqueleto, no `<tbody>` da mesma tabela do cabeçalho real: as
 * mesmas células, com o mesmo respiro da densidade e as mesmas colunas (e,
 * com `width`, as mesmas larguras). Abaixo de `@2xl` cada linha vira o cartão
 * pelas mesmas classes do `RowCard`: traço do título, um par rótulo e valor
 * por coluna de prioridade 2, o canto do menu de ações e o pé do "Detalhes"
 * quando a linha expande. Decorativas: quem anuncia o carregamento é a tabela.
 */
export function LoadingRows<R>({
  count,
  columns,
  density,
  selectable,
  expandable,
}: {
  count: number;
  /** Colunas visíveis. */
  columns: readonly ColumnConfig<R>[];
  density: KitDensity;
  selectable: boolean;
  expandable: boolean;
}) {
  const menuColumn = cardMenuColumn(columns);
  return (
    <>
      {Array.from({ length: count }, (_, row) => (
        <tr
          key={row}
          className={cn(
            "border-b border-border last:border-b-0 @max-2xl:last:border-b",
            cardRowClass,
          )}
        >
          {selectable && (
            <td
              className={cn(
                "w-10 px-3 align-middle",
                cellDensityClass[density],
                cardSelectCellClass,
              )}
            >
              <SkeletonBlock className="size-4 rounded-xs" />
            </td>
          )}
          {expandable && (
            <td className={cn(expandCellClass, cellDensityClass[density])}>
              {/* O botão: 32px na tabela; no cartão, o "Detalhes" de 44px. */}
              <div className="flex h-8 items-center justify-center @max-2xl:h-11 @max-2xl:justify-start">
                <SkeletonBlock className="size-4 shrink-0 @max-2xl:w-20" />
              </div>
            </td>
          )}
          {columns.map((column) =>
            column.type === "actions" ? (
              <td
                key={column.id}
                className={cn("w-12 px-3", actionsCellDensityClass[density], cardActionsCellClass)}
              >
                {/* O botão do menu: 36px na tabela; no cartão, o ícone no canto de 44px. */}
                <div className="flex size-9 items-center justify-center @max-2xl:size-11">
                  <SkeletonBlock className="size-9 @max-2xl:size-5" />
                </div>
              </td>
            ) : (
              <td
                key={column.id}
                className={cn(
                  "px-3 align-middle",
                  cellDensityClass[density],
                  cardDataCellClass(column, column === menuColumn),
                )}
              >
                {/* 28px: a altura da célula de dados real (ver `Skeleton`); no
                    cartão, a de uma linha do título ou de um par. */}
                <div className="flex h-7 w-full min-w-0 items-center gap-2 @max-2xl:h-6">
                  {(column.priority ?? 3) === 2 && (
                    <SkeletonBlock className="hidden h-3.5 w-14 shrink-0 @max-2xl:block" />
                  )}
                  <SkeletonBlock
                    className={cn(
                      "max-w-full",
                      column.priority === 1 ? "h-4 @max-2xl:h-5" : "h-4",
                      traceAlignClass[columnAlign(column)],
                    )}
                    style={{ width: traceWidth(column, row) }}
                  />
                </div>
              </td>
            ),
          )}
        </tr>
      ))}
    </>
  );
}
