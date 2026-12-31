import type { ComponentPropsWithRef, ReactNode } from "react";

import {
  ChartEmpty,
  ChartLoading,
  ChartTable,
  useChartFormat,
  type ChartFormatProps,
  type ChartItem,
  type ChartLegendSlotVars,
  type ChartTooltipSlotVars,
} from "../chart/chart-shared";
import type { KitColor } from "../../../foundations/vocabulary";
import type { ClassNames, Slots, StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";
import { DonutPlot, donutSlices } from "./donut-parts";

/**
 * As partes do `DonutChart` que aceitam classe em `classNames`: `plot` (a
 * área do desenho, que recebe o foco), `slice` (cada fatia), `center` (o
 * miolo da rosca), `centerValue`, `centerLabel`, `legend`, `legendItem`,
 * `tooltip`, `table` (a tabela de dados) e `empty`.
 */
export const donutChartParts = [
  "plot",
  "slice",
  "center",
  "centerValue",
  "centerLabel",
  "legend",
  "legendItem",
  "tooltip",
  "table",
  "empty",
] as const;
export type DonutChartPart = (typeof donutChartParts)[number];

/** Os atributos `data-*` estáveis do `DonutChart`. */
export const donutChartStates = [
  {
    part: "root",
    attr: "data-type",
    values: ["donut", "pie"],
    when: "O desenho em vigor (`type`).",
  },
  { part: "root", attr: "data-loading", when: "Carregando (`loading`)." },
  { part: "root", attr: "data-empty", when: "Sem itens ou sem nenhum valor acima de zero." },
  { part: "slice", attr: "data-active", when: "A fatia sob o ponteiro ou o foco." },
] as const satisfies readonly StateAttribute<DonutChartPart | "root">[];

/** O item padrão do `DonutChart`: o rótulo, o valor e, se quiser, a cor da fatia. */
export interface DonutChartItem extends ChartItem {
  /** Um tom do kit ou uma cor CSS. Padrão: a próxima da paleta do kit. */
  color?: KitColor | undefined;
}

/** O que o slot `center` recebe. */
export interface DonutChartCenterSlotVars {
  /** A soma dos valores. */
  total: number;
  /** O total já formatado. */
  text: string;
}

export interface DonutChartProps<T = DonutChartItem>
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className">,
    KitCommonProps,
    ChartFormatProps {
  /**
   * O que o gráfico mostra ("Vendas por categoria"): o nome que o leitor de
   * tela ouve, o da área do desenho e a legenda da tabela de dados.
   */
  label: string;
  /** As fatias, na ordem em que aparecem (do topo, no sentido horário). */
  items: readonly T[];
  /** A chave estável do item. Padrão: `item.id`, senão o rótulo. */
  getItemId?: ((item: T) => string) | undefined;
  /** O nome da fatia na legenda, na dica e na tabela. Padrão: `item.label`. */
  getItemLabel?: ((item: T) => string) | undefined;
  /** O valor da fatia. Padrão: `item.value`. Zero, negativo ou ausente não desenha fatia. */
  getItemValue?: ((item: T) => number | null | undefined) | undefined;
  /** A cor da fatia. Padrão: `item.color`, senão a próxima da paleta do kit. */
  getItemColor?: ((item: T, index: number) => KitColor | undefined) | undefined;
  /** O desenho: rosca (com o total no miolo) ou pizza cheia. Padrão: `"donut"`. */
  type?: "donut" | "pie" | undefined;
  /** O diâmetro do desenho, em px. Padrão: 180. */
  size?: number | undefined;
  /** A espessura do anel da rosca, em px. Padrão: 15% do diâmetro. */
  thickness?: number | undefined;
  /**
   * O número no miolo da rosca. Padrão: a soma dos valores, no `format`.
   * `null` tira.
   */
  centerValue?: ReactNode;
  /** O texto sob o número do miolo. Padrão: "Total". `null` tira. */
  centerLabel?: ReactNode;
  /**
   * Onde fica a legenda: ao lado do desenho (`"end"`, que desce sozinha
   * quando falta largura) ou embaixo. Padrão: `"end"`.
   */
  legend?: "end" | "bottom" | false | undefined;
  /**
   * O que a legenda mostra ao lado de cada nome: a participação (`"percent"`),
   * o valor (`"value"`) ou nada (`false`). Padrão: `"percent"`.
   */
  legendValues?: "percent" | "value" | false | undefined;
  /** O cabeçalho da coluna de valores na tabela de dados. Padrão: "Valor". */
  valueLabel?: string | undefined;
  /** O cabeçalho da coluna de categorias na tabela de dados. Padrão: "Categoria". */
  categoryLabel?: string | undefined;
  /** Carregando: um esqueleto no lugar do desenho, numa região que anuncia. */
  loading?: boolean | undefined;
  /** O que mostrar sem itens ou sem nenhum valor acima de zero. Padrão: o texto do kit. */
  empty?: ReactNode;
  /** Mostra a tabela de dados abaixo do desenho; sem ela, a tabela é só do leitor de tela. */
  showTable?: boolean | undefined;
  /** Chamado ao clicar numa fatia, ou com Enter nela pelo teclado. */
  onItemClick?: ((item: T) => void) | undefined;
  /** O destino da fatia: clicar (ou Enter) segue o link do `KitProvider`. */
  itemHref?: ((item: T) => string | undefined) | undefined;
  /** O desenho aparece com a entrada do kit (uma vez). Padrão: `true`. */
  animate?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`donutChartParts`). */
  classNames?: ClassNames<DonutChartPart> | undefined;
  /**
   * Conteúdo das partes: `tooltip` recebe `{ item, label, rows }`; `legend`,
   * `{ entries }`; e `center`, `{ total, text }`. Todos recebem o padrão
   * (`renderDefault`).
   */
  slots?:
    | Slots<{
        tooltip: ChartTooltipSlotVars<T>;
        legend: ChartLegendSlotVars;
        center: DonutChartCenterSlotVars;
      }>
    | undefined;
}

/**
 * Gráfico de rosca (ou de pizza) para o painel: a participação de cada parte
 * num total (vendas por categoria, pedidos por canal). O total fica no miolo
 * e a legenda traz a porcentagem de cada fatia; dica no ponteiro e no teclado
 * (setas percorrem as fatias) e a tabela de dados equivalente para o leitor
 * de tela. Para comparar muitos itens ou valores próximos, prefira o
 * `BarChart`.
 *
 * @example
 * <DonutChart label="Vendas por categoria" items={[{ label: "Cafés", value: 48 }, { label: "Chás", value: 21 }]} />
 */
export function DonutChart<T = DonutChartItem>(allProps: DonutChartProps<T>) {
  const {
    label,
    items,
    getItemId,
    getItemLabel,
    getItemValue,
    getItemColor,
    type = "donut",
    size = 180,
    thickness: thicknessProp,
    centerValue,
    centerLabel,
    legend = "end",
    legendValues = "percent",
    format,
    currency,
    fractionDigits,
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
    ...rest
  } = useKitDefaults(
    "DonutChart",
    allProps as unknown as DonutChartProps<never>,
  ) as unknown as DonutChartProps<T>;
  const { messages } = useKit();
  const { formatNumber } = useFormat();
  const formatValue = useChartFormat({ format, currency, fractionDigits });
  if (typeof label !== "string" || label === "") {
    warnOnce(
      'DonutChart: sem `label`, o gráfico não tem nome para o leitor de tela. Passe o que ele mostra, como `label="Vendas por categoria"`.',
    );
  }
  const { slices, total } = donutSlices({
    items,
    getItemId,
    getItemLabel,
    getItemValue,
    getItemColor,
  });
  const isEmpty = slices.length === 0;
  const percent = (share: number) =>
    formatNumber("percent", share, { fractionDigits: share < 0.1 && share > 0 ? 1 : 0 }) ??
    `${Math.round(share * 100)}%`;
  const totalText = formatValue(total);

  return (
    <div
      {...rest}
      data-slot="donut-chart"
      data-type={type}
      data-loading={loading || undefined}
      data-empty={(!loading && isEmpty) || undefined}
      role="group"
      aria-label={label}
      className={cn("flex w-full min-w-0 flex-col gap-3", className)}
    >
      {loading ? (
        <ChartLoading height={size} label={label} />
      ) : isEmpty ? (
        <ChartEmpty slot="donut-chart" height={size} className={classNames?.empty}>
          {empty}
        </ChartEmpty>
      ) : (
        <DonutPlot
          label={label}
          slices={slices}
          total={total}
          type={type}
          size={size}
          thickness={thicknessProp}
          centerValue={centerValue}
          centerLabel={centerLabel}
          legend={legend}
          legendValues={legendValues}
          onItemClick={onItemClick}
          itemHref={itemHref}
          animate={animate}
          formatValue={formatValue}
          percent={percent}
          classNames={classNames}
          slots={slots}
        />
      )}
      {!loading && !isEmpty && (
        <ChartTable
          slot="donut-chart"
          caption={label}
          columns={[
            categoryLabel ?? messages.chartCategory,
            valueLabel ?? messages.chartValue,
            messages.chartShare,
          ]}
          rows={slices.map((slice) => ({
            key: slice.id,
            cells: [slice.label, formatValue(slice.value), percent(slice.share)],
          }))}
          footer={[messages.chartTotal, totalText, percent(1)]}
          visible={showTable}
          className={classNames?.table}
        />
      )}
    </div>
  );
}
