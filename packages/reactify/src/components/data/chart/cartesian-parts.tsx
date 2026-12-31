import type { PointerEvent } from "react";

import {
  bandScale,
  labelStride,
  linearScale,
  niceScale,
  textWidth,
  type BandScale,
} from "../../../lib/chart-scale";
import { cn } from "../../../lib/utils";
import type { CartesianPart, PlotBox, ResolvedSeries } from "./cartesian-chart";

// As contas e o desenho dos eixos da moldura dos gráficos de eixos
// (`CartesianChart`). Interno.

// A faixa das categorias para a linha: um ponto por categoria, do começo ao
// fim da área, com um recuo para o ponto da ponta não encostar na borda.
function pointScale(count: number, range: readonly [number, number], inset: number): BandScale {
  const from = range[0] + inset;
  const to = range[1] - inset;
  const step = count > 1 ? (to - from) / (count - 1) : 0;
  const center = (index: number) => (count > 1 ? from + index * step : (from + to) / 2);
  return {
    step: step || to - from,
    bandwidth: 0,
    start: center,
    center,
    indexAt: (position) =>
      count > 1 ? Math.min(count - 1, Math.max(0, Math.round((position - from) / step))) : 0,
  };
}

// O rótulo que não cabe na largura dada perde o fim, com reticências.
function fitLabel(text: string, maxWidth: number): string {
  if (textWidth(text) <= maxWidth) return text;
  const chars = Math.max(1, Math.floor(maxWidth / 6.6) - 1);
  return `${text.slice(0, chars).trimEnd()}…`;
}

/** A geometria resolvida: a escala de valores, a área útil e a faixa das categorias. */
export interface CartesianLayout {
  scale: ReturnType<typeof niceScale>;
  tickTexts: string[];
  plot: PlotBox;
  /** A largura reservada aos rótulos de categoria nas barras deitadas. */
  categoryLabelWidth: number;
  valueAt: (value: number) => number;
  band: BandScale;
  /** De quantos em quantos rótulos o eixo de baixo mostra um. */
  stride: number;
}

interface CartesianLayoutOptions {
  width: number;
  height: number;
  domain: readonly [number, number];
  horizontal: boolean;
  categoryScale: "band" | "point";
  labels: readonly string[];
  endPad: number;
  formatTick: (tick: number) => string;
}

/** O eixo de valores e a área útil, a partir da largura medida. */
export function cartesianLayout({
  width,
  height,
  domain,
  horizontal,
  categoryScale,
  labels,
  endPad,
  formatTick,
}: CartesianLayoutOptions): CartesianLayout {
  const valueLength = horizontal ? width : height;
  const scale = niceScale(
    domain[0],
    domain[1],
    Math.min(6, Math.max(2, Math.floor(valueLength / (horizontal ? 90 : 48)))),
  );
  const tickTexts = scale.ticks.map(formatTick);
  const labelWidths = labels.map((label) => textWidth(label));
  const widestLabel = Math.max(0, ...labelWidths);
  let plot: PlotBox;
  let categoryLabelWidth = 0;
  if (horizontal) {
    categoryLabelWidth = Math.min(widestLabel, width * 0.35);
    const left = categoryLabelWidth + 10;
    const right = 12 + endPad;
    plot = { x: left, y: 4, width: Math.max(40, width - left - right), height: height - 4 - 24 };
  } else {
    const left =
      Math.min(width * 0.3, Math.max(0, ...tickTexts.map((text) => textWidth(text)))) + 10;
    plot = { x: left, y: 8, width: Math.max(40, width - left - 12), height: height - 8 - 26 };
  }
  const valueAt = horizontal
    ? linearScale([scale.min, scale.max], [plot.x, plot.x + plot.width])
    : linearScale([scale.min, scale.max], [plot.y + plot.height, plot.y]);
  const categoryRange: [number, number] = horizontal
    ? [plot.y, plot.y + plot.height]
    : [plot.x, plot.x + plot.width];
  const band =
    categoryScale === "band"
      ? bandScale(labels.length, categoryRange, 0.3)
      : pointScale(labels.length, categoryRange, Math.min(16, plot.width / 12));
  // No eixo de baixo, o rótulo que não cabe na faixa some de n em n.
  const stride = horizontal ? 1 : labelStride(widestLabel, band.step);
  return { scale, tickTexts, plot, categoryLabelWidth, valueAt, band, stride };
}

interface TooltipAnchorOptions extends Pick<
  CartesianLayout,
  "scale" | "valueAt" | "plot" | "band"
> {
  active: number | null;
  horizontal: boolean;
  visible: readonly ResolvedSeries[];
}

/** Onde a dica se prende: a ponta da barra mais longa (deitado) ou o topo da faixa (em pé). */
export function tooltipAnchor({
  active,
  horizontal,
  scale,
  visible,
  valueAt,
  plot,
  band,
}: TooltipAnchorOptions): { x: number; y: number } {
  let anchor = { x: 0, y: 0 };
  if (active !== null) {
    if (horizontal) {
      const reach = Math.max(
        scale.min,
        ...visible.map((entry) => entry.values[active] ?? scale.min),
      );
      anchor = { x: Math.min(valueAt(reach), plot.x + plot.width), y: band.start(active) };
    } else {
      anchor = { x: band.center(active), y: plot.y };
    }
  }
  return anchor;
}

interface PointerIndexOptions extends Pick<CartesianLayout, "plot" | "band"> {
  width: number;
  endPad: number;
  horizontal: boolean;
}

/** A categoria sob o ponteiro, ou `null` fora da área útil. */
export function pointerIndex(
  event: PointerEvent<HTMLElement>,
  { width, plot, band, endPad, horizontal }: PointerIndexOptions,
): number | null {
  const rect = event.currentTarget.getBoundingClientRect();
  if (rect.width === 0) return null;
  // O `viewBox` estica até a largura medida: a posição volta para px dele.
  const ratio = width / rect.width;
  const x = (event.clientX - rect.left) * ratio;
  const y = event.clientY - rect.top;
  const inside =
    x >= plot.x - 4 &&
    x <= plot.x + plot.width + endPad + 4 &&
    y >= plot.y &&
    y <= plot.y + plot.height;
  return inside ? band.indexAt(horizontal ? y : x) : null;
}

interface CartesianAxesProps {
  slot: string;
  layout: CartesianLayout;
  labels: ReadonlyArray<{ id: string; label: string }>;
  horizontal: boolean;
  categoryScale: "band" | "point";
  grid: boolean;
  active: number | null;
  width: number;
  /** O valor da linha de base (o zero ou o piso da escala). */
  zero: number;
  classNames: Partial<Record<CartesianPart, string | undefined>> | undefined;
}

/** A faixa da categoria ativa, a grade, a linha de base e os rótulos dos dois eixos. */
export function CartesianAxes({
  slot,
  layout,
  labels,
  horizontal,
  categoryScale,
  grid,
  active,
  width,
  zero,
  classNames,
}: CartesianAxesProps) {
  const { scale, tickTexts, plot, categoryLabelWidth, valueAt, band, stride } = layout;
  const count = labels.length;
  const axisText = cn("fill-muted-foreground text-meta tabular-nums", classNames?.axisLabel);
  return (
    <>
      {/* A faixa da categoria ativa, atrás das marcas. */}
      {active !== null &&
        (categoryScale === "band" ? (
          <rect
            x={horizontal ? plot.x : band.center(active) - band.step / 2}
            y={horizontal ? band.center(active) - band.step / 2 : plot.y}
            width={horizontal ? plot.width : band.step}
            height={horizontal ? band.step : plot.height}
            className="fill-muted"
          />
        ) : (
          <line
            x1={band.center(active)}
            x2={band.center(active)}
            y1={plot.y}
            y2={plot.y + plot.height}
            className="stroke-muted-foreground/50"
            strokeDasharray="3 3"
          />
        ))}
      {scale.ticks.map((tick, index) => {
        const position = valueAt(tick);
        // A linha do zero (ou do piso) marca a base das marcas.
        const base = tick === zero;
        return (
          <g key={tick}>
            {(grid || base) && (
              <line
                data-slot={base ? `${slot}-axis` : `${slot}-grid`}
                x1={horizontal ? position : plot.x}
                x2={horizontal ? position : plot.x + plot.width}
                y1={horizontal ? plot.y : position}
                y2={horizontal ? plot.y + plot.height : position}
                className={
                  base
                    ? cn("stroke-muted-foreground/60", classNames?.axis)
                    : cn("stroke-border", classNames?.grid)
                }
              />
            )}
            <text
              data-slot={`${slot}-axis-label`}
              x={horizontal ? position : plot.x - 8}
              y={horizontal ? plot.y + plot.height + 16 : position}
              textAnchor={horizontal ? "middle" : "end"}
              dominantBaseline={horizontal ? "auto" : "middle"}
              className={axisText}
            >
              {tickTexts[index]}
            </text>
          </g>
        );
      })}
      {labels.map((category, index) => {
        if (index % stride !== 0) return null;
        const center = band.center(index);
        return horizontal ? (
          <text
            key={category.id}
            data-slot={`${slot}-axis-label`}
            x={plot.x - 10}
            y={center}
            textAnchor="end"
            dominantBaseline="middle"
            className={cn(axisText, index === active && "fill-foreground")}
          >
            {fitLabel(category.label, categoryLabelWidth)}
          </text>
        ) : (
          <text
            key={category.id}
            data-slot={`${slot}-axis-label`}
            x={center}
            y={plot.y + plot.height + 18}
            // Na linha, o rótulo da última ponta só se alinha ao fim quando
            // é longo demais para o respiro da borda: curto, fica centrado no ponto.
            textAnchor={
              categoryScale === "point" &&
              count > 1 &&
              index === count - 1 &&
              textWidth(category.label) / 2 > width - center - 2
                ? "end"
                : "middle"
            }
            className={cn(axisText, index === active && "fill-foreground")}
          >
            {fitLabel(category.label, Math.max(band.step * stride - 6, 24))}
          </text>
        );
      })}
    </>
  );
}
