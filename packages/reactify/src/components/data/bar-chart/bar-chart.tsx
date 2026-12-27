import { useState, type ComponentPropsWithRef, type ReactNode } from "react";

import { CartesianChart, type MarksContext } from "../chart/cartesian-chart";
import { resolveChartData, toggleHidden, type ChartDataProps } from "../chart/chart-data";
import {
  useChartFormat,
  type ChartFormatProps,
  type ChartItem,
  type ChartLegendSlotVars,
  type ChartTooltipSlotVars,
} from "../chart/chart-shared";
import { textWidth } from "../../../lib/chart-scale";
import { type ClassNames, type Slots, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import type { NumberFormat } from "../../../lib/format";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

export type {
  ChartItem,
  ChartSeries,
  ChartLegendSlotVars,
  ChartTooltipSlotVars,
} from "../chart/chart-shared";

/**
 * As partes do `BarChart` que aceitam classe em `classNames`: `plot` (a área
 * do desenho, que recebe o foco), `grid` (as linhas de grade), `axis` (a linha
 * de base), `axisLabel` (os textos dos eixos), `bar` (cada barra),
 * `valueLabel` (o valor escrito na barra), `legend`, `legendItem`, `tooltip`,
 * `table` (a tabela de dados) e `empty`.
 */
export const barChartParts = [
  "plot",
  "grid",
  "axis",
  "axisLabel",
  "bar",
  "valueLabel",
  "legend",
  "legendItem",
  "tooltip",
  "table",
  "empty",
] as const;
export type BarChartPart = (typeof barChartParts)[number];

/** Os atributos `data-*` estáveis do `BarChart`. */
export const barChartStates = [
  {
    part: "root",
    attr: "data-direction",
    values: ["vertical", "horizontal"],
    when: "O sentido das barras (`direction`).",
  },
  { part: "root", attr: "data-stacked", when: "As séries empilhadas (`stacked`)." },
  { part: "root", attr: "data-loading", when: "Carregando (`loading`)." },
  { part: "root", attr: "data-empty", when: "Sem itens ou sem nenhum valor." },
  { part: "bar", attr: "data-active", when: "A barra da categoria sob o ponteiro ou o foco." },
  { part: "legendItem", attr: "data-hidden", when: "A série escondida pelo clique na legenda." },
] as const satisfies readonly StateAttribute<BarChartPart | "root">[];

export interface BarChartProps<T = ChartItem>
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className">,
    KitCommonProps,
    ChartDataProps<T>,
    ChartFormatProps {
  /**
   * O que o gráfico mostra ("Receita por mês"): o nome que o leitor de tela
   * ouve, o da área do desenho e a legenda da tabela de dados.
   */
  label: string;
  /** O sentido das barras: em pé, ou deitadas (ranking, rótulos longos). Padrão: `"vertical"`. */
  direction?: "vertical" | "horizontal" | undefined;
  /** Empilha as séries numa barra por categoria, em vez de lado a lado. Padrão: `false`. */
  stacked?: boolean | undefined;
  /** Escreve o valor na ponta de cada barra (no empilhado, o total). Padrão: `false`. */
  valueLabels?: boolean | undefined;
  /**
   * A altura do desenho, em px; a largura é a do contêiner. Padrão: 240 em pé;
   * deitado, 36 por categoria.
   */
  height?: number | undefined;
  /** O piso do eixo de valores. Padrão: 0, ou o menor valor quando há negativo. */
  min?: number | undefined;
  /** O teto do eixo de valores. Padrão: o maior valor, arredondado para cima. */
  max?: number | undefined;
  /** As linhas de grade do eixo de valores. Padrão: `true`. */
  grid?: boolean | undefined;
  /**
   * Onde fica a legenda das séries; clicar num item mostra e esconde a série.
   * Padrão: `"bottom"` com mais de uma série, `false` com uma só.
   */
  legend?: "top" | "bottom" | false | undefined;
  /** O formato das marcas do eixo, quando difere do `format` (`"compact"` encurta "48 mil"). */
  tickFormat?: NumberFormat | undefined;
  /** O nome da série única na tabela de dados. Padrão: "Valor". */
  valueLabel?: string | undefined;
  /** O cabeçalho da coluna de categorias na tabela de dados. Padrão: "Categoria". */
  categoryLabel?: string | undefined;
  /** Carregando: um esqueleto na altura do desenho, numa região que anuncia. */
  loading?: boolean | undefined;
  /** O que mostrar sem itens ou sem nenhum valor. Padrão: o texto do kit. */
  empty?: ReactNode;
  /** Mostra a tabela de dados abaixo do desenho; sem ela, a tabela é só do leitor de tela. */
  showTable?: boolean | undefined;
  /** Chamado ao clicar numa categoria, ou com Enter nela pelo teclado. */
  onItemClick?: ((item: T) => void) | undefined;
  /** O destino da categoria: clicar (ou Enter) segue o link do `KitProvider`. */
  itemHref?: ((item: T) => string | undefined) | undefined;
  /** As barras aparecem com a entrada do kit (uma vez). Padrão: `true`. */
  animate?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`barChartParts`). */
  classNames?: ClassNames<BarChartPart> | undefined;
  /**
   * Conteúdo das partes: `tooltip` recebe `{ item, label, rows }` e `legend`,
   * `{ entries, toggle }`; os dois recebem o padrão (`renderDefault`).
   */
  slots?: Slots<{ tooltip: ChartTooltipSlotVars<T>; legend: ChartLegendSlotVars }> | undefined;
}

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

/**
 * Gráfico de barras para o painel: receita por mês, pedidos por status,
 * ranking de produtos. Barras em pé ou deitadas, lado a lado ou empilhadas,
 * na largura do contêiner, com eixo formatado pelo `locale`, dica no ponteiro
 * e no teclado (setas percorrem as categorias) e a tabela de dados
 * equivalente para o leitor de tela.
 *
 * @example
 * <BarChart label="Pedidos por mês" items={[{ label: "Jan", value: 128 }, { label: "Fev", value: 164 }]} />
 */
export function BarChart<T = ChartItem>(allProps: BarChartProps<T>) {
  const {
    label,
    items,
    getItemId,
    getItemLabel,
    getItemValue,
    series: seriesProp,
    color,
    direction = "vertical",
    stacked = false,
    valueLabels = false,
    height: heightProp,
    min,
    max,
    grid = true,
    legend: legendProp,
    format,
    currency,
    fractionDigits,
    tickFormat,
    valueLabel,
    categoryLabel,
    loading = false,
    empty,
    showTable = false,
    onItemClick,
    itemHref,
    animate = true,
    className,
    classNames,
    slots,
    style,
    ...rest
  } = useKitDefaults("BarChart", allProps as BarChartProps<never>) as BarChartProps<T>;
  const { messages } = useKit();
  const formatValue = useChartFormat({ format, currency, fractionDigits });
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  if (typeof label !== "string" || label === "") {
    warnOnce(
      'BarChart: sem `label`, o gráfico não tem nome para o leitor de tela. Passe o que ele mostra, como `label="Receita por mês"`.',
    );
  }
  const horizontal = direction === "horizontal";
  const { categories, series } = resolveChartData(
    { items, getItemId, getItemLabel, getItemValue, series: seriesProp, color },
    hidden,
    valueLabel ?? messages.chartValue,
  );
  const visible = series.filter((entry) => !entry.hidden);

  // O intervalo dos valores: as barras partem do zero; empilhadas, vale a soma
  // de cada lado do zero.
  let low = 0;
  let high = 0;
  categories.forEach((_, index) => {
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
  });
  const totals = categories.map((_, index) =>
    visible.reduce((sum, entry) => sum + (entry.values[index] ?? 0), 0),
  );
  // O valor escrito na ponta da barra deitada pede lugar depois do eixo.
  const endPad =
    valueLabels && horizontal
      ? Math.max(
          0,
          ...categories.flatMap((_, index) =>
            (stacked ? [totals[index]] : visible.map((entry) => entry.values[index] ?? 0)).map(
              (value) => textWidth(formatValue(value)) + 8,
            ),
          ),
        )
      : 0;
  const height = heightProp ?? (horizontal ? Math.max(120, categories.length * 36 + 28) : 240);

  const renderMarks = ({ valueAt, base: zero, band, series: shown, active }: MarksContext<T>) => {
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
  };

  return (
    <CartesianChart
      slot="bar-chart"
      rootProps={rest}
      className={className}
      style={style}
      states={{ "data-direction": direction, "data-stacked": stacked || undefined }}
      label={label}
      categories={categories}
      series={series}
      domain={[min ?? low, max ?? high]}
      horizontal={horizontal}
      categoryScale="band"
      height={height}
      grid={grid}
      legend={legendProp ?? (series.length > 1 ? "bottom" : false)}
      onToggleSeries={
        series.length > 1
          ? (key) =>
              setHidden((current) =>
                toggleHidden(
                  current,
                  key,
                  series.map((entry) => entry.key),
                ),
              )
          : undefined
      }
      formatValue={formatValue}
      tickFormat={tickFormat}
      categoryLabel={categoryLabel}
      single={seriesProp === undefined}
      loading={loading}
      empty={empty}
      showTable={showTable}
      onItemClick={onItemClick}
      itemHref={itemHref}
      endPad={endPad}
      classNames={classNames}
      slots={slots}
      renderMarks={renderMarks}
    />
  );
}
