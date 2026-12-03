import type { CSSProperties } from "react";
import { Progress as ProgressRoot } from "@base-ui/react/progress";

import {
  ProgressIndicator,
  ProgressLabel,
  ProgressTrack,
  ProgressValue,
} from "../../../primitives/progress";
import { progressToneTokens } from "../../../foundations/progress-colors";
import { isKitTone, type KitColor } from "../../../foundations/vocabulary";
import type { ClassNames } from "../../../lib/customization";
import { cn } from "../../../lib/utils";
import { useKitDefaults } from "../../../lib/kit-defaults";

export type ProgressVariant = "linear" | "circular";

export interface ProgressProps {
  /** O que está andando ("Importando pedidos"); é o nome acessível. */
  label: string;
  /**
   * 0 a 100. Ausente = indeterminado (não sabemos quanto falta): um traço
   * percorre a barra, ou um arco gira no anel; no movimento reduzido, a barra
   * ou o anel fica cheio e esmaecido, parado.
   */
  value?: number;
  /** `linear` (padrão) é a barra; `circular`, o anel. */
  variant?: ProgressVariant;
  /** Mostra a porcentagem: ao lado do rótulo na barra, no centro do anel. */
  showValue?: boolean;
  /**
   * Rótulo só para leitor de tela, quando o lugar já diz o que carrega (a
   * barra sob o cabeçalho da `DataTable`, a do arquivo no `FileField`).
   */
  hideLabel?: boolean;
  /**
   * Cor do traço: um tom do kit ou uma cor CSS livre. Padrão `progress`, o
   * azul de andamento (o vermelho da marca fica só no botão principal). Todo
   * tom passa 3:1 contra o trilho e as superfícies (`warning` usa a cor de
   * texto do tom, mais escura que o amarelo sólido). Com cor livre, o
   * contraste fica com quem passa a cor.
   */
  color?: KitColor;
  /**
   * Classes do root. No anel, o tamanho vem de `--progress-size` (padrão
   * 56px, `--spacing(14)`): defina-a aqui (`[--progress-size:--spacing(10)]`)
   * ou num ancestral. Abaixo de 56px, prefira `showValue={false}`: "100%" não
   * cabe dentro do anel.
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
        data-slot="progress-ring-indicator"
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
 * Progresso de uma tarefa longa: barra (`linear`) ou anel (`circular`), com
 * ou sem valor conhecido. O rótulo é o nome acessível (visível, ou só para
 * leitor de tela com `hideLabel`); `aria-valuenow` acompanha o valor.
 *
 * `variant` e `color` aceitam padrão pelo `KitProvider` e pelo `KitDefaults`
 * (chave `Progress`).
 *
 * Partes (`progressParts`): `label`, `track`, `indicator` e `value`.
 * `className` é a raiz; `className` e `classNames` somam aos dos padrões.
 */
export function Progress(allProps: ProgressProps) {
  const {
    label,
    value,
    variant = "linear",
    showValue = true,
    hideLabel = false,
    color = "progress",
    className,
    classNames,
  } = useKitDefaults("Progress", allProps);
  const current = value ?? null;
  const valueShown = showValue && current !== null;

  if (variant === "circular") {
    return (
      <ProgressRoot.Root
        value={current}
        data-slot="progress"
        style={strokeStyle(color)}
        className={cn("inline-flex items-center gap-2", className)}
      >
        <span className="relative inline-flex size-[var(--progress-size,--spacing(14))] shrink-0 items-center justify-center">
          <Ring value={current} classNames={classNames} />
          {valueShown && (
            <ProgressValue
              className={cn(
                "absolute inset-0 m-0 flex items-center justify-center text-caption tracking-normal text-foreground",
                classNames?.value,
              )}
            />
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
      value={current}
      data-slot="progress"
      style={strokeStyle(color)}
      className={cn("flex flex-wrap gap-3", className)}
    >
      <ProgressLabel className={cn("text-ui", hideLabel && "sr-only", classNames?.label)}>
        {label}
      </ProgressLabel>
      {valueShown && <ProgressValue className={cn("text-ui", classNames?.value)} />}
      <ProgressTrack className={classNames?.track}>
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
