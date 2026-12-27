import { useId, type ComponentPropsWithRef, type CSSProperties } from "react";

import { progressToneTokens } from "../../../foundations/progress-colors";
import { isKitTone, type KitColor } from "../../../foundations/vocabulary";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useFormat } from "../../../lib/use-format";
import type { NumberFormat } from "../../../lib/format";
import { cn } from "../../../lib/utils";

/** As partes do `Sparkline` que aceitam classe em `classNames`. */
export const sparklineParts = ["chart", "line", "area", "bar", "dot"] as const;
export type SparklinePart = (typeof sparklineParts)[number];

/** Os atributos `data-*` estáveis do `Sparkline`. */
export const sparklineStates = [
  {
    part: "root",
    attr: "data-type",
    values: ["line", "area", "bar"],
    when: "O desenho em vigor (`type`).",
  },
  {
    part: "root",
    attr: "data-trend",
    values: ["up", "down", "flat"],
    when: "O último valor comparado ao primeiro.",
  },
  { part: "root", attr: "data-empty", when: "Menos de dois valores: não há o que desenhar." },
] as const satisfies readonly StateAttribute<SparklinePart | "root">[];

export interface SparklineProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className">, KitCommonProps {
  /** A série, do mais antigo ao mais novo. Valor que não é número finito é pulado. */
  data: readonly number[];
  /**
   * O que a série mede ("Pedidos nos últimos 7 dias"): o nome que o leitor de
   * tela ouve, seguido do resumo (primeiro, último, mínimo e máximo). Sem
   * ele, o gráfico é decorativo (`aria-hidden`): use quando o número ao lado
   * já diz tudo.
   */
  label?: string | undefined;
  /** O desenho: linha, linha com área preenchida ou barras. Padrão: `"line"`. */
  type?: "line" | "area" | "bar" | undefined;
  /** Um tom do kit ou uma cor CSS. Padrão: `"primary"`. */
  color?: KitColor | undefined;
  /** Linha arredondada entre os pontos (`true`) ou reta. Padrão: `true`. */
  smooth?: boolean | undefined;
  /** A altura, em px. A largura é a do contêiner. Padrão: 32. */
  height?: number | undefined;
  /** O piso do eixo. Padrão: o menor valor da série (nas barras, o menor entre ele e 0). */
  min?: number | undefined;
  /** O teto do eixo. Padrão: o maior valor da série. */
  max?: number | undefined;
  /** Marca o último ponto com um disco (linha e área). Padrão: `false`. */
  showLast?: boolean | undefined;
  /** O formato dos números no resumo lido. Padrão: `"decimal"`. */
  format?: NumberFormat | undefined;
  /** A linha se desenha ao aparecer (320 ms, uma vez). Padrão: `true`. */
  animate?: boolean | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`sparklineParts`). */
  classNames?: ClassNames<SparklinePart> | undefined;
}

// O desenho usa uma caixa de 100 × 100 esticada até o tamanho da peça
// (`preserveAspectRatio="none"`); o traço não estica (`non-scaling-stroke`).
const BOX = 100;

interface Point {
  x: number;
  y: number;
}

/** Curva suave pelos pontos, sem passar do valor (Catmull-Rom com tensão baixa, em Bézier). */
function smoothPath(points: readonly Point[]): string {
  let path = `M${points[0].x},${points[0].y}`;
  for (let index = 0; index < points.length - 1; index += 1) {
    const previous = points[Math.max(0, index - 1)];
    const current = points[index];
    const next = points[index + 1];
    const after = points[Math.min(points.length - 1, index + 2)];
    const tension = 1 / 6;
    const c1x = current.x + (next.x - previous.x) * tension;
    const c2x = next.x - (after.x - current.x) * tension;
    // O controle fica entre os dois pontos na vertical: a curva não ultrapassa
    // o pico nem o vale (o gráfico não inventa valor).
    const low = Math.min(current.y, next.y);
    const high = Math.max(current.y, next.y);
    const c1y = Math.min(high, Math.max(low, current.y + (next.y - previous.y) * tension));
    const c2y = Math.min(high, Math.max(low, next.y - (after.y - current.y) * tension));
    path += ` C${c1x},${c1y} ${c2x},${c2y} ${next.x},${next.y}`;
  }
  return path;
}

function straightPath(points: readonly Point[]): string {
  return points.map((point, index) => `${index === 0 ? "M" : "L"}${point.x},${point.y}`).join(" ");
}

/**
 * Gráfico pequeno, sem eixos, para mostrar a tendência de um número: ao lado
 * de uma métrica, numa célula de tabela, num cartão. Linha, área ou barras,
 * na largura do contêiner. Com `label`, é uma imagem com o resumo da série
 * para o leitor de tela; sem ele, é decorativa.
 *
 * @example
 * <Sparkline data={[12, 18, 14, 22, 19, 27, 31]} label="Pedidos nos últimos 7 dias" />
 */
export function Sparkline(props: SparklineProps) {
  const {
    data,
    label,
    type = "line",
    color = "primary",
    smooth = true,
    height = 32,
    min: minProp,
    max: maxProp,
    showLast = false,
    format = "decimal",
    animate = true,
    className,
    classNames,
    style,
    ...rest
  } = useKitDefaults("Sparkline", props);
  const { formatNumber } = useFormat();
  const gradientId = useId();
  const values = data.filter((value) => typeof value === "number" && Number.isFinite(value));
  if (values.length !== data.length) {
    warnOnce(
      "Sparkline: `data` tem valor que não é número finito; ele foi pulado. Filtre a série ou troque o valor ausente pelo anterior.",
    );
  }
  const drawable = values.length >= 2 || (type === "bar" && values.length >= 1);
  const lowest = Math.min(...values);
  const highest = Math.max(...values);
  const min = minProp ?? (type === "bar" ? Math.min(0, lowest) : lowest);
  const max = maxProp ?? highest;
  // Série toda igual: uma linha no meio, não no chão.
  const span = max - min || 1;
  const flat = max === min;
  // 6% de respiro em cima e embaixo, para o traço e o disco não cortarem.
  const pad = type === "bar" ? 0 : 6;
  const toY = (value: number) =>
    flat && type !== "bar"
      ? BOX / 2
      : pad + (1 - (Math.min(max, Math.max(min, value)) - min) / span) * (BOX - pad * 2);
  const points: Point[] = values.map((value, index) => ({
    x: values.length === 1 ? BOX / 2 : (index / (values.length - 1)) * BOX,
    y: toY(value),
  }));
  const first = values[0];
  const last = values[values.length - 1];
  const trend = !drawable || last === first ? "flat" : last > first ? "up" : "down";
  const text = (value: number) => formatNumber(format, value) ?? String(value);
  const summary =
    label === undefined
      ? undefined
      : drawable
        ? `${label}: ${text(first)} → ${text(last)} (${text(lowest)}–${text(highest)})`
        : label;
  const line =
    drawable && type !== "bar" ? (smooth ? smoothPath(points) : straightPath(points)) : "";
  const lastPoint = points[points.length - 1];
  const gap = 0.25;
  const barWidth = BOX / Math.max(1, values.length);
  return (
    <div
      {...rest}
      role={label === undefined ? undefined : "img"}
      aria-label={summary}
      aria-hidden={label === undefined ? true : undefined}
      data-slot="sparkline"
      data-type={type}
      data-trend={trend}
      data-empty={!drawable || undefined}
      className={cn("relative w-full min-w-8 text-(--sparkline-color)", className)}
      style={
        {
          ...style,
          height,
          "--sparkline-color": isKitTone(color) ? `var(--${progressToneTokens[color]})` : color,
        } as CSSProperties
      }
    >
      {drawable && (
        <svg
          data-slot="sparkline-chart"
          viewBox={`0 0 ${BOX} ${BOX}`}
          preserveAspectRatio="none"
          focusable="false"
          aria-hidden
          className={cn("block size-full overflow-visible", classNames?.chart)}
        >
          {type === "area" && (
            <>
              <defs>
                <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="currentColor" stopOpacity="0.28" />
                  <stop offset="100%" stopColor="currentColor" stopOpacity="0" />
                </linearGradient>
              </defs>
              <path
                data-slot="sparkline-area"
                d={`${line} L${BOX},${BOX} L0,${BOX} Z`}
                fill={`url(#${gradientId})`}
                className={cn(animate && "motion-fade-in", classNames?.area)}
              />
            </>
          )}
          {type === "bar" ? (
            values.map((value, index) => {
              const zero = toY(Math.max(min, Math.min(max, 0)));
              const y = toY(value);
              return (
                <rect
                  key={index}
                  data-slot="sparkline-bar"
                  x={index * barWidth + (barWidth * gap) / 2}
                  y={Math.min(y, zero)}
                  width={barWidth * (1 - gap)}
                  // A barra de valor zero ainda aparece, como um fio.
                  height={Math.max(2, Math.abs(zero - y))}
                  rx={1}
                  fill="currentColor"
                  // A última barra é a de agora: as outras recuam.
                  opacity={index === values.length - 1 ? 1 : 0.45}
                  className={classNames?.bar}
                />
              );
            })
          ) : (
            <path
              data-slot="sparkline-line"
              d={line}
              pathLength={1}
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
              className={cn(animate && "motion-draw", classNames?.line)}
            />
          )}
        </svg>
      )}
      {drawable && showLast && type !== "bar" && (
        <span
          data-slot="sparkline-dot"
          aria-hidden
          className={cn(
            "absolute size-2 -translate-1/2 rounded-full bg-current ring-2 ring-background",
            animate && "motion-fade-in",
            classNames?.dot,
          )}
          style={{ left: `${lastPoint.x}%`, top: `${lastPoint.y}%` }}
        />
      )}
    </div>
  );
}
