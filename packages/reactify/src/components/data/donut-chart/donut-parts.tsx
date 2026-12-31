import { useRef, useState, type CSSProperties, type ReactNode } from "react";

import {
  ChartLegend,
  ChartTooltip,
  ChartTooltipBody,
  chartColor,
  finite,
  useChartActive,
} from "../chart/chart-shared";
import { arcPath } from "../../../lib/chart-scale";
import { hasContent, renderSlot } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import type { DonutChartItem, DonutChartProps } from "./donut-chart";

// As fatias, o miolo, a dica e a legenda do `DonutChart`. Interno.

export interface Slice<T> {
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

type SliceSource<T> = Pick<
  DonutChartProps<T>,
  "items" | "getItemId" | "getItemLabel" | "getItemValue" | "getItemColor"
>;

/** As fatias a partir dos itens: só o valor acima de zero entra, com o ângulo de cada uma. */
export function donutSlices<T>({
  items,
  getItemId,
  getItemLabel,
  getItemValue,
  getItemColor,
}: SliceSource<T>): { slices: Slice<T>[]; total: number } {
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
  return { slices, total };
}

type DonutParts<T> = NonNullable<DonutChartProps<T>["classNames"]>;
type DonutSlots<T> = NonNullable<DonutChartProps<T>["slots"]>;

interface DonutCenterProps<T> {
  total: number;
  totalText: string;
  centerValue: ReactNode;
  centerLabel: ReactNode;
  /** A distância da borda do desenho até o furo. */
  inset: number;
  classNames: DonutParts<T> | undefined;
  slot: DonutSlots<T>["center"];
}

// O miolo da rosca: o total (ou o `centerValue`) e o rótulo dele. `null` tira a linha.
function DonutCenter<T>({
  total,
  totalText,
  centerValue,
  centerLabel,
  inset,
  classNames,
  slot,
}: DonutCenterProps<T>) {
  const { messages } = useKit();
  const showCenterValue = centerValue !== null;
  const showCenterLabel = centerLabel !== null;
  const centerValueText = hasContent(centerValue) ? centerValue : totalText;
  const centerLabelText = hasContent(centerLabel) ? centerLabel : messages.chartTotal;
  if (!showCenterValue && !showCenterLabel) return null;
  return renderSlot(slot, { total, text: totalText }, () => (
    <div
      data-slot="donut-chart-center"
      className={cn(
        // A caixa é o furo da rosca e serve de contêiner: o texto
        // encolhe para caber nele (`cqi`), em vez de cortar.
        "pointer-events-none absolute @container flex flex-col items-center justify-center text-center leading-tight",
        classNames?.center,
      )}
      style={{ inset }}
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
  ));
}

interface DonutTooltipProps<T> {
  slice: Slice<T>;
  /** O raio do meio do anel, onde a dica se prende. */
  reach: number;
  size: number;
  value: string;
  share: string;
  className: string | undefined;
  slot: DonutSlots<T>["tooltip"];
}

// A dica da fatia ativa, presa ao meio do arco dela.
function DonutTooltip<T>({
  slice,
  reach,
  size,
  value,
  share,
  className,
  slot,
}: DonutTooltipProps<T>) {
  const center = size / 2;
  const middle = (((slice.start + slice.end) / 2 - 90) * Math.PI) / 180;
  const rows = [{ key: slice.id, label: share, color: slice.color, value }];
  return (
    <ChartTooltip
      slot="donut-chart"
      anchor={{ x: center + reach * Math.cos(middle), y: center + reach * Math.sin(middle) }}
      width={size}
      className={cn("max-w-none whitespace-nowrap", className)}
    >
      {renderSlot(slot, { item: slice.item, label: slice.label, rows }, () => (
        <ChartTooltipBody title={slice.label} rows={rows} />
      ))}
    </ChartTooltip>
  );
}

interface DonutSlicePathsProps<T> {
  slices: readonly Slice<T>[];
  /** A fatia em destaque (ponteiro, teclado ou legenda). */
  highlighted: number | null;
  center: number;
  radius: number;
  inner: number;
  /** O vão entre as fatias, em graus. */
  gap: number;
  onEnter: (index: number) => void;
  className: string | undefined;
}

// As fatias: a em destaque cresce para fora e as outras esmaecem.
function DonutSlicePaths<T>({
  slices,
  highlighted,
  center,
  radius,
  inner,
  gap,
  onEnter,
  className,
}: DonutSlicePathsProps<T>) {
  return (
    <>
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
            onPointerEnter={() => onEnter(index)}
            className={cn(
              "transition-opacity duration-(--duration-fast) ease-enter",
              highlighted !== null && !isActive && "opacity-50",
              className,
            )}
          />
        );
      })}
    </>
  );
}

type DonutPlotProps<T> = Pick<
  DonutChartProps<T>,
  "label" | "centerValue" | "centerLabel" | "onItemClick" | "itemHref" | "classNames" | "slots"
> & {
  slices: Slice<T>[];
  total: number;
  type: "donut" | "pie";
  size: number;
  thickness: number | undefined;
  legend: "end" | "bottom" | false;
  legendValues: "percent" | "value" | false;
  animate: boolean;
  formatValue: (value: number) => string;
  percent: (share: number) => string;
};

/** O desenho da rosca com o miolo, a dica e o link da fatia ativa, e a legenda ao lado. */
export function DonutPlot<T>({
  label,
  slices,
  total,
  type,
  size,
  thickness: thicknessProp,
  centerValue,
  centerLabel,
  legend,
  legendValues,
  onItemClick,
  itemHref,
  animate,
  formatValue,
  percent,
  classNames,
  slots,
}: DonutPlotProps<T>) {
  const { messages, linkRenderer: renderLink } = useKit();
  const linkHost = useRef<HTMLSpanElement>(null);
  const [hovered, setHovered] = useState<string | null>(null);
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
          <DonutSlicePaths
            slices={slices}
            highlighted={highlighted}
            center={center}
            radius={radius}
            inner={inner}
            gap={gap}
            onEnter={setActive}
            className={classNames?.slice}
          />
        </svg>
        {type === "donut" && (
          <DonutCenter
            total={total}
            totalText={totalText}
            centerValue={centerValue}
            centerLabel={centerLabel}
            inset={ring + GROW + 8}
            classNames={classNames}
            slot={slots?.center}
          />
        )}
        {activeSlice && active !== null && (
          <DonutTooltip
            slice={activeSlice}
            // No meio do arco da fatia, a dica sai para o lado de fora do desenho.
            reach={(radius + inner) / 2}
            size={size}
            value={formatValue(activeSlice.value)}
            share={percent(activeSlice.share)}
            className={classNames?.tooltip}
            slot={slots?.tooltip}
          />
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
  );
}
