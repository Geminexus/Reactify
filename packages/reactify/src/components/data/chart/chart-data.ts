import type { KitColor } from "../../../foundations/vocabulary";
import type { ChartCategory, ResolvedSeries } from "./cartesian-chart";
import { chartColor, finite, type ChartItem, type ChartSeries } from "./chart-shared";

/** As props de dados que o `BarChart` e o `LineChart` dividem. */
export interface ChartDataProps<T> {
  /** Os itens, um por categoria do eixo, na ordem em que aparecem. */
  items: readonly T[];
  /** A chave estável do item. Padrão: `item.id`, senão o rótulo. */
  getItemId?: ((item: T) => string) | undefined;
  /** O rótulo da categoria no eixo, na dica e na tabela. Padrão: `item.label`. */
  getItemLabel?: ((item: T) => string) | undefined;
  /** O valor do item na série única (sem `series`). Padrão: `item.value`. */
  getItemValue?: ((item: T) => number | null | undefined) | undefined;
  /**
   * As séries, quando há mais de uma: cada uma com a `key` (o campo do item
   * que guarda o valor, ou um `getValue`), o `label` e a cor. Sem ela, o
   * gráfico tem uma série só, lida de `item.value`.
   *
   * @example
   * series={[{ key: "receita", label: "Receita" }, { key: "despesa", label: "Despesa", color: "warning" }]}
   */
  series?: ReadonlyArray<ChartSeries<T>> | undefined;
  /** A cor da série única: um tom do kit ou uma cor CSS. Padrão: `"primary"`. */
  color?: KitColor | undefined;
}

/** As categorias e as séries resolvidas a partir das props de dados. */
export function resolveChartData<T>(
  { items, getItemId, getItemLabel, getItemValue, series, color }: ChartDataProps<T>,
  hidden: ReadonlySet<string>,
  valueLabel: string,
): { categories: ChartCategory<T>[]; series: ResolvedSeries[] } {
  const categories = items.map((item, index) => {
    const own = item as Partial<ChartItem>;
    const label = getItemLabel?.(item) ?? own.label ?? String(index + 1);
    return { id: getItemId?.(item) ?? own.id ?? `${label}-${index}`, label, item };
  });
  if (!series) {
    return {
      categories,
      series: [
        {
          key: "value",
          label: valueLabel,
          color: chartColor(color, 0),
          values: items.map((item) =>
            finite(getItemValue ? getItemValue(item) : (item as Partial<ChartItem>).value),
          ),
          hidden: false,
        },
      ],
    };
  }
  return {
    categories,
    series: series.map((entry, index) => ({
      key: entry.key,
      label: entry.label,
      color: chartColor(entry.color, index),
      values: items.map((item) =>
        finite(
          entry.getValue ? entry.getValue(item) : (item as Record<string, unknown>)[entry.key],
        ),
      ),
      hidden: hidden.has(entry.key),
    })),
  };
}

/** O estado das séries escondidas pela legenda; a última à vista não some. */
export function toggleHidden(
  hidden: ReadonlySet<string>,
  key: string,
  keys: readonly string[],
): Set<string> {
  const next = new Set(hidden);
  if (next.has(key)) next.delete(key);
  else if (keys.filter((other) => !next.has(other)).length > 1) next.add(key);
  return next;
}
