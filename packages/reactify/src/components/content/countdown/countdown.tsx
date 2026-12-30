import {
  useEffect,
  useRef,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import { surfaceProps, type KitColor } from "../../../foundations/vocabulary";
import { useAnnounce } from "../../../lib/announcer";
import { hasContent, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages/types";
import {
  countdownUnits,
  useCountdown,
  type CountdownState,
  type CountdownUnit,
} from "../../../lib/use-countdown";
import { cn } from "../../../lib/utils";

/**
 * As partes da `Countdown` que aceitam classe em `classNames`: `unit` (cada
 * unidade: a caixa, ou o par número e nome em linha), `value` (o número),
 * `label` (o nome da unidade) e `completed` (o conteúdo do fim). A raiz é o
 * `className`.
 */
export const countdownParts = ["unit", "value", "label", "completed"] as const;
export type CountdownPart = (typeof countdownParts)[number];

/** Os atributos `data-*` estáveis da `Countdown`. */
export const countdownStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["boxes", "inline"],
    when: "A forma em vigor (`layout`).",
  },
  { part: "root", attr: "data-size", values: ["sm", "md", "lg"], when: "O tamanho (`size`)." },
  {
    part: "root",
    attr: "data-variant",
    values: ["flat", "tonal", "outlined", "plain"],
    when: "A superfície das caixas (`variant`).",
  },
  { part: "root", attr: "data-done", when: "A contagem chegou a zero." },
  {
    part: "root",
    attr: "data-pending",
    when: "Ainda sem relógio: no servidor e antes de o navegador assumir a página.",
  },
  {
    part: "unit",
    attr: "data-unit",
    values: ["days", "hours", "minutes", "seconds"],
    when: "A unidade que a caixa mostra.",
  },
] as const satisfies readonly StateAttribute<CountdownPart | "root">[];

export interface CountdownProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "color" | "className">, KitCommonProps {
  /** A data em que a contagem termina: `Date`, timestamp em ms ou texto ISO 8601. */
  to: Date | number | string;
  /**
   * As unidades à vista. A maior absorve o resto: sem `days`, 2 dias viram
   * 48 horas; sem `seconds`, o minuto arredonda para cima. Padrão: dias,
   * horas, minutos e segundos.
   */
  units?: readonly CountdownUnit[] | undefined;
  /**
   * A forma: `boxes` (padrão) põe cada unidade numa caixa, com o nome
   * embaixo, para a chamada de uma promoção; `inline` escreve tudo numa
   * linha de texto ("2 d 03 h 15 min"), que herda o tamanho de onde está.
   */
  layout?: "boxes" | "inline" | undefined;
  /** O tamanho das caixas. Não vale no `inline`, que herda o do texto. Padrão: `"md"`. */
  size?: "sm" | "md" | "lg" | undefined;
  /**
   * A superfície das caixas: `tonal` (padrão), `flat`, `outlined` ou `plain`
   * (sem caixa, só o número e o nome). Não vale no `inline`.
   */
  variant?: "flat" | "tonal" | "outlined" | "plain" | undefined;
  /** Um tom do kit ou uma cor CSS. Padrão: `"neutral"`. */
  color?: KitColor | undefined;
  /**
   * O nome das unidades: por extenso (`long`: "minutos"), abreviado (`short`:
   * "min") ou mínimo (`narrow`: "d", "h"). Padrão: `"short"` nas caixas, que
   * assim cabem no celular, e `"narrow"` em linha.
   */
  length?: "long" | "short" | "narrow" | undefined;
  /**
   * O que aparece no lugar da contagem quando ela chega a zero ("Promoção
   * encerrada", um botão). Sem ele, a contagem fica parada em zero.
   */
  completed?: ReactNode;
  /**
   * Chamado uma vez quando a contagem chega a zero com a peça na tela. Não é
   * chamado se a data já tinha passado na montagem.
   */
  onComplete?: (() => void) | undefined;
  /**
   * Avisa o leitor de tela nos marcos (faltando 10 minutos, 1 minuto e no
   * fim), pela região viva do kit. A contagem em si nunca é lida a cada
   * segundo. Padrão: `true`.
   */
  announce?: boolean | undefined;
  /**
   * O instante de comparação, fixo: com ele a contagem não anda e já sai
   * pronta no servidor. Serve ao teste e à story.
   */
  now?: Date | number | undefined;
  /** Classes da raiz. */
  className?: string | undefined;
  /** Classes por parte (`countdownParts`). */
  classNames?: ClassNames<CountdownPart> | undefined;
}

const boxSizes = {
  // A grade dá a todas a largura da maior; o mínimo vale para duas unidades de nome curto.
  sm: { unit: "min-w-10 gap-0.5 rounded-md px-1 py-1.5", value: "text-title", gap: "gap-1.5" },
  md: { unit: "min-w-12 gap-1 rounded-lg px-1 py-2", value: "text-heading", gap: "gap-2" },
  lg: { unit: "min-w-16 gap-1 rounded-xl px-2.5 py-3", value: "text-display", gap: "gap-2" },
} as const;

// Os marcos que o leitor de tela ouve, em ms: 10 minutos e 1 minuto.
const MILESTONES = [600_000, 60_000] as const;

// O texto do que falta, para o leitor de tela: as duas maiores unidades que
// não são zero ("2 dias e 3 horas"). Muda pouco: não vira ruído.
function spokenRemaining(
  state: CountdownState,
  units: readonly CountdownUnit[],
  messages: KitMessages,
): string {
  if (state.done) return messages.countdownDone;
  const parts = units
    .filter((unit) => state[unit] > 0)
    .slice(0, 2)
    .map((unit) => `${state[unit]} ${messages.countdownUnit(unit, state[unit])}`);
  return parts.length === 0 ? messages.countdownDone : messages.countdownRemaining(parts);
}

// Avisa nos marcos e no fim, só quando a contagem cruza o ponto com a peça na tela.
function useMilestones(state: CountdownState, enabled: boolean, messages: KitMessages) {
  const announce = useAnnounce();
  const previous = useRef<number | undefined>(undefined);
  const { remaining, pending } = state;
  useEffect(() => {
    if (pending) return;
    const before = previous.current;
    previous.current = remaining;
    if (!enabled || before === undefined || before <= remaining) return;
    if (remaining === 0) {
      announce(messages.countdownDone);
      return;
    }
    const crossed = MILESTONES.find((mark) => before > mark && remaining <= mark);
    if (crossed === undefined) return;
    const minutes = crossed / 60_000;
    announce(
      messages.countdownRemaining([`${minutes} ${messages.countdownUnit("minutes", minutes)}`]),
    );
  }, [remaining, pending, enabled, announce, messages]);
}

/**
 * A contagem regressiva até uma data: o fim da promoção, a abertura das
 * inscrições, a validade de um código. Dias, horas, minutos e segundos em
 * caixas (`layout="boxes"`) ou numa linha de texto (`inline`), com os nomes
 * no idioma do `KitProvider`. Um temporizador só, que troca o número na
 * virada do segundo e para com a aba escondida.
 *
 * No servidor e antes de o navegador assumir a página, as caixas saem com o
 * lugar reservado e sem número (a hora do servidor não é a da pessoa): nada
 * pula quando o relógio chega. O leitor de tela lê um texto calmo ("Faltam 2
 * dias e 3 horas") e ouve só os marcos.
 *
 * Para só os números, use o `useCountdown` (de `helpers`); para "há 5
 * minutos", o `RelativeTime`.
 *
 * @example
 * <Countdown to="2026-12-31T23:59:59" />
 */
export function Countdown(props: CountdownProps) {
  const {
    to,
    units: unitsProp,
    layout = "boxes",
    size = "md",
    variant = "tonal",
    color = "neutral",
    length: lengthProp,
    completed,
    onComplete,
    announce = true,
    now,
    className,
    classNames,
    style,
    ...rest
  } = useKitDefaults("Countdown", props);
  const { messages } = useKit();
  // Sempre da maior para a menor, na ordem do relógio.
  const chosen = unitsProp ?? countdownUnits;
  const units = countdownUnits.filter((unit) => chosen.includes(unit));
  if (process.env.NODE_ENV !== "production" && units.length === 0) {
    console.error(
      'Countdown: `units` sem nenhuma unidade válida. Use "days", "hours", "minutes" e "seconds".',
    );
  }
  const state = useCountdown(to, { units, now, onComplete });
  useMilestones(state, announce, messages);
  const inline = layout === "inline";
  const length = lengthProp ?? (inline ? "narrow" : "short");
  const showCompleted = state.done && hasContent(completed);
  const boxed = !inline && variant !== "plain";
  const surface = boxed ? surfaceProps(variant, color, { interactive: false }) : undefined;
  const sizes = boxSizes[size];

  return (
    <div
      {...rest}
      role="timer"
      data-slot="countdown"
      data-layout={layout}
      data-size={inline ? undefined : size}
      data-variant={inline ? undefined : variant}
      data-done={state.done || undefined}
      data-pending={state.pending || undefined}
      style={
        {
          ...surface?.style,
          // As caixas têm todas a largura da maior: a colunas iguais dividem o espaço.
          ...(inline ? undefined : { "--countdown-columns": units.length }),
          ...style,
        } as CSSProperties
      }
      className={cn(
        "tabular-nums",
        inline
          ? "inline-flex flex-wrap items-baseline gap-x-[0.4em]"
          : [
              "inline-grid w-fit max-w-full grid-cols-[repeat(var(--countdown-columns),minmax(0,1fr))] text-foreground",
              sizes.gap,
            ],
        className,
      )}
    >
      {showCompleted ? (
        <div data-slot="countdown-completed" className={cn("text-body", classNames?.completed)}>
          {completed}
        </div>
      ) : (
        <>
          {/* O leitor de tela lê só este texto; os números que trocam ficam fora. */}
          {!state.pending && (
            <span className="sr-only">{spokenRemaining(state, units, messages)}</span>
          )}
          {units.map((unit, index) => (
            <span
              key={unit}
              aria-hidden
              data-slot="countdown-unit"
              data-unit={unit}
              className={cn(
                inline
                  ? "inline-flex items-baseline gap-[0.2em]"
                  : ["flex flex-col items-center border border-transparent", sizes.unit],
                surface?.className,
                classNames?.unit,
              )}
            >
              <span
                data-slot="countdown-value"
                className={cn(
                  "font-semibold",
                  !inline && sizes.value,
                  // Sem relógio, o lugar do número fica reservado, sem valor falso.
                  state.pending && "invisible",
                  classNames?.value,
                )}
              >
                {/* Em linha, a primeira unidade vai sem o zero à esquerda ("1 h 05 min"). */}
                {inline && index === 0 ? state[unit] : String(state[unit]).padStart(2, "0")}
              </span>
              <span
                data-slot="countdown-label"
                className={cn(
                  !inline && "max-w-full text-center [overflow-wrap:anywhere]",
                  !inline && "text-caption",
                  // No tom neutro o nome recua; nos outros, segue a cor da caixa (AA).
                  // Em linha, o nome herda a cor do texto em volta.
                  !inline &&
                    (variant === "plain" || (color === "neutral" && variant !== "flat")) &&
                    "text-muted-foreground",
                  classNames?.label,
                )}
              >
                {length === "narrow"
                  ? messages.countdownUnitNarrow(unit)
                  : length === "short"
                    ? messages.countdownUnitShort(unit, state[unit])
                    : messages.countdownUnit(unit, state[unit])}
              </span>
            </span>
          ))}
        </>
      )}
    </div>
  );
}
