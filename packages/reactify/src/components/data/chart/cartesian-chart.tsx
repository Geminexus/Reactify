import {
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";

import type { BandScale } from "../../../lib/chart-scale";
import { renderSlot, type Slot } from "../../../lib/customization";
import type { NumberFormat } from "../../../lib/format";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { CartesianAxes, cartesianLayout, pointerIndex, tooltipAnchor } from "./cartesian-parts";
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

// A área do desenho: mede a largura, resolve os eixos, cuida do item ativo
// (ponteiro e teclado), da dica e do link do item. Só existe com dado para mostrar.
function CartesianPlot<T>({
  slot,
  label,
  categories,
  series,
  domain,
  horizontal,
  categoryScale,
  height,
  grid,
  formatValue,
  tickFormat,
  single,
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
  const layout = cartesianLayout({
    width,
    height,
    domain,
    horizontal,
    categoryScale,
    labels: categories.map((category) => category.label),
    endPad,
    formatTick: (tick) => formatValue(tick, tickFormat),
  });
  const { scale, plot, valueAt, band } = layout;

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
    count: categories.length,
    describe,
    onActivate: clickable ? activate : undefined,
  });
  const onPointerMove = (event: PointerEvent<HTMLDivElement>) =>
    setActive(pointerIndex(event, { width, plot, band, endPad, horizontal }));
  const activeCategory = active === null ? undefined : categories[active];
  const activeHref = activeCategory ? itemHref?.(activeCategory.item) : undefined;
  const anchor = tooltipAnchor({ active, horizontal, scale, visible, valueAt, plot, band });
  const zero = Math.min(scale.max, Math.max(scale.min, 0));

  return (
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
        <CartesianAxes
          slot={slot}
          layout={layout}
          labels={categories.map((category) => ({ id: category.id, label: category.label }))}
          horizontal={horizontal}
          categoryScale={categoryScale}
          grid={grid}
          active={active}
          width={width}
          zero={zero}
          classNames={classNames}
        />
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
  );
}

export function CartesianChart<T>(props: CartesianChartProps<T>) {
  const {
    slot,
    rootProps,
    className,
    style,
    states,
    label,
    categories,
    series,
    height,
    legend,
    onToggleSeries,
    formatValue,
    categoryLabel,
    loading,
    empty,
    showTable,
    classNames,
    slots,
  } = props;
  const { messages } = useKit();
  const hasValue = series.some((entry) => entry.values.some((value) => value !== null));
  const isEmpty = categories.length === 0 || !hasValue;
  const ready = !loading && !isEmpty;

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
      {legend === "top" && ready && legendNode}
      {loading ? (
        <ChartLoading height={height} label={label} />
      ) : isEmpty ? (
        <ChartEmpty slot={slot} height={height} className={classNames?.empty}>
          {empty}
        </ChartEmpty>
      ) : (
        <CartesianPlot {...props} />
      )}
      {legend === "bottom" && ready && legendNode}
      {ready && table}
    </div>
  );
}
