import type { ReactNode } from "react";
import { CheckIcon, ChevronRightIcon } from "lucide-react";

import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";

export interface StepConfig {
  id: string;
  title: ReactNode;
  description?: ReactNode;
}

export type StepStatus = "done" | "current" | "upcoming";

export type StepperVariant = "default" | "compact" | "vertical";

interface StepperBaseProps {
  steps: ReadonlyArray<StepConfig>;
  /** `id` da etapa em andamento; as anteriores contam como concluídas. */
  current: string;
  /** Nome acessível da lista de etapas. */
  label?: string;
  /**
   * `default`: horizontal, com bolinha, título e seta entre as etapas (abaixo
   * de `md`, 768px, empilha como o `vertical`). `compact`: etapas lado a lado
   * com um fio no topo, para espaço apertado. `vertical`: coluna com a linha
   * de ligação entre as bolinhas.
   */
  variant?: StepperVariant;
  /** Classes da lista (`ol`). */
  className?: string;
}

/**
 * Com `clickable`, cada etapa vira botão e o clique (ir ou voltar) chama
 * `onStepChange` com o `id` dela; quem controla `current` decide se troca.
 */
export type StepperProps = StepperBaseProps &
  (
    | { clickable: true; onStepChange: (id: string) => void }
    | { clickable?: false; onStepChange?: undefined }
  );

/** Chave da mensagem que diz o estado da etapa ao leitor de tela. */
const statusMessage = {
  done: "stepDone",
  current: "stepCurrent",
  upcoming: "stepUpcoming",
} as const satisfies Record<StepStatus, keyof KitMessages>;

/** Estado de cada etapa a partir da etapa atual; id desconhecido falha explícito. */
export function stepStatuses(steps: ReadonlyArray<StepConfig>, current: string): StepStatus[] {
  const currentIndex = steps.findIndex((step) => step.id === current);
  if (currentIndex === -1) throw new Error(`Stepper: etapa atual "${current}" não existe.`);
  return steps.map((_, index) =>
    index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming",
  );
}

// A barra de ligação enche na duração base com a curva de entrada e esvazia
// (a volta) na rápida com a de saída; no movimento reduzido as durações valem 0
// e a troca é direta.
const fillTransition = {
  filled: "transition-transform duration-(--duration-base) ease-enter",
  empty: "transition-transform duration-(--duration-fast) ease-exit",
} as const;

/** Trilho com o preenchimento animado; `axis` diz em que direção ele cresce. */
function ConnectorFill({ filled, axis }: { filled: boolean; axis: "x" | "y" }) {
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

function StepDot({ status, index }: { status: StepStatus; index: number }) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full border text-meta font-medium tabular-nums transition-colors duration-(--duration-base) ease-enter",
        status === "done" && "border-foreground bg-foreground text-background",
        status === "current" && "border-primary-outline text-primary-outline",
        status === "upcoming" && "border-border text-muted-foreground",
      )}
    >
      {status === "done" ? <CheckIcon className="size-4" /> : index + 1}
    </span>
  );
}

function StepText({ step, status }: { step: StepConfig; status: StepStatus }) {
  const { messages } = useKit();
  return (
    <span className="flex flex-col gap-0.5 wrap-break-word">
      <span
        className={cn(
          "text-ui leading-snug",
          status === "upcoming" ? "text-muted-foreground" : "font-medium text-foreground",
        )}
      >
        {step.title}
        <span className="sr-only"> ({messages[statusMessage[status]]})</span>
      </span>
      {step.description && (
        <span className="text-meta text-muted-foreground">{step.description}</span>
      )}
    </span>
  );
}

interface StepHeadProps {
  step: StepConfig;
  status: StepStatus;
  index: number;
  onClick?: () => void;
  className?: string;
}

/** Bolinha e textos; vira `button` nativo quando a etapa é clicável. */
function StepHead({ step, status, index, onClick, className }: StepHeadProps) {
  const content = (
    <>
      <StepDot status={status} index={index} />
      <StepText step={step} status={status} />
    </>
  );
  const layout = cn("flex items-start gap-3 text-start", className);
  if (!onClick) return <span className={layout}>{content}</span>;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        layout,
        "-m-1 cursor-pointer rounded-sm p-1 transition-colors duration-(--duration-fast) ease-enter hover:bg-muted focus-visible:focus-outline",
      )}
    >
      {content}
    </button>
  );
}

/** Fio horizontal com seta entre duas etapas; enche quando a anterior conclui. */
function HorizontalConnector({ filled, className }: { filled: boolean; className?: string }) {
  return (
    <span aria-hidden className={cn("h-7 min-w-6 grow basis-12 items-center gap-1", className)}>
      <span className="relative h-0.5 flex-1 overflow-hidden rounded-full bg-border">
        <ConnectorFill filled={filled} axis="x" />
      </span>
      <ChevronRightIcon
        className={cn(
          "size-4 shrink-0 transition-colors duration-(--duration-base) ease-enter rtl:rotate-180",
          filled ? "text-foreground" : "text-muted-foreground",
        )}
      />
    </span>
  );
}

/** Linha vertical da bolinha até a próxima etapa (centro da bolinha de 28px). */
function VerticalConnector({ filled, className }: { filled: boolean; className?: string }) {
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

// Em linha (a partir de md), cada fio parte de 48px e divide o aperto com o
// título (os dois encolhem); o título nunca fica mais estreito que a palavra
// mais longa dele, o fio não fica abaixo de 24px e, se faltar espaço (muitas
// etapas numa tela estreita), a linha rola na horizontal em vez de sobrepor
// texto e fio. O `p-2` com `-m-2` deixa à vista o contorno de foco da etapa
// clicável, que a rolagem cortaria.
const rowScroll = "md:-m-2 md:overflow-x-auto md:p-2";

/** Etapas de um fluxo em ordem; o estado vai por ícone e texto, não só por cor. */
export function Stepper({
  steps,
  current,
  label,
  variant = "default",
  className,
  clickable,
  onStepChange,
}: StepperProps) {
  const { messages } = useKit();
  const statuses = stepStatuses(steps, current);
  // Clicar na própria etapa atual não troca nada.
  const handleClick = (id: string) =>
    clickable
      ? () => {
          if (id !== current) onStepChange(id);
        }
      : undefined;

  if (variant === "compact") {
    return (
      <ol
        aria-label={label ?? messages.steps}
        className={cn("flex flex-col gap-4 md:flex-row md:gap-6", rowScroll, className)}
      >
        {steps.map((step, index) => {
          const status = statuses[index];
          return (
            <li
              key={step.id}
              aria-current={status === "current" ? "step" : undefined}
              className="relative flex min-w-0 flex-1 md:min-w-auto md:pt-3.5"
              data-status={status}
            >
              {/* Fio do topo (só a partir de md): cheio na concluída e na atual. */}
              <span
                aria-hidden
                className="absolute inset-x-0 top-0 hidden h-0.5 overflow-hidden bg-border md:block"
              >
                <ConnectorFill filled={status !== "upcoming"} axis="x" />
              </span>
              <StepHead step={step} status={status} index={index} onClick={handleClick(step.id)} />
            </li>
          );
        })}
      </ol>
    );
  }

  const horizontal = variant === "default";
  return (
    <ol
      aria-label={label ?? messages.steps}
      className={cn(
        "flex flex-col",
        horizontal && cn("md:flex-row md:gap-3", rowScroll),
        className,
      )}
    >
      {steps.map((step, index) => {
        const status = statuses[index];
        const last = index === steps.length - 1;
        return (
          <li
            key={step.id}
            aria-current={status === "current" ? "step" : undefined}
            className={cn(
              "relative flex min-w-0 items-start gap-3",
              !last && "pb-6",
              horizontal && "md:min-w-auto md:pb-0",
              horizontal && !last && "md:flex-1",
            )}
            data-status={status}
          >
            {/* Em linha, o texto para em 240px e quebra; o resto vai para o fio. */}
            <StepHead
              step={step}
              status={status}
              index={index}
              onClick={handleClick(step.id)}
              className={horizontal ? "md:max-w-60" : undefined}
            />
            {!last && (
              <>
                {horizontal && (
                  <HorizontalConnector filled={status === "done"} className="hidden md:flex" />
                )}
                <VerticalConnector
                  filled={status === "done"}
                  className={horizontal ? "md:hidden" : undefined}
                />
              </>
            )}
          </li>
        );
      })}
    </ol>
  );
}
