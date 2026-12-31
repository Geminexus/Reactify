import { useId, useState, type ComponentPropsWithRef, type ReactNode } from "react";

import { CartesianChart, type MarksContext } from "../chart/cartesian-chart";
import { resolveChartData, toggleHidden, type ChartDataProps } from "../chart/chart-data";
import {
  useChartFormat,
  type ChartFormatProps,
  type ChartItem,
  type ChartLegendSlotVars,
  type ChartTooltipSlotVars,
} from "../chart/chart-shared";
import { smoothPath, straightPath } from "../../../lib/chart-scale";
import { type ClassNames, type Slots, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import type { NumberFormat } from "../../../lib/format";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/**
 * As partes do `LineChart` que aceitam classe em `classNames`: `plot` (a área
 * do desenho, que recebe o foco), `grid`, `axis` (a linha de base),
 * `axisLabel` (os textos dos eixos), `line` (o traço de cada série), `area`
 * (o preenchimento, no `type="area"`), `dot` (os pontos), `legend`,
 * `legendItem`, `tooltip`, `table` (a tabela de dados) e `empty`.
 */
export const lineChartParts = [
  "plot",
  "grid",
  "axis",
  "axisLabel",
  "line",
  "area",
  "dot",
  "legend",
  "legendItem",
  "tooltip",
  "table",
  "empty",
] as const;
export type LineChartPart = (typeof lineChartParts)[number];

/** Os atributos `data-*` estáveis do `LineChart`. */
export const lineChartStates = [
  {
    part: "root",
    attr: "data-type",
    values: ["line", "area"],
    when: "O desenho em vigor (`type`).",
  },
  { part: "root", attr: "data-loading", when: "Carregando (`loading`)." },
  { part: "root", attr: "data-empty", when: "Sem itens ou sem nenhum valor." },
  { part: "dot", attr: "data-active", when: "O ponto da categoria sob o ponteiro ou o foco." },
  { part: "legendItem", attr: "data-hidden", when: "A série escondida pelo clique na legenda." },
] as const satisfies readonly StateAttribute<LineChartPart | "root">[];

export interface LineChartProps<T = ChartItem>
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className">,
    KitCommonProps,
    ChartDataProps<T>,
    ChartFormatProps {
  /**
   * O que o gráfico mostra ("Pedidos por semana"): o nome que o leitor de
   * tela ouve, o da área do desenho e a legenda da tabela de dados.
   */
  label: string;
  /** O desenho: só a linha, ou a linha com a área preenchida até a base. Padrão: `"line"`. */
  type?: "line" | "area" | undefined;
  /** Linha arredondada entre os pontos (`true`) ou reta. Padrão: `true`. */
  smooth?: boolean | undefined;
  /** Marca todos os pontos; sem ela, só o da categoria ativa aparece. Padrão: `false`. */
  dots?: boolean | undefined;
  /** A altura do desenho, em px; a largura é a do contêiner. Padrão: 240. */
  height?: number | undefined;
  /** O piso do eixo de valores. Padrão: o menor valor, arredondado (na área, o zero). */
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
  /** A linha se desenha ao aparecer (uma vez). Padrão: `true`. */
  animate?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`lineChartParts`). */
  classNames?: ClassNames<LineChartPart> | undefined;
  /**
   * Conteúdo das partes: `tooltip` recebe `{ item, label, rows }` e `legend`,
   * `{ entries, toggle }`; os dois recebem o padrão (`renderDefault`).
   */
  slots?: Slots<{ tooltip: ChartTooltipSlotVars<T>; legend: ChartLegendSlotVars }> | undefined;
}

interface Point {
  x: number;
  y: number;
  index: number;
}

// A série com buraco (valor ausente) vira trechos: a linha não liga dois
// pontos por cima de um valor que não existe.
function segmentsOf(points: ReadonlyArray<Point | null>): Point[][] {
  const segments: Point[][] = [];
  let current: Point[] = [];
  for (const point of points) {
    if (point) current.push(point);
    else if (current.length > 0) {
      segments.push(current);
      current = [];
    }
  }
  if (current.length > 0) segments.push(current);
  return segments;
}

interface LineMarksProps<T> {
  context: MarksContext<T>;
  type: "line" | "area";
  smooth: boolean;
  dots: boolean;
  animate: boolean;
  /** A base do id do degradê de cada série (a área). */
  gradientId: string;
  classNames:
    { area?: string | undefined; line?: string | undefined; dot?: string | undefined } | undefined;
}

// A linha, a área e os pontos de cada série. Valor ausente abre um buraco.
function LineMarks<T>({
  context,
  type,
  smooth,
  dots,
  animate,
  gradientId,
  classNames,
}: LineMarksProps<T>): ReactNode {
  const { plot, valueAt, base, band, series: shown, active } = context;
  return shown.map((entry) => {
    const points = entry.values.map((value, index) =>
      value === null ? null : { x: band.center(index), y: valueAt(value), index },
    );
    const segments = segmentsOf(points);
    const fillId = `${gradientId}-${entry.key}`;
    // A base da área não passa da borda de baixo do desenho.
    const floor = Math.min(base, plot.y + plot.height);
    return (
      <g key={entry.key} style={{ color: entry.color }}>
        {type === "area" && (
          <defs>
            <linearGradient id={fillId} x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0.24" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
            </linearGradient>
          </defs>
        )}
        {segments.map((segment) => {
          const path = smooth ? smoothPath(segment) : straightPath(segment);
          const first = segment[0];
          const last = segment[segment.length - 1];
          return (
            <g key={first.index}>
              {type === "area" && segment.length > 1 && (
                <path
                  data-slot="line-chart-area"
                  d={`${path} L${last.x},${floor} L${first.x},${floor} Z`}
                  fill={`url(#${fillId})`}
                  className={cn(animate && "motion-fade-in", classNames?.area)}
                />
              )}
              {segment.length > 1 && (
                <path
                  data-slot="line-chart-line"
                  d={path}
                  pathLength={1}
                  fill="none"
                  stroke="currentColor"
                  strokeWidth={2}
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  className={cn(animate && "motion-draw", classNames?.line)}
                />
              )}
            </g>
          );
        })}
        {points.map((point) => {
          if (!point) return null;
          const isActive = point.index === active;
          // O ponto sozinho entre dois buracos aparece sempre: sem linha, é só ele.
          const lonely =
            (points[point.index - 1] ?? null) === null &&
            (points[point.index + 1] ?? null) === null;
          if (!dots && !isActive && !lonely) return null;
          return (
            <circle
              key={point.index}
              data-slot="line-chart-dot"
              data-active={isActive || undefined}
              cx={point.x}
              cy={point.y}
              r={isActive ? 4.5 : 3}
              stroke="currentColor"
              strokeWidth={2}
              className={cn("fill-background", classNames?.dot)}
            />
          );
        })}
      </g>
    );
  });
}

/**
 * Gráfico de linha para o painel: a evolução de um ou mais números no tempo
 * (pedidos por semana, receita e despesa por mês). Linha ou área, na largura
 * do contêiner, com eixo formatado pelo `locale`, dica no ponteiro e no
 * teclado (setas percorrem os pontos) e a tabela de dados equivalente para o
 * leitor de tela. Valor ausente abre um buraco na linha, sem inventar ponto.
 *
 * @example
 * <LineChart label="Pedidos por semana" items={[{ label: "S1", value: 128 }, { label: "S2", value: 164 }]} />
 */
export function LineChart<T = ChartItem>(allProps: LineChartProps<T>) {
  const {
    label,
    items,
    getItemId,
    getItemLabel,
    getItemValue,
    series: seriesProp,
    color,
    type = "line",
    smooth = true,
    dots = false,
    height = 240,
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
  } = useKitDefaults("LineChart", allProps as LineChartProps<never>) as LineChartProps<T>;
  const { messages } = useKit();
  const gradientId = useId();
  const formatValue = useChartFormat({ format, currency, fractionDigits });
  const [hidden, setHidden] = useState<ReadonlySet<string>>(() => new Set());
  if (typeof label !== "string" || label === "") {
    warnOnce(
      'LineChart: sem `label`, o gráfico não tem nome para o leitor de tela. Passe o que ele mostra, como `label="Pedidos por semana"`.',
    );
  }
  const { categories, series } = resolveChartData(
    { items, getItemId, getItemLabel, getItemValue, series: seriesProp, color },
    hidden,
    valueLabel ?? messages.chartValue,
  );
  const values = series
    .filter((entry) => !entry.hidden)
    .flatMap((entry) => entry.values.filter((value): value is number => value !== null));
  // A área parte do zero; a linha sozinha pode começar perto do menor valor.
  const low = values.length === 0 ? 0 : Math.min(...values, ...(type === "area" ? [0] : []));
  const high = values.length === 0 ? 0 : Math.max(...values, ...(type === "area" ? [0] : []));

  const renderMarks = (context: MarksContext<T>) => (
    <LineMarks
      context={context}
      type={type}
      smooth={smooth}
      dots={dots}
      animate={animate}
      gradientId={gradientId}
      classNames={classNames}
    />
  );

  return (
    <CartesianChart
      slot="line-chart"
      rootProps={rest}
      className={className}
      style={style}
      states={{ "data-type": type }}
      label={label}
      categories={categories}
      series={series}
      domain={[min ?? low, max ?? high]}
      horizontal={false}
      categoryScale="point"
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
      classNames={classNames}
      slots={slots}
      renderMarks={renderMarks}
    />
  );
}
