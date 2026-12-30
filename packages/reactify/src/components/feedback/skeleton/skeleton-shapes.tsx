import type { ComponentProps } from "react";

import type { KitDensity } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { useDensityClass } from "../../../lib/use-density-class";
import { listRowDensityTables } from "../../../lib/density-tables";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import { useResponsiveScope } from "../../../lib/responsive-scope";
import { cn } from "../../../lib/utils";
import { tableHeaderCellClass } from "../../../lib/table-header";
import { Skeleton as SkeletonBlock } from "../../../primitives/skeleton";
import type { SkeletonColumn } from "./skeleton";

// As formas de cada preset do `Skeleton`. Interno da peça.

// Cada forma que pulsa dentro de um preset: a parte `block`. O bloco simples é a raiz.
export function Block(props: ComponentProps<typeof SkeletonBlock>) {
  return <SkeletonBlock data-slot="skeleton-block" {...props} />;
}

// Comprimentos que se alternam entre as linhas: o esqueleto lê como texto, não como grade.
const lineFactors = [1, 0.7, 0.85, 0.6, 0.9];

// `block` é a classe da parte `block` de cada forma que pulsa.
export function TextShape({ lines, block }: { lines: number; block?: string }) {
  return (
    <div className="flex flex-col gap-2">
      {Array.from({ length: lines }, (_, index) => (
        <Block
          key={index}
          className={cn("h-4", lines > 1 && index === lines - 1 ? "w-3/5" : "w-full", block)}
        />
      ))}
    </div>
  );
}

export function ListShape({
  rows,
  avatar,
  density,
  block,
}: {
  rows: number;
  avatar: boolean;
  density: Responsive<KitDensity> | undefined;
  block?: string;
}) {
  // Na escala da célula, como as linhas da `List` (`listRowDensityTables`): a
  // classe define o `--density-row-padding-y` que as linhas leem; sem
  // densidade, aponta para a variável da lista, que segue a subárvore.
  const densityClass = useResponsiveClasses(
    density ?? "inherit",
    listRowDensityTables,
    "inherit",
    "Skeleton.density",
  );
  return (
    <div className={cn("flex flex-col gap-2", densityClass)}>
      {Array.from({ length: rows }, (_, index) => (
        <div key={index} className="flex items-start gap-3 rounded-xl py-(--density-row-padding-y)">
          {avatar && <Block className={cn("size-10 shrink-0 rounded-full", block)} />}
          {/* Cada traço fica na caixa da linha de texto do `ListItem` (título e descrição, com o vão de 2px). */}
          <div className="flex min-w-0 flex-1 flex-col gap-0.5">
            <div className="flex h-5 items-center">
              <Block
                className={cn("h-4", block)}
                style={{ width: `${40 * lineFactors[index % 5]}%` }}
              />
            </div>
            <div className="flex h-5 items-center">
              <Block
                className={cn("h-3.5", block)}
                style={{ width: `${80 * lineFactors[index % 5]}%` }}
              />
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

export function CardShape({
  lines,
  avatar,
  density,
  block,
}: {
  lines: number;
  avatar: boolean;
  density: Responsive<KitDensity> | undefined;
  block?: string;
}) {
  const blockClass = useDensityClass(density, "block", "Skeleton.density");
  return (
    <div className={cn("flex flex-col gap-3 rounded-xl border border-border bg-card", blockClass)}>
      <div className="flex items-center gap-3">
        {avatar && <Block className={cn("size-10 shrink-0 rounded-full", block)} />}
        <div className="flex min-w-0 flex-1 flex-col gap-2">
          <Block className={cn("h-5 w-3/5", block)} />
          {avatar && <Block className={cn("h-3.5 w-2/5", block)} />}
        </div>
      </div>
      {lines > 0 && <TextShape lines={lines} block={block} />}
    </div>
  );
}

export function TableShape({
  rows,
  columns,
  density,
  block,
}: {
  rows: number;
  columns: number | readonly SkeletonColumn[];
  density: Responsive<KitDensity> | undefined;
  block?: string;
}) {
  const rowClass = useDensityClass(density, "row", "Skeleton.density");
  const described: readonly SkeletonColumn[] =
    typeof columns === "number" ? Array.from({ length: columns }, () => ({})) : columns;
  return (
    <div className="@container">
      <table className="w-full border-collapse table-card:hidden">
        <thead>
          <tr className="border-b border-border">
            {described.map((column, index) => (
              <th
                key={index}
                scope="col"
                className={cn(
                  tableHeaderCellClass,
                  column.align === "end" && "text-right",
                  column.shrink && "w-px",
                )}
              >
                {column.header ?? (typeof columns === "number" && <HeaderBar block={block} />)}
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {Array.from({ length: rows }, (_, row) => (
            <tr key={row} className="border-b border-border last:border-b-0">
              {described.map((column, index) => (
                <td key={index} className={cn("px-3", rowClass, column.shrink && "w-px")}>
                  <CellBar column={column} row={row} block={block} />
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
      {/* No contêiner estreito a tabela vira cartões: título e duas linhas. */}
      <div className="hidden flex-col gap-2 table-card:flex">
        {Array.from({ length: rows }, (_, row) => (
          <CardShape key={row} lines={2} avatar={false} density={density} block={block} />
        ))}
      </div>
    </div>
  );
}

/**
 * Traço de uma célula. A célula usa o respiro da escala `row` (o da célula de
 * controle da `DataTable`). O traço de texto fica numa caixa de 28px: a linha
 * de texto (20px) mais o degrau a mais que a célula de dados tem sobre a de
 * controle. Assim a linha mede o mesmo que a real nas três densidades: 36px do
 * botão mais o respiro, com coluna de ações; 20px mais o respiro maior, sem.
 */
function CellBar({ column, row, block }: { column: SkeletonColumn; row: number; block?: string }) {
  const end = column.align === "end" && "ml-auto";
  if (column.height) {
    return (
      <Block
        className={cn("max-w-full", end, block)}
        style={{ width: barWidth(column, row), height: column.height }}
      />
    );
  }
  return (
    <div className="flex h-7 items-center">
      <Block
        className={cn("h-4 max-w-full", end, block)}
        style={{ width: barWidth(column, row) }}
      />
    </div>
  );
}

/** Cabeçalho sem texto (preset por número): um traço curto no lugar do nome. */
function HeaderBar({ block }: { block?: string }) {
  return <Block className={cn("h-3 w-16", block)} />;
}

function barWidth(column: SkeletonColumn, row: number): string {
  const width = column.width ?? "100%";
  if (column.align === "end") return width;
  return `calc(${width} * ${lineFactors[row % lineFactors.length]})`;
}

// A caixa da `Metric`: rótulo (`text-meta`), valor (`text-heading` ou
// `text-display`), selo de variação e gráfico, com os mesmos vãos. Cada traço
// fica na caixa da linha de texto real (`h-lh` na família do texto).
export function MetricShape({
  delta,
  sparkline,
  size,
  layout,
  block,
}: {
  delta: boolean;
  sparkline: boolean;
  size: "md" | "lg";
  layout: "label-first" | "value-first";
  block?: string;
}) {
  return (
    <div className={cn("flex gap-1", layout === "value-first" ? "flex-col-reverse" : "flex-col")}>
      <div className="flex h-lh items-center text-meta">
        <Block className={cn("h-3 w-24 max-w-full", block)} />
      </div>
      <div className="flex flex-col gap-1">
        <div
          className={cn("flex h-lh items-center", size === "lg" ? "text-display" : "text-heading")}
        >
          <Block className={cn("h-[0.8lh] w-28 max-w-full", block)} />
        </div>
        {/* O selo real tem 1px de respiro em cima e embaixo da linha. */}
        {delta && (
          <div className="flex h-lh items-center py-px text-meta box-content">
            <Block className={cn("h-full w-16 rounded-full", block)} />
          </div>
        )}
        {/* A altura do gráfico é fixa em px na `Metric`: não segue o tamanho da interface. */}
        {sparkline && (
          <Block className={cn("mt-1 w-full", block)} style={{ height: size === "lg" ? 44 : 32 }} />
        )}
      </div>
    </div>
  );
}

// Campos por linha a partir de `md`, como o `colSpan` do `FormBuilder`: da
// tela ou, num escopo de contêiner (`Drawer`, painel do `SplitLayout`), dele.
const formColumnClasses = {
  screen: { 1: "", 2: "md:grid-cols-2", 3: "md:grid-cols-3", 4: "md:grid-cols-4" },
  container: {
    1: "",
    2: "@kit-md:grid-cols-2",
    3: "@kit-md:grid-cols-3",
    4: "@kit-md:grid-cols-4",
  },
} as const;

// Larguras do rótulo que se alternam: lê como rótulos diferentes, não como grade.
const labelWidths = ["w-24", "w-32", "w-20", "w-28"];

// A caixa do `FormBuilder`: `gap-6` entre os campos e as ações, `gap-x-4` na
// grade, o vão de 20px entre as linhas de campos e o de 8px entre o rótulo e
// o campo.
export function FormShape({
  fields,
  columns,
  actions,
  block,
}: {
  fields: number;
  columns: 1 | 2 | 3 | 4;
  actions: number;
  block?: string;
}) {
  const scope = useResponsiveScope();
  return (
    <div className="flex flex-col gap-6">
      {fields > 0 && (
        <div className={cn("grid grid-cols-1 gap-x-4 gap-y-5", formColumnClasses[scope][columns])}>
          {Array.from({ length: fields }, (_, index) => (
            <div key={index} className="flex min-w-0 flex-col gap-2">
              <div className="flex h-lh items-center text-ui">
                <Block className={cn("h-3.5 max-w-full", labelWidths[index % 4], block)} />
              </div>
              <Block className={cn("h-(--density-field-height) w-full", block)} />
            </div>
          ))}
        </div>
      )}
      {actions > 0 && (
        <div className="flex flex-wrap justify-end gap-2">
          {Array.from({ length: actions }, (_, index) => (
            <Block key={index} className={cn("h-(--density-control-height) w-24", block)} />
          ))}
        </div>
      )}
    </div>
  );
}
