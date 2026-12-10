import type { ComponentPropsWithRef, CSSProperties, ReactNode } from "react";
import { Progress as ProgressRoot } from "@base-ui/react/progress";

import {
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "../../../primitives/progress";
import { progressToneTokens } from "../../../foundations/progress-colors";
import { isKitTone, type KitColor } from "../../../foundations/vocabulary";
import type { ClassNames, StateAttribute } from "../../../lib/customization";
import { cn } from "../../../lib/utils";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { textOf } from "../../../lib/item-text";

export type ProgressType = "linear" | "circular";

/**
 * Tamanho: `sm`, `md` (padrão) e `lg`, ou um número em px. No anel é o
 * diâmetro (sm 32, md 56, lg 80); na barra, a altura do trilho (sm 4, md 6,
 * lg 10). O traço do anel cresce junto com o diâmetro.
 */
export type ProgressSize = "sm" | "md" | "lg" | number;

// Diâmetro do anel e altura do trilho, em px, por tamanho nomeado.
const sizePixels = {
  sm: { ring: 32, track: 4 },
  md: { ring: 56, track: 6 },
  lg: { ring: 80, track: 10 },
} as const;

// Abaixo desse diâmetro a porcentagem não cabe dentro do anel.
const RING_VALUE_MIN = 56;

/**
 * As props do Progress. As nativas de `div` (`id`, `data-*`, eventos, `ref`)
 * chegam à raiz; o valor, o `role` e os `aria-value*` são do kit.
 */
export interface ProgressProps
  extends
    Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className" | "defaultValue">,
    KitCommonProps {
  /**
   * O que está andando ("Importando pedidos"); é o nome acessível. Sem ele, o
   * nome é `messages.loading` ("Carregando") e o rótulo fica oculto. Aceita um
   * nó (com ênfase, selo); então passe `textValue`, que dá o nome acessível.
   */
  label?: ReactNode;
  /** O texto do `label` quando ele não é texto; o nome acessível da barra. */
  textValue?: string;
  /**
   * De 0 a `max`. Ausente = indeterminado (não sabemos quanto falta): um traço
   * percorre a barra, ou um arco gira no anel; no movimento reduzido, a barra
   * ou o anel fica cheio e esmaecido, parado.
   */
  value?: number;
  /** Valor que fecha a tarefa (`value === max` é 100%). Padrão: 100. */
  max?: number;
  /**
   * Texto do valor, mostrado e anunciado (`aria-valuetext`): `(3, 18) => "3 de
   * 18 arquivos"`. Sem ele, o valor é a porcentagem de `value/max`.
   */
  formatValue?: (value: number, max: number) => string;
  /** Tamanho: `sm`, `md` (padrão), `lg` ou um número em px. Ver `ProgressSize`. */
  size?: ProgressSize;
  /** `linear` (padrão) é a barra; `circular`, o anel. */
  type?: ProgressType;
  /** Mostra a porcentagem: ao lado do rótulo na barra, no centro do anel. */
  showValue?: boolean;
  /**
   * Rótulo só para leitor de tela, quando o lugar já diz o que carrega (a
   * barra sob o cabeçalho da `DataTable`, a do arquivo no `FileField`).
   */
  hideLabel?: boolean;
  /**
   * Cor do traço: um tom do kit ou uma cor CSS livre. Padrão `progress`, o
   * índigo de andamento (a primária da marca fica só no botão principal). Todo
   * tom passa 3:1 contra o trilho e as superfícies (`warning` usa a cor de
   * texto do tom, mais escura que o amarelo sólido). Com cor livre, o
   * contraste fica com quem passa a cor.
   */
  color?: KitColor;
  /**
   * Classes do root. No anel, `--progress-size` sobrescreve o diâmetro que
   * `size` dá (`[--progress-size:--spacing(10)]`), na instância ou num
   * ancestral. Abaixo de 56px o valor fica oculto.
   */
  className?: string;
  /**
   * Classes por parte (`progressParts`): `label`, `track` (o trilho da barra
   * ou o círculo de fundo do anel), `indicator` (o traço de progresso) e
   * `value` (a porcentagem). No anel, a cor do traço vem de `stroke-*`.
   */
  classNames?: ClassNames<ProgressPart>;
}

/** As partes do Progress que aceitam classe em `classNames`. */
export const progressParts = ["label", "track", "indicator", "value"] as const;
export type ProgressPart = (typeof progressParts)[number];

/** Os `data-*` de estado do Progress (escritos pelo Base UI), para estilo por CSS. */
export const progressStates = [
  {
    part: ["root", "label", "track", "indicator", "value"],
    attr: "data-indeterminate",
    when: "Sem `value`: não se sabe quanto falta.",
  },
  {
    part: ["root", "label", "track", "indicator", "value"],
    attr: "data-progressing",
    when: "Com `value` abaixo de `max`.",
  },
  {
    part: ["root", "label", "track", "indicator", "value"],
    attr: "data-complete",
    when: "`value` chegou a `max`.",
  },
  {
    part: "root",
    attr: "data-type",
    values: ["linear", "circular"],
    when: "A forma em vigor (`type`): barra ou anel.",
  },
] as const satisfies readonly StateAttribute<ProgressPart>[];

// O tom vira o token de `progressToneTokens`, o mesmo que `contrast.test.ts`
// confere a 3:1 contra o trilho e as superfícies nos dois temas.
function strokeStyle(color: KitColor): CSSProperties & { "--progress-color": string } {
  return {
    "--progress-color": isKitTone(color) ? `var(--${progressToneTokens[color]})` : color,
  };
}

// A largura (barra) e o deslocamento do traço (anel) andam com a duração base;
// no movimento reduzido a duração vale 0 e o valor troca direto.
const valueTransition = "duration-(--duration-base) ease-enter";

// Anel: 44 unidades de lado, raio 20 e traço 4. `pathLength=100` faz o
// deslocamento do traço ser a própria porcentagem que falta.
const RING = { size: 44, radius: 20, stroke: 4 } as const;

function Ring({
  value,
  classNames,
}: {
  value: number | null;
  classNames?: ClassNames<ProgressPart>;
}) {
  const center = RING.size / 2;
  return (
    <svg
      viewBox={`0 0 ${RING.size} ${RING.size}`}
      className="size-full -rotate-90"
      aria-hidden
      focusable="false"
    >
      <circle
        cx={center}
        cy={center}
        r={RING.radius}
        fill="none"
        strokeWidth={RING.stroke}
        data-slot="progress-track"
        className={cn("stroke-border", classNames?.track)}
      />
      <circle
        cx={center}
        cy={center}
        r={RING.radius}
        fill="none"
        strokeWidth={RING.stroke}
        strokeLinecap="round"
        pathLength={100}
        strokeDasharray={100}
        strokeDashoffset={value === null ? undefined : 100 - Math.min(100, Math.max(0, value))}
        data-slot="progress-indicator"
        className={cn(
          "stroke-(--progress-color)",
          value === null
            ? "motion-indeterminate-ring"
            : `transition-[stroke-dashoffset] ${valueTransition}`,
          classNames?.indicator,
        )}
      />
    </svg>
  );
}

/**
 * O conteúdo do rótulo: texto vai como está; nó com `textValue` aparece para
 * a vista e o leitor de tela lê o `textValue` (o nome da barra sai do rótulo).
 */
function progressLabel(label: ReactNode, textValue: string | undefined): ReactNode {
  const text = textOf(label, textValue, "Progress");
  if (textOf(label, undefined, undefined) !== undefined || text === undefined) return label;
  return (
    <>
      <span aria-hidden>{label}</span>
      <span className="sr-only">{text}</span>
    </>
  );
}

/**
 * Progresso de uma tarefa longa: barra (`linear`) ou anel (`circular`), com
 * ou sem valor conhecido. O rótulo é o nome acessível (visível, ou só para
 * leitor de tela com `hideLabel`); `aria-valuenow` acompanha o valor.
 *
 * `type`, `size` e `color` aceitam padrão pelo `KitProvider` e pelo `KitDefaults`
 * (chave `Progress`).
 *
 * Partes (`progressParts`): `label`, `track`, `indicator` e `value`.
 * `className` é a raiz; `className` e `classNames` somam aos dos padrões.
 * As props nativas de `div` e a `ref` chegam à raiz; estados em `progressStates`.
 */
export function Progress(allProps: ProgressProps) {
  const { messages } = useKit();
  const { formatNumber } = useFormat();
  const {
    label: labelProp,
    textValue,
    value,
    max = 100,
    formatValue,
    size = "md",
    type = "linear",
    showValue: showValueProp,
    hideLabel: hideLabelProp,
    color = "progress",
    className,
    classNames,
    style: styleProp,
    ...rest
  } = useKitDefaults("Progress", allProps);
  const label = progressLabel(labelProp ?? messages.loading, textValue);
  const hideLabel = hideLabelProp ?? labelProp === undefined;
  if (value !== undefined && value > max) {
    warnOnce(
      `Progress: \`value\` (${value}) passa de \`max\` (${max}); o valor foi limitado a \`max\`. Corrija o \`value\`.`,
    );
  }
  const current = value === undefined ? null : Math.min(value, max);
  const ringPixels = typeof size === "number" ? size : sizePixels[size].ring;
  const trackPixels = typeof size === "number" ? size : sizePixels[size].track;
  const circular = type === "circular";
  const ringTooSmall = circular && ringPixels < RING_VALUE_MIN;
  if (ringTooSmall && showValueProp === true) {
    warnOnce(
      `Progress: o anel de ${ringPixels}px não comporta o valor; \`showValue\` foi ignorado. Use size de ${RING_VALUE_MIN}px ou mais, ou tire o \`showValue\`.`,
    );
  }
  const valueShown = (showValueProp ?? true) && current !== null && !ringTooSmall;
  // Com `formatValue` ou `max` diferente de 100, o texto sai daqui; senão, o do Base UI.
  const text = (shown: number | null): string | null => {
    if (shown === null) return null;
    if (formatValue) return formatValue(shown, max);
    return `${formatNumber("integer", Math.round((shown / max) * 100))}%`;
  };
  const customText = formatValue !== undefined || max !== 100;
  const rootProps = {
    ...rest,
    value: current,
    max,
    "data-slot": "progress",
    "data-type": type,
    // Indeterminado: sem texto próprio, fica o padrão do Base UI (nunca vazio).
    getAriaValueText:
      customText && current !== null
        ? (_: string, shown: number | null) => text(shown) ?? ""
        : undefined,
  };
  const valueChildren = customText
    ? (_: string | null, shown: number | null) => text(shown)
    : undefined;
  const style = {
    ...strokeStyle(color),
    "--progress-ring-default": `${ringPixels}px`,
    "--progress-track-height": `${trackPixels}px`,
    ...styleProp,
  };

  if (circular) {
    return (
      <ProgressRoot.Root
        {...rootProps}
        style={style}
        className={cn("inline-flex items-center gap-2", className)}
      >
        <span className="relative inline-flex size-(--progress-size,var(--progress-ring-default)) shrink-0 items-center justify-center">
          <Ring value={current} classNames={classNames} />
          {valueShown && (
            <ProgressValue
              className={cn(
                "absolute inset-0 m-0 flex items-center justify-center text-caption tracking-normal text-foreground",
                classNames?.value,
              )}
            >
              {valueChildren}
            </ProgressValue>
          )}
        </span>
        <ProgressLabel className={cn("text-ui", hideLabel && "sr-only", classNames?.label)}>
          {label}
        </ProgressLabel>
      </ProgressRoot.Root>
    );
  }

  return (
    <ProgressRoot.Root
      {...rootProps}
      style={style}
      className={cn("flex flex-wrap gap-3", className)}
    >
      <ProgressLabel className={cn("text-ui", hideLabel && "sr-only", classNames?.label)}>
        {label}
      </ProgressLabel>
      {valueShown && (
        <ProgressValue className={cn("text-ui", classNames?.value)}>{valueChildren}</ProgressValue>
      )}
      <ProgressTrack className={cn("h-(--progress-track-height)", classNames?.track)}>
        <ProgressIndicator
          className={cn(
            "bg-(--progress-color)",
            current !== null && `transition-[width] ${valueTransition}`,
            classNames?.indicator,
          )}
        />
      </ProgressTrack>
    </ProgressRoot.Root>
  );
}
