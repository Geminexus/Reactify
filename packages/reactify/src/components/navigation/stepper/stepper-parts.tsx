import type { ReactNode } from "react";

import { cn } from "../../../lib/utils";
import { hasContent, renderSlot, type ClassNames } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import type { KitMessages } from "../../../lib/messages";
import type { StepConfig, StepperPart, StepperSlots, StepStatus } from "./stepper";

/** Chave da mensagem que diz o estado da etapa ao leitor de tela. */
const statusMessage = {
  done: "stepDone",
  current: "stepCurrent",
  upcoming: "stepUpcoming",
  error: "stepError",
  disabled: "stepDisabled",
} as const satisfies Record<StepStatus, keyof KitMessages>;

// A barra de ligação enche na duração base com a curva de entrada e esvazia
// (a volta) na rápida com a de saída; no movimento reduzido as durações valem 0
// e a troca é direta.
const fillTransition = {
  filled: "transition-transform duration-(--duration-base) ease-enter",
  empty: "transition-transform duration-(--duration-fast) ease-exit",
} as const;

/** Trilho com o preenchimento animado; `axis` diz em que direção ele cresce. */
export function ConnectorFill({ filled, axis }: { filled: boolean; axis: "x" | "y" }) {
  return (
    <span
      data-slot="stepper-connector-fill"
      className={cn(
        "absolute inset-0 bg-foreground",
        fillTransition[filled ? "filled" : "empty"],
        axis === "x"
          ? cn("origin-left rtl:origin-right", filled ? "scale-x-100" : "scale-x-0")
          : cn("origin-top", filled ? "scale-y-100" : "scale-y-0"),
      )}
    />
  );
}

interface StepPartProps {
  step: StepConfig;
  status: StepStatus;
  index: number;
  slots?: StepperSlots;
  classNames?: ClassNames<StepperPart>;
}

/** Bolinha: ✓ na concluída, ícone de perigo na com erro, senão o ícone da etapa ou o número. */
function StepIndicator({ step, status, index, slots, classNames }: StepPartProps) {
  const glyph =
    status === "done" ? (
      <KitIcon name="check" className="[&_svg]:size-4!" />
    ) : status === "error" ? (
      <KitIcon name="danger" className="[&_svg]:size-4!" />
    ) : (
      (step.icon ?? index + 1)
    );
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full border text-meta font-medium tabular-nums transition-colors duration-(--duration-base) ease-enter",
        status === "done" && "border-foreground bg-foreground text-background",
        status === "current" && "border-primary-outline text-primary-outline",
        status === "error" && "border-destructive text-destructive",
        (status === "upcoming" || status === "disabled") && "border-border text-muted-foreground",
        // Indisponível não depende só da cor: bolinha tracejada (e título riscado).
        status === "disabled" && "border-dashed",
        classNames?.indicator,
      )}
    >
      {renderSlot(slots?.indicator, { index, status, step }, () => glyph)}
    </span>
  );
}

/**
 * Os estados que o leitor de tela ouve: o da posição e as marcas da etapa
 * (erro e indisponível), sem repetir. A etapa com erro e desabilitada diz os dois.
 */
function spokenStatuses(step: StepConfig, status: StepStatus): StepStatus[] {
  const flags: StepStatus[] = [];
  if (step.error) flags.push("error");
  if (step.disabled) flags.push("disabled");
  return flags.includes(status) ? flags : [status, ...flags];
}

function StepText({ step, status, index, slots, classNames }: StepPartProps) {
  const { messages } = useKit();
  const muted = status === "upcoming" || status === "disabled";
  const spoken = spokenStatuses(step, status)
    .map((item) => messages[statusMessage[item]])
    .join(", ");
  return (
    <span className="flex flex-col gap-0.5 wrap-break-word">
      {renderSlot(slots?.content, { index, status, step }, () => (
        <>
          <span
            className={cn(
              "text-ui leading-snug",
              muted ? "text-muted-foreground" : "font-medium text-foreground",
              status === "disabled" && "line-through",
              classNames?.label,
            )}
          >
            {step.title}
          </span>
          {step.description && (
            <span className={cn("text-meta text-muted-foreground", classNames?.description)}>
              {step.description}
            </span>
          )}
          {step.optional && (
            <span className="text-meta text-muted-foreground">{messages.stepOptional}</span>
          )}
          {hasContent(step.content) && <span className="text-meta">{step.content}</span>}
        </>
      ))}
      {/* O estado fica fora do slot `content`: trocar o conteúdo não o apaga. */}{" "}
      <span className="sr-only">({spoken})</span>
    </span>
  );
}

interface StepHeadProps extends StepPartProps {
  onClick?: () => void;
  className?: string;
}

/**
 * Bolinha e textos; vira `button` nativo quando a etapa é clicável (desabilitado
 * na etapa `disabled`).
 */
export function StepHead({ onClick, className, ...part }: StepHeadProps) {
  const content = (
    <>
      <StepIndicator {...part} />
      <StepText {...part} />
    </>
  );
  const layout = cn("flex items-start gap-3 text-start", className);
  if (!onClick)
    return (
      <span data-slot="stepper-head" className={layout}>
        {content}
      </span>
    );
  return (
    <button
      data-slot="stepper-head"
      type="button"
      onClick={onClick}
      disabled={part.step.disabled}
      className={cn(
        layout,
        "-m-1 cursor-pointer rounded-sm p-1 transition-colors duration-(--duration-fast) ease-enter hover:bg-muted focus-visible:focus-outline disabled:cursor-not-allowed disabled:hover:bg-transparent",
      )}
    >
      {content}
    </button>
  );
}

/**
 * Fio horizontal com seta entre duas etapas; enche quando a anterior conclui.
 * Parte de 64px (fio de 44px, vão de 4px e seta de 16px) e o fio sozinho nunca
 * fica abaixo de 24px: o mínimo do conjunto (44px) sai do conteúdo.
 */
export function HorizontalConnector({
  filled,
  className,
}: {
  filled: boolean;
  className?: string;
}) {
  return (
    <span aria-hidden className={cn("h-7 grow basis-16 items-center gap-1", className)}>
      <span className="relative h-0.5 min-w-6 flex-1 overflow-hidden rounded-full bg-border">
        <ConnectorFill filled={filled} axis="x" />
      </span>
      <KitIcon
        name="separator"
        className={cn(
          "shrink-0 transition-colors duration-(--duration-base) ease-enter rtl:rotate-180 [&_svg]:size-4!",
          filled ? "text-foreground" : "text-muted-foreground",
        )}
      />
    </span>
  );
}

/** Linha vertical da bolinha até a próxima etapa (centro da bolinha de 28px). */
export function VerticalConnector({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <span
      aria-hidden
      className={cn(
        "absolute start-3.25 top-8 bottom-1 w-0.5 overflow-hidden rounded-full bg-border",
        className,
      )}
    >
      <ConnectorFill filled={filled} axis="y" />
    </span>
  );
}

interface VerticalStepsProps {
  steps: ReadonlyArray<StepConfig>;
  statuses: StepStatus[];
  /** Índice da etapa atual: os fios até ela ficam cheios. */
  currentIndex: number;
  label: string;
  handleClick: (id: string) => (() => void) | undefined;
  className?: string;
  classNames?: ClassNames<StepperPart>;
  slots?: StepperSlots;
  rest: object;
}

/** A variante `vertical`: coluna de etapas com a linha de ligação entre as bolinhas. */
export function VerticalSteps({
  steps,
  statuses,
  currentIndex,
  label,
  handleClick,
  className,
  classNames,
  slots,
  rest,
}: VerticalStepsProps): ReactNode {
  return (
    <div {...rest} data-slot="stepper" className={className}>
      <ol aria-label={label} className="flex flex-col">
        {steps.map((step, index) => (
          <li
            key={step.id}
            aria-current={index === currentIndex ? "step" : undefined}
            className={cn(
              "relative flex min-w-0 items-start gap-3",
              index < steps.length - 1 && "pb-6",
              classNames?.step,
            )}
            data-status={statuses[index]}
          >
            <StepHead
              step={step}
              status={statuses[index]}
              index={index}
              onClick={handleClick(step.id)}
              classNames={classNames}
              slots={slots}
            />
            {index < steps.length - 1 && (
              <VerticalConnector filled={index < currentIndex} className={classNames?.connector} />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}
