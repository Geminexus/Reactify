import {
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

import {
  bandScale,
  labelStride,
  linearScale,
  niceScale,
  textWidth,
  type BandScale,
} from "../../../lib/chart-scale";
import { renderSlot, type Slot } from "../../../lib/customization";
import type { NumberFormat } from "../../../lib/format";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import {
  ChartEmpty,
  ChartLegend,
  ChartLoading,
  ChartTable,
  ChartTooltip,
  ChartTooltipBody,
  useChartActive,
  useChartWidth,
  type ChartLegendSlotVars,
  type ChartTooltipSlotVars,
  type TooltipRow,
} from "./chart-shared";

/*
 * A moldura dos gráficos de eixos (`BarChart` e `LineChart`): mede a largura,
 * monta o eixo de valores e o de categorias, a grade, a legenda, a dica, a
 * tabela equivalente e a navegação por teclado. Cada gráfico entrega o modelo
 * já resolvido e desenha só as marcas (`renderMarks`). Interno.
 */

/** Uma categoria do eixo: o item do app, a chave e o rótulo. */
export interface ChartCategory<T> {
  id: string;
  label: string;
  item: T;
}

/** Uma série resolvida: a cor CSS e o valor em cada categoria (`null`, sem valor). */
export interface ResolvedSeries {
  key: string;
  label: string;
  color: string;
  values: ReadonlyArray<number | null>;
  hidden: boolean;
}

/** A área útil do desenho, em px do `viewBox`. */
export interface PlotBox {
  x: number;
  y: number;
  width: number;
  height: number;
}

/** O que o gráfico recebe para desenhar as marcas. */
export interface MarksContext<T> {
  plot: PlotBox;
  /** A posição de um valor no eixo de valores (vertical: y; horizontal: x). */
  valueAt: (value: number) => number;
  /** A posição da base das marcas: o zero, ou o piso do eixo quando ele passa do zero. */
  base: number;
  /** As faixas (ou os pontos) das categorias no outro eixo. */
  band: BandScale;
  /** As séries à vista (sem as escondidas pela legenda). */
  series: readonly ResolvedSeries[];
  categories: ReadonlyArray<ChartCategory<T>>;
  /** O índice da categoria sob o ponteiro ou o foco. */
  active: number | null;
  horizontal: boolean;
}

/** As partes que a moldura desenha; cada gráfico soma as das marcas. */
export type CartesianPart =
  "plot" | "grid" | "axis" | "axisLabel" | "legend" | "legendItem" | "tooltip" | "table" | "empty";

export interface CartesianChartProps<T> {
  /** O prefixo dos `data-slot` (`bar-chart`, `line-chart`). */
  slot: string;
  rootProps: Omit<ComponentPropsWithRef<"div">, "children" | "className" | "style">;
  className?: string | undefined;
  style?: CSSProperties | undefined;
  /** Os `data-*` de estado próprios do gráfico, na raiz. */
  states?: Record<string, string | true | undefined>;
  label: string;
  categories: ReadonlyArray<ChartCategory<T>>;
  series: readonly ResolvedSeries[];
  /** O menor e o maior valor a caber no eixo (já com o zero, onde ele entra). */
  domain: readonly [number, number];
  horizontal: boolean;
  /** `band`: uma faixa por categoria (barras). `point`: um ponto por categoria (linha). */
  categoryScale: "band" | "point";
  height: number;
  grid: boolean;
  legend: "top" | "bottom" | false;
  onToggleSeries?: ((key: string) => void) | undefined;
  formatValue: (value: number, as?: NumberFormat) => string;
  tickFormat?: NumberFormat | undefined;
  /** O cabeçalho da coluna de categorias na tabela. */
  categoryLabel?: string | undefined;
  /** Série única: a dica não repete o nome da série. */
  single: boolean;
  loading: boolean;
  empty?: ReactNode;
  showTable: boolean;
  onItemClick?: ((item: T) => void) | undefined;
  itemHref?: ((item: T) => string | undefined) | undefined;
  /** Espaço extra no fim do eixo de valores (os rótulos de valor das barras deitadas). */
  endPad?: number;
  classNames?: Partial<Record<CartesianPart, string | undefined>> | undefined;
  slots?:
    | {
        tooltip?: Slot<ChartTooltipSlotVars<T>> | undefined;
        legend?: Slot<ChartLegendSlotVars> | undefined;
      }
    | undefined;
  renderMarks: (context: MarksContext<T>) => ReactNode;
}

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

export function CartesianChart<T>({
  slot,
  rootProps,
  className,
  style,
  states,
  label,
  categories,
  series,
  domain,
  horizontal,
  categoryScale,
  height,
  grid,
  legend,
  onToggleSeries,
  formatValue,
  tickFormat,
  categoryLabel,
  single,
  loading,
  empty,
  showTable,
  onItemClick,
  itemHref,
  endPad = 0,
  classNames,
  slots,
  renderMarks,
}: CartesianChartProps<T>) {
  const { messages, linkRenderer: renderLink } = useKit();
  const [plotElement, setPlotElement] = useState<HTMLDivElement | null>(null);
  const linkHost = useRef<HTMLSpanElement>(null);
  const width = useChartWidth(plotElement);
  const visible = series.filter((entry) => !entry.hidden);
  const hasValue = series.some((entry) => entry.values.some((value) => value !== null));
  const isEmpty = categories.length === 0 || !hasValue;
  const count = categories.length;

  // --- Eixo de valores e área útil ---
  const valueLength = horizontal ? width : height;
  const scale = niceScale(
    domain[0],
    domain[1],
    Math.min(6, Math.max(2, Math.floor(valueLength / (horizontal ? 90 : 48)))),
  );
  const tickTexts = scale.ticks.map((tick) => formatValue(tick, tickFormat));
  const labelWidths = categories.map((category) => textWidth(category.label));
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
      ? bandScale(count, categoryRange, 0.3)
      : pointScale(count, categoryRange, Math.min(16, plot.width / 12));
  // No eixo de baixo, o rótulo que não cabe na faixa some de n em n.
  const stride = horizontal ? 1 : labelStride(widestLabel, band.step);

  // --- Item ativo, dica e ativação ---
  const rowsOf = (index: number): TooltipRow[] =>
    visible.flatMap((entry) => {
      const value = entry.values[index];
      return value === null || value === undefined
        ? []
        : [{ key: entry.key, label: entry.label, color: entry.color, value: formatValue(value) }];
    });
  const describe = (index: number) => {
    const rows = rowsOf(index);
    const text = rows.map((row) => (single ? row.value : `${row.label} ${row.value}`)).join(", ");
    return `${categories[index].label}: ${text || messages.noValue}`;
  };
  const clickable = onItemClick !== undefined || itemHref !== undefined;
  const activate = (index: number) => {
    const category = categories[index];
    if (!category) return;
    onItemClick?.(category.item);
    linkHost.current?.querySelector("a")?.click();
  };
  const { active, setActive, plotProps } = useChartActive({
    count: isEmpty ? 0 : count,
    describe,
    onActivate: clickable ? activate : undefined,
  });
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    if (rect.width === 0) return;
    // O `viewBox` estica até a largura medida: a posição volta para px dele.
    const ratio = width / rect.width;
    const x = (event.clientX - rect.left) * ratio;
    const y = event.clientY - rect.top;
    const inside =
      x >= plot.x - 4 &&
      x <= plot.x + plot.width + endPad + 4 &&
      y >= plot.y &&
      y <= plot.y + plot.height;
    setActive(inside ? band.indexAt(horizontal ? y : x) : null);
  };
  const activeCategory = active === null ? undefined : categories[active];
  const activeHref = activeCategory ? itemHref?.(activeCategory.item) : undefined;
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

  // --- Legenda e tabela ---
  const legendNode =
    legend === false ? null : (
      <ChartLegend
        slot={slot}
        entries={series.map((entry) => ({
          key: entry.key,
          label: entry.label,
          color: entry.color,
          hidden: entry.hidden,
        }))}
        onToggle={onToggleSeries}
        className={classNames?.legend}
        itemClassName={classNames?.legendItem}
        slotContent={slots?.legend}
      />
    );
  const table = (
    <ChartTable
      slot={slot}
      caption={label}
      columns={[categoryLabel ?? messages.chartCategory, ...series.map((entry) => entry.label)]}
      rows={categories.map((category, index) => ({
        key: category.id,
        cells: [
          category.label,
          ...series.map((entry) => {
            const value = entry.values[index];
            return value === null || value === undefined ? messages.noValue : formatValue(value);
          }),
        ],
      }))}
      visible={showTable}
      className={classNames?.table}
    />
  );

  const zero = Math.min(scale.max, Math.max(scale.min, 0));
  const axisText = cn("fill-muted-foreground text-meta tabular-nums", classNames?.axisLabel);
  return (
    <div
      {...rootProps}
      {...states}
      data-slot={slot}
      data-loading={loading || undefined}
      data-empty={(!loading && isEmpty) || undefined}
      role="group"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
      style={style}
    >
      {legend === "top" && !loading && !isEmpty && legendNode}
      {loading ? (
        <ChartLoading height={height} label={label} />
      ) : isEmpty ? (
        <ChartEmpty slot={slot} height={height} className={classNames?.empty}>
          {empty}
        </ChartEmpty>
      ) : (
        <div
          ref={setPlotElement}
          data-slot={`${slot}-plot`}
          role="img"
          aria-label={`${label}. ${messages.chartKeyboardHint}`}
          {...plotProps}
          onPointerMove={onPointerMove}
          onClick={clickable ? () => active !== null && activate(active) : undefined}
          className={cn(
            "relative w-full rounded-md focus-visible:focus-outline",
            clickable && active !== null && "cursor-pointer",
            classNames?.plot,
          )}
          style={{ height }}
        >
          <svg
            aria-hidden
            focusable="false"
            width="100%"
            height={height}
            viewBox={`0 0 ${width} ${height}`}
            className="block overflow-visible"
          >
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
            {categories.map((category, index) => {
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
            {renderMarks({
              plot,
              valueAt,
              base: valueAt(zero),
              band,
              series: visible,
              categories,
              active,
              horizontal,
            })}
          </svg>
          {activeCategory && active !== null && (
            <ChartTooltip
              slot={slot}
              anchor={anchor}
              // Em pé, a dica fica ao lado da faixa ativa, sem cobrir as barras dela.
              offset={!horizontal && categoryScale === "band" ? band.step / 2 + 6 : 12}
              width={width}
              className={classNames?.tooltip}
            >
              {renderSlot(
                slots?.tooltip,
                { item: activeCategory.item, label: activeCategory.label, rows: rowsOf(active) },
                () => (
                  <ChartTooltipBody
                    title={activeCategory.label}
                    rows={rowsOf(active)}
                    single={single}
                  />
                ),
              )}
            </ChartTooltip>
          )}
          {/* O link do item ativo (`itemHref`): escondido, fora do Tab e da
              árvore de acessibilidade; Enter ou o clique na marca o seguem. */}
          {activeCategory && activeHref !== undefined && (
            <span ref={linkHost} hidden onClick={(event) => event.stopPropagation()}>
              {renderLink(activeHref, activeCategory.label, { tabIndex: -1 })}
            </span>
          )}
        </div>
      )}
      {legend === "bottom" && !loading && !isEmpty && legendNode}
      {!loading && !isEmpty && table}
    </div>
  );
}
