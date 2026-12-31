import type { ReactNode } from "react";

import type { MarksContext, ResolvedSeries } from "../chart/cartesian-chart";
import { textWidth } from "../../../lib/chart-scale";
import { cn } from "../../../lib/utils";

// As contas e o desenho das barras do `BarChart`. Interno.

// A barra com a ponta arredondada só do lado do valor: a base fica reta,
// encostada no eixo.
function barPath(
  x: number,
  y: number,
  width: number,
  height: number,
  radius: number,
  end: "top" | "bottom" | "left" | "right" | "none",
): string {
  const r = Math.max(0, Math.min(radius, width / 2, height / 2));
  if (end === "none" || r === 0) return `M${x},${y} h${width} v${height} h${-width} Z`;
  switch (end) {
    case "top":
      return `M${x},${y + height} v${-(height - r)} a${r},${r} 0 0 1 ${r},${-r} h${width - 2 * r} a${r},${r} 0 0 1 ${r},${r} v${height - r} Z`;
    case "bottom":
      return `M${x},${y} h${width} v${height - r} a${r},${r} 0 0 1 ${-r},${r} h${-(width - 2 * r)} a${r},${r} 0 0 1 ${-r},${-r} Z`;
    case "right":
      return `M${x},${y} h${width - r} a${r},${r} 0 0 1 ${r},${r} v${height - 2 * r} a${r},${r} 0 0 1 ${-r},${r} h${-(width - r)} Z`;
    default:
      return `M${x + width},${y} h${-(width - r)} a${r},${r} 0 0 0 ${-r},${r} v${height - 2 * r} a${r},${r} 0 0 0 ${r},${r} h${width - r} Z`;
  }
}

const MAX_BAR = 48;

/** O intervalo dos valores (as barras partem do zero) e a soma de cada categoria. */
export function barExtent(
  count: number,
  visible: readonly ResolvedSeries[],
  stacked: boolean,
): { low: number; high: number; totals: number[] } {
  // O intervalo dos valores: as barras partem do zero; empilhadas, vale a soma
  // de cada lado do zero.
  let low = 0;
  let high = 0;
  for (let index = 0; index < count; index += 1) {
    let positive = 0;
    let negative = 0;
    for (const entry of visible) {
      const value = entry.values[index] ?? 0;
      if (stacked) {
        if (value >= 0) positive += value;
        else negative += value;
      } else {
        high = Math.max(high, value);
        low = Math.min(low, value);
      }
    }
    if (stacked) {
      high = Math.max(high, positive);
      low = Math.min(low, negative);
    }
  }
  const totals = Array.from({ length: count }, (_, index) =>
    visible.reduce((sum, entry) => sum + (entry.values[index] ?? 0), 0),
  );
  return { low, high, totals };
}

/** O lugar que o maior valor escrito pede depois do eixo, nas barras deitadas. */
export function barEndPad(
  count: number,
  visible: readonly ResolvedSeries[],
  stacked: boolean,
  totals: readonly number[],
  formatValue: (value: number) => string,
): number {
  return Math.max(
    0,
    ...Array.from({ length: count }, (_, index) =>
      (stacked ? [totals[index]] : visible.map((entry) => entry.values[index] ?? 0)).map(
        (value) => textWidth(formatValue(value)) + 8,
      ),
    ).flat(),
  );
}

interface BarMarksProps<T> {
  context: MarksContext<T>;
  stacked: boolean;
  valueLabels: boolean;
  totals: readonly number[];
  formatValue: (value: number) => string;
  animate: boolean;
  classNames: { bar?: string | undefined; valueLabel?: string | undefined } | undefined;
}

/** As barras de cada categoria e, com `valueLabels`, o valor escrito na ponta. */
export function BarMarks<T>({
  context,
  stacked,
  valueLabels,
  totals,
  formatValue,
  animate,
  classNames,
}: BarMarksProps<T>): ReactNode {
  const { valueAt, base: zero, band, series: shown, active, categories, horizontal } = context;
  const groups = stacked ? 1 : Math.max(1, shown.length);
  const gap = groups > 1 ? 2 : 0;
  const thickness = Math.min(MAX_BAR, (band.bandwidth - gap * (groups - 1)) / groups);
  // As barras ficam centradas na faixa, mesmo quando o teto de espessura sobra.
  const offset = (band.bandwidth - (thickness * groups + gap * (groups - 1))) / 2;
  const labelClass = cn("fill-foreground text-meta tabular-nums", classNames?.valueLabel);
  return categories.map((category, index) => {
    let positive = 0;
    let negative = 0;
    // No empilhado, só o último segmento de cada lado tem a ponta arredondada.
    const lastOf = (sign: 1 | -1) => {
      let last = -1;
      shown.forEach((entry, order) => {
        if ((entry.values[index] ?? 0) * sign > 0) last = order;
      });
      return last;
    };
    const lastPositive = stacked ? lastOf(1) : -1;
    const lastNegative = stacked ? lastOf(-1) : -1;
    const bars = shown.map((entry, order) => {
      const value = entry.values[index];
      if (value === null || value === undefined) return null;
      const from = stacked ? valueAt(value >= 0 ? positive : negative) : zero;
      if (stacked) {
        if (value >= 0) positive += value;
        else negative += value;
      }
      const to = stacked ? valueAt(value >= 0 ? positive : negative) : valueAt(value);
      const across = band.start(index) + offset + (stacked ? 0 : order * (thickness + gap));
      // A barra de valor zero ainda aparece, como um fio.
      const length = Math.max(stacked ? 0 : 2, Math.abs(to - from));
      const rounded = !stacked || order === (value >= 0 ? lastPositive : lastNegative);
      const end = !rounded
        ? "none"
        : horizontal
          ? value >= 0
            ? "right"
            : "left"
          : value >= 0
            ? "top"
            : "bottom";
      const start = Math.min(from, to);
      const path = horizontal
        ? barPath(value >= 0 ? from : from - length, across, length, thickness, 4, end)
        : barPath(across, value >= 0 ? from - length : start, thickness, length, 4, end);
      const text = formatValue(value);
      return (
        <g key={entry.key}>
          <path
            data-slot="bar-chart-bar"
            data-active={index === active || undefined}
            d={path}
            fill={entry.color}
            className={cn(animate && "motion-fade-in", classNames?.bar)}
          />
          {valueLabels &&
            !stacked &&
            (horizontal ? (
              <text
                data-slot="bar-chart-value-label"
                x={Math.max(to, from) + 6}
                y={across + thickness / 2}
                dominantBaseline="middle"
                className={labelClass}
              >
                {text}
              </text>
            ) : (
              // Em pé, o valor só entra quando cabe na largura da barra.
              textWidth(text) <= thickness + gap + 6 && (
                <text
                  data-slot="bar-chart-value-label"
                  x={across + thickness / 2}
                  y={Math.min(to, from) - 6}
                  textAnchor="middle"
                  className={labelClass}
                >
                  {text}
                </text>
              )
            ))}
        </g>
      );
    });
    const total = totals[index];
    return (
      <g key={category.id}>
        {bars}
        {valueLabels &&
          stacked &&
          (horizontal ? (
            <text
              data-slot="bar-chart-value-label"
              x={valueAt(positive) + 6}
              y={band.center(index)}
              dominantBaseline="middle"
              className={labelClass}
            >
              {formatValue(total)}
            </text>
          ) : (
            textWidth(formatValue(total)) <= band.step && (
              <text
                data-slot="bar-chart-value-label"
                x={band.center(index)}
                y={valueAt(positive) - 6}
                textAnchor="middle"
                className={labelClass}
              >
                {formatValue(total)}
              </text>
            )
          ))}
      </g>
    );
  });
}
