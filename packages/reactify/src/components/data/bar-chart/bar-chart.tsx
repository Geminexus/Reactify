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
import { type ClassNames, type Slots, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import type { NumberFormat } from "../../../lib/format";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { BarMarks, barEndPad, barExtent } from "./bar-marks";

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

  const { low, high, totals } = barExtent(categories.length, visible, stacked);
  // O valor escrito na ponta da barra deitada pede lugar depois do eixo.
  const endPad =
    valueLabels && horizontal
      ? barEndPad(categories.length, visible, stacked, totals, formatValue)
      : 0;
  const height = heightProp ?? (horizontal ? Math.max(120, categories.length * 36 + 28) : 240);

  const renderMarks = (context: MarksContext<T>) => (
    <BarMarks
      context={context}
      stacked={stacked}
      valueLabels={valueLabels}
      totals={totals}
      formatValue={formatValue}
      animate={animate}
      classNames={classNames}
    />
  );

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
