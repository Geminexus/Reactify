import {
  useRef,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import {
  ChartEmpty,
  ChartLegend,
  ChartLoading,
  ChartTable,
  ChartTooltip,
  ChartTooltipBody,
  chartColor,
  finite,
  useChartActive,
  useChartFormat,
  type ChartFormatProps,
  type ChartItem,
  type ChartLegendSlotVars,
  type ChartTooltipSlotVars,
} from "../chart/chart-shared";
import type { KitColor } from "../../../foundations/vocabulary";
import { arcPath } from "../../../lib/chart-scale";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";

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

interface Slice<T> {
  id: string;
  label: string;
  item: T;
  value: number;
  color: string;
  share: number;
  start: number;
  end: number;
}

// A fatia ativa cresce 3px para fora: o desenho reserva esse respiro.
const GROW = 3;

/**
 * O tamanho do texto do miolo: o papel de texto do kit (`token`) ou, quando o
 * texto é longo para o furo, o que cabe na largura dele (em `cqi`, pela
 * largura média do caractere). Só o texto puro é medido; o nó fica no papel.
 */
function fitText(content: ReactNode, token: string, charWidth: number): CSSProperties {
  const chars =
    typeof content === "string" || typeof content === "number" ? String(content).length : 0;
  // 92% da largura: as linhas ficam um pouco acima e abaixo do meio do furo.
  const fit = chars > 0 ? `, ${(92 / (chars * charWidth)).toFixed(2)}cqi` : "";
  return { fontSize: `min(var(${token})${fit})` };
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
  const { messages, linkRenderer: renderLink } = useKit();
  const { formatNumber } = useFormat();
  const formatValue = useChartFormat({ format, currency, fractionDigits });
  const linkHost = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
  if (typeof label !== "string" || label === "") {
    warnOnce(
      'DonutChart: sem `label`, o gráfico não tem nome para o leitor de tela. Passe o que ele mostra, como `label="Vendas por categoria"`.',
    );
  }

  // Só o valor acima de zero vira fatia: a rosca mostra partes de um todo.
  const valued = items.flatMap((item, index) => {
    const own = item as Partial<DonutChartItem>;
    const value = finite(getItemValue ? getItemValue(item) : own.value);
    if (value !== null && value < 0) {
      warnOnce(
        "DonutChart: valor negativo não tem fatia e foi ignorado; a rosca mostra partes de um total. Para valores com sinal, use o `BarChart`.",
      );
    }
    if (value === null || value <= 0) return [];
    const text = getItemLabel?.(item) ?? own.label ?? String(index + 1);
    return [
      {
        id: getItemId?.(item) ?? own.id ?? `${text}-${index}`,
        label: text,
        item,
        value,
        color: chartColor(getItemColor?.(item, index) ?? own.color, index),
      },
    ];
  });
  const total = valued.reduce((sum, entry) => sum + entry.value, 0);
  let angle = 0;
  const slices: Slice<T>[] = valued.map((entry) => {
    const share = entry.value / total;
    const start = angle;
    angle += share * 360;
    return { ...entry, share, start, end: angle };
  });
  const isEmpty = slices.length === 0;
  const percent = (share: number) =>
    formatNumber("percent", share, { fractionDigits: share < 0.1 && share > 0 ? 1 : 0 }) ??
    `${Math.round(share * 100)}%`;
  const clickable = onItemClick !== undefined || itemHref !== undefined;
  const activate = (index: number) => {
    const slice = slices[index];
    if (!slice) return;
    onItemClick?.(slice.item);
    linkHost.current?.querySelector("a")?.click();
  };
  const { active, setActive, plotProps } = useChartActive({
    count: slices.length,
    describe: (index) =>
      `${slices[index].label}: ${formatValue(slices[index].value)} (${percent(slices[index].share)})`,
    onActivate: clickable ? activate : undefined,
  });
  // A fatia em destaque: a do ponteiro ou do teclado, senão a da legenda.
  const legendIndex = hovered === null ? -1 : slices.findIndex((slice) => slice.id === hovered);
  const highlighted = active ?? (legendIndex >= 0 ? legendIndex : null);
  const activeSlice = active === null ? undefined : slices[active];
  const activeHref = activeSlice ? itemHref?.(activeSlice.item) : undefined;

  const radius = size / 2 - GROW;
  const ring = Math.min(radius, thicknessProp ?? Math.round(size * 0.15));
  const inner = type === "pie" ? 0 : radius - ring;
  // O vão entre as fatias, em graus; uma fatia só fecha o anel inteiro.
  const gap = slices.length > 1 ? 1.5 : 0;
  const center = size / 2;
  const totalText = formatValue(total);
  const showCenterValue = centerValue !== null;
  const showCenterLabel = centerLabel !== null;
  const centerValueText = hasContent(centerValue) ? centerValue : totalText;
  const centerLabelText = hasContent(centerLabel) ? centerLabel : messages.chartTotal;

  const legendNode =
    legend === false ? null : (
      <ChartLegend
        slot="donut-chart"
        layout={legend === "end" ? "column" : "row"}
        entries={slices.map((slice) => ({
          key: slice.id,
          label: slice.label,
          color: slice.color,
          detail:
            legendValues === "percent"
              ? percent(slice.share)
              : legendValues === "value"
                ? formatValue(slice.value)
                : undefined,
        }))}
        onHover={setHovered}
        className={cn(legend === "end" && "min-w-40 flex-1", classNames?.legend)}
        itemClassName={classNames?.legendItem}
        slotContent={slots?.legend}
      />
    );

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
        <div
          className={cn(
            "flex min-w-0 gap-x-6 gap-y-4",
            legend === "end" ? "flex-wrap items-center" : "flex-col items-center",
          )}
        >
          <div
            data-slot="donut-chart-plot"
            role="img"
            aria-label={`${label}. ${messages.chartKeyboardHint}`}
            {...plotProps}
            onClick={clickable ? () => active !== null && activate(active) : undefined}
            className={cn(
              "relative mx-auto shrink-0 rounded-full focus-visible:focus-outline",
              clickable && active !== null && "cursor-pointer",
              classNames?.plot,
            )}
            style={{ width: size, height: size, maxWidth: "100%" }}
          >
            <svg
              aria-hidden
              focusable="false"
              viewBox={`0 0 ${size} ${size}`}
              className={cn("block size-full overflow-visible", animate && "motion-fade-in")}
            >
              {slices.map((slice, index) => {
                const isActive = index === highlighted;
                return (
                  <path
                    key={slice.id}
                    data-slot="donut-chart-slice"
                    data-active={isActive || undefined}
                    d={arcPath(
                      center,
                      center,
                      radius + (isActive ? GROW : 0),
                      inner,
                      slice.start + gap / 2,
                      slice.end - gap / 2,
                    )}
                    fill={slice.color}
                    onPointerEnter={() => setActive(index)}
                    className={cn(
                      "transition-opacity duration-(--duration-fast) ease-enter",
                      highlighted !== null && !isActive && "opacity-50",
                      classNames?.slice,
                    )}
                  />
                );
              })}
            </svg>
            {type === "donut" &&
              (showCenterValue || showCenterLabel) &&
              renderSlot(slots?.center, { total, text: totalText }, () => (
                <div
                  data-slot="donut-chart-center"
                  className={cn(
                    // A caixa é o furo da rosca e serve de contêiner: o texto
                    // encolhe para caber nele (`cqi`), em vez de cortar.
                    "pointer-events-none absolute @container flex flex-col items-center justify-center text-center leading-tight",
                    classNames?.center,
                  )}
                  style={{ inset: ring + GROW + 8 }}
                >
                  {showCenterValue && (
                    <span
                      data-slot="donut-chart-center-value"
                      className={cn(
                        "max-w-full font-semibold whitespace-nowrap text-foreground tabular-nums",
                        classNames?.centerValue,
                      )}
                      style={fitText(centerValueText, "--text-title", 0.62)}
                    >
                      {centerValueText}
                    </span>
                  )}
                  {showCenterLabel && (
                    <span
                      data-slot="donut-chart-center-label"
                      className={cn(
                        "max-w-full whitespace-nowrap text-muted-foreground",
                        classNames?.centerLabel,
                      )}
                      style={fitText(centerLabelText, "--text-meta", 0.56)}
                    >
                      {centerLabelText}
                    </span>
                  )}
                </div>
              ))}
            {activeSlice && active !== null && (
              <ChartTooltip
                slot="donut-chart"
                // No meio do arco da fatia, a dica sai para o lado de fora do desenho.
                anchor={(() => {
                  const middle = (((activeSlice.start + activeSlice.end) / 2 - 90) * Math.PI) / 180;
                  const reach = (radius + inner) / 2;
                  return {
                    x: center + reach * Math.cos(middle),
                    y: center + reach * Math.sin(middle),
                  };
                })()}
                width={size}
                className={cn("max-w-none whitespace-nowrap", classNames?.tooltip)}
              >
                {renderSlot(
                  slots?.tooltip,
                  {
                    item: activeSlice.item,
                    label: activeSlice.label,
                    rows: [
                      {
                        key: activeSlice.id,
                        label: percent(activeSlice.share),
                        color: activeSlice.color,
                        value: formatValue(activeSlice.value),
                      },
                    ],
                  },
                  () => (
                    <ChartTooltipBody
                      title={activeSlice.label}
                      rows={[
                        {
                          key: activeSlice.id,
                          label: percent(activeSlice.share),
                          color: activeSlice.color,
                          value: formatValue(activeSlice.value),
                        },
                      ]}
                    />
                  ),
                )}
              </ChartTooltip>
            )}
            {/* O link da fatia ativa (`itemHref`): escondido, fora do Tab e da
                árvore de acessibilidade; Enter ou o clique na fatia o seguem. */}
            {activeSlice && activeHref !== undefined && (
              <span ref={linkHost} hidden onClick={(event) => event.stopPropagation()}>
                {renderLink(activeHref, activeSlice.label, { tabIndex: -1 })}
              </span>
            )}
          </div>
          {legendNode}
        </div>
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
