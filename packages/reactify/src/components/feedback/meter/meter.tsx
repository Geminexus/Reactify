import { useId, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";

import { progressToneTokens } from "../../../foundations/progress-colors";
import { isKitTone, type KitColor } from "../../../foundations/vocabulary";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { textOf } from "../../../lib/item-text";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useFormat } from "../../../lib/use-format";
import { cn } from "../../../lib/utils";

/** A forma do medidor: `linear` é a barra; `gauge`, o arco de meia volta. */
export type MeterType = "linear" | "gauge";

/**
 * Tamanho: `sm`, `md` (padrão) e `lg`, ou um número em px. Na barra é a
 * altura do trilho (sm 4, md 8, lg 12); no arco, a largura (sm 96, md 144,
 * lg 192).
 */
export type MeterSize = "sm" | "md" | "lg" | number;

/** Uma faixa do medidor: a cor que vale do valor `from` em diante. */
export interface MeterThreshold {
  /** O valor em que a faixa começa (na escala de `min` a `max`). */
  from: number;
  /** A cor do traço nessa faixa: um tom do kit ou uma cor CSS. */
  color: KitColor;
}

/** As partes do `Meter` que aceitam classe em `classNames`. */
export const meterParts = ["label", "track", "indicator", "value"] as const;
export type MeterPart = (typeof meterParts)[number];

/** Os atributos `data-*` estáveis do `Meter`. */
export const meterStates = [
  {
    part: "root",
    attr: "data-type",
    values: ["linear", "gauge"],
    when: "A forma em vigor (`type`): barra ou arco.",
  },
  {
    part: "root",
    attr: "data-threshold",
    when: "A faixa em vigor: a posição dela em `thresholds` (`0`, `1`…). Ausente sem faixas.",
  },
] as const satisfies readonly StateAttribute<MeterPart | "root">[];

export interface MeterProps
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className" | "defaultValue">,
    KitCommonProps {
  /**
   * O que está sendo medido ("Armazenamento usado"); é o nome acessível.
   * Aceita um nó (com ênfase, selo); então passe `textValue`.
   */
  label: ReactNode;
  /** O texto do `label` quando ele não é texto; o nome acessível do medidor. */
  textValue?: string | undefined;
  /** A medida, de `min` a `max`. Fora do intervalo, é limitada (com aviso em dev). */
  value: number;
  /** O começo da escala. Padrão: 0. */
  min?: number | undefined;
  /** O fim da escala. Padrão: 100. */
  max?: number | undefined;
  /**
   * Texto do valor, mostrado e anunciado (`aria-valuetext`): `(38, 50) => "38
   * de 50 GB"`. Sem ele, o valor é a porcentagem da escala.
   */
  formatValue?: ((value: number, max: number) => string) | undefined;
  /** `linear` (padrão) é a barra; `gauge`, o arco de meia volta com o valor no meio. */
  type?: MeterType | undefined;
  /** Tamanho: `sm`, `md` (padrão), `lg` ou um número em px. Ver `MeterSize`. */
  size?: MeterSize | undefined;
  /**
   * A cor do traço sem faixas: um tom do kit ou uma cor CSS. Padrão
   * `primary`.
   */
  color?: KitColor | undefined;
  /**
   * As faixas da escala, em ordem crescente de `from`: a cor do traço é a da
   * última faixa que o valor alcançou, e o trilho ganha uma marca em cada
   * divisa. Um uso de disco verde até 70, amarelo até 90 e vermelho acima:
   * `[{ from: 0, color: "success" }, { from: 70, color: "warning" }, { from: 90, color: "danger" }]`.
   * A cor sozinha não diz o estado: o texto do valor ou o rótulo deve dizer.
   */
  thresholds?: readonly MeterThreshold[] | undefined;
  /** Mostra o texto do valor. Padrão: `true`. */
  showValue?: boolean | undefined;
  /** Rótulo só para leitor de tela, quando o lugar já diz o que é medido. */
  hideLabel?: boolean | undefined;
  /**
   * No arco, o conteúdo do centro no lugar do texto do valor (o número
   * grande com a unidade pequena, um ícone). O leitor de tela segue ouvindo
   * o texto do valor.
   */
  children?: ReactNode;
  /** Classes da raiz; vencem as do kit no merge. */
  className?: string | undefined;
  /** Classes por parte (`meterParts`). */
  classNames?: ClassNames<MeterPart> | undefined;
}

const trackPixels = { sm: 4, md: 8, lg: 12 } as const;
const gaugePixels = { sm: 96, md: 144, lg: 192 } as const;
// O texto do centro acompanha o tamanho do arco.
const gaugeValueClass = { sm: "text-ui font-semibold", md: "text-title", lg: "text-heading" };

// O traço e a cor andam com a duração base; no movimento reduzido, troca direto.
const valueTransition = "duration-(--duration-base) ease-enter motion-reduce:transition-none";

// Arco: meia volta com centro em (50, 50), raio 44 e traço 8. `pathLength=100`
// faz o deslocamento do traço ser a própria porcentagem que falta.
const ARC = { radius: 44, stroke: 8, path: "M 6 50 A 44 44 0 0 1 94 50" } as const;

function toneColor(color: KitColor): string {
  return isKitTone(color) ? `var(--${progressToneTokens[color]})` : color;
}

/** A posição da faixa em vigor: a última cujo `from` o valor alcançou. */
function activeThreshold(value: number, thresholds: readonly MeterThreshold[]): number {
  let active = -1;
  thresholds.forEach((threshold, index) => {
    if (value >= threshold.from) active = index;
  });
  return active;
}

function Arc({
  percent,
  marks,
  classNames,
}: {
  percent: number;
  marks: readonly number[];
  classNames: ClassNames<MeterPart> | undefined;
}) {
  return (
    // No RTL o arco enche da direita para a esquerda.
    <svg
      viewBox="0 0 100 55"
      className="block w-full rtl:-scale-x-100"
      aria-hidden
      focusable="false"
    >
      <path
        d={ARC.path}
        fill="none"
        strokeWidth={ARC.stroke}
        strokeLinecap="round"
        data-slot="meter-track"
        className={cn("stroke-border", classNames?.track)}
      />
      <path
        d={ARC.path}
        fill="none"
        strokeWidth={ARC.stroke}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={100}
        strokeDashoffset={100 - percent}
        data-slot="meter-indicator"
        className={cn(
          "stroke-(--meter-color) transition-[stroke-dashoffset,stroke,opacity]",
          valueTransition,
          // Com o valor no começo da escala, a ponta redonda sobraria como um ponto.
          percent === 0 && "opacity-0",
          classNames?.indicator,
        )}
      />
      {marks.map((mark) => {
        // A divisa corta o traço no ângulo da faixa, na cor da superfície.
        const angle = (Math.PI * mark) / 100;
        const point = (radius: number) =>
          `${(50 - radius * Math.cos(angle)).toFixed(2)} ${(50 - radius * Math.sin(angle)).toFixed(2)}`;
        return (
          <path
            key={mark}
            d={`M ${point(ARC.radius - ARC.stroke / 2 - 0.5)} L ${point(ARC.radius + ARC.stroke / 2 + 0.5)}`}
            fill="none"
            strokeWidth={1.5}
            className="stroke-surface"
          />
        );
      })}
    </svg>
  );
}

/**
 * O medidor: quanto de uma escala conhecida está ocupado agora (uso de disco,
 * limite do plano, nota, estoque), em barra ou em arco. É uma medida, não um
 * andamento: para a tarefa que avança até terminar, use o `Progress`. Com
 * `thresholds`, o traço muda de cor por faixa e o trilho marca as divisas.
 *
 * `type`, `size` e `color` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `Meter`).
 *
 * @example
 * <Meter label="Armazenamento usado" value={72} />
 * <Meter type="gauge" label="Nota média" value={4.2} max={5} formatValue={(value, max) => `${value} de ${max}`} />
 */
export function Meter(allProps: MeterProps) {
  const { formatNumber } = useFormat();
  const {
    label,
    textValue,
    value: valueProp,
    min = 0,
    max = 100,
    formatValue,
    type = "linear",
    size = "md",
    color = "primary",
    thresholds,
    showValue = true,
    hideLabel = false,
    children,
    className,
    classNames,
    style: styleProp,
    ...rest
  } = useKitDefaults("Meter", allProps);
  const labelId = useId();
  const name = textOf(label, textValue, "Meter");
  if (!(max > min)) {
    warnOnce(
      `Meter: \`max\` (${max}) precisa ser maior que \`min\` (${min}); o medidor fica vazio. Corrija a escala.`,
    );
  }
  if (valueProp < min || valueProp > max) {
    warnOnce(
      `Meter: \`value\` (${valueProp}) está fora da escala de ${min} a ${max}; o valor foi limitado. Corrija o \`value\` ou a escala.`,
    );
  }
  const value = Math.min(max, Math.max(min, valueProp));
  const span = max - min;
  const toPercent = (point: number) =>
    span > 0 ? Math.min(100, Math.max(0, ((point - min) / span) * 100)) : 0;
  const percent = toPercent(value);
  const valueText = formatValue
    ? formatValue(value, max)
    : `${formatNumber("integer", Math.round(percent))}%`;
  const bands = thresholds ?? [];
  const active = activeThreshold(value, bands);
  const tint = toneColor(active >= 0 ? (bands[active] as MeterThreshold).color : color);
  // As divisas entre as faixas (a do começo da escala não desenha marca).
  const marks = bands.map((band) => toPercent(band.from)).filter((mark) => mark > 0 && mark < 100);
  const gauge = type === "gauge";
  const rootProps = {
    ...rest,
    role: "meter",
    "aria-valuemin": min,
    "aria-valuemax": max,
    "aria-valuenow": value,
    "aria-valuetext": valueText,
    "aria-labelledby": labelId,
    "data-slot": "meter",
    "data-type": type,
    "data-threshold": active >= 0 ? active : undefined,
  };
  const labelNode = (
    <span
      id={labelId}
      data-slot="meter-label"
      className={cn("min-w-0 text-ui text-pretty", hideLabel && "sr-only", classNames?.label)}
    >
      {name !== undefined && textOf(label, undefined, undefined) === undefined ? (
        <>
          <span aria-hidden>{label}</span>
          <span className="sr-only">{name}</span>
        </>
      ) : (
        label
      )}
    </span>
  );

  if (gauge) {
    const width = typeof size === "number" ? size : gaugePixels[size];
    const named = typeof size === "number" ? (size < 120 ? "sm" : size < 176 ? "md" : "lg") : size;
    return (
      <div
        {...rootProps}
        style={
          { "--meter-color": tint, "--meter-size": `${width}px`, ...styleProp } as CSSProperties
        }
        className={cn("inline-flex max-w-full flex-col items-center gap-1.5", className)}
      >
        <span className="relative block w-(--meter-size) max-w-full">
          <Arc percent={percent} marks={marks} classNames={classNames} />
          {(showValue || children != null) && (
            <span
              data-slot="meter-value"
              // O texto assenta na base do arco, no vão de dentro.
              className={cn(
                "absolute inset-x-0 bottom-0 flex items-end justify-center text-center text-foreground tabular-nums",
                gaugeValueClass[named],
                classNames?.value,
              )}
            >
              {children ?? valueText}
            </span>
          )}
        </span>
        {labelNode}
      </div>
    );
  }

  const height = typeof size === "number" ? size : trackPixels[size];
  return (
    <div
      {...rootProps}
      style={
        {
          "--meter-color": tint,
          "--meter-track-height": `${height}px`,
          ...styleProp,
        } as CSSProperties
      }
      className={cn("flex flex-wrap items-baseline justify-between gap-x-3 gap-y-1.5", className)}
    >
      {labelNode}
      {showValue && (
        <span
          data-slot="meter-value"
          className={cn("text-ui text-muted-foreground tabular-nums", classNames?.value)}
        >
          {valueText}
        </span>
      )}
      <span
        data-slot="meter-track"
        className={cn(
          "relative block h-(--meter-track-height) w-full basis-full overflow-hidden rounded-full bg-border",
          classNames?.track,
        )}
      >
        <span
          data-slot="meter-indicator"
          style={{ width: `${percent}%` }}
          className={cn(
            "block h-full rounded-full bg-(--meter-color) transition-[width,background-color]",
            valueTransition,
            classNames?.indicator,
          )}
        />
        {marks.map((mark) => (
          // A divisa da faixa: um corte fino no trilho, na cor da superfície.
          <span
            key={mark}
            aria-hidden
            style={{ insetInlineStart: `${mark}%` }}
            className="absolute inset-y-0 w-0.5 -translate-x-1/2 bg-surface rtl:translate-x-1/2"
          />
        ))}
      </span>
    </div>
  );
}
