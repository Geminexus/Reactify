import { CheckIcon } from "lucide-react";

import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages";

export interface StepConfig {
  id: string;
  label: string;
  description?: string;
}

export type StepStatus = "done" | "current" | "upcoming";

export interface StepperProps {
  steps: ReadonlyArray<StepConfig>;
  /** `id` da etapa em andamento; as anteriores contam como concluídas. */
  current: string;
  /** Nome acessível da lista de etapas. */
  label?: string;
}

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

/** Etapas de um fluxo em ordem; o estado vai por ícone e texto, não só por cor. */
export function Stepper({ steps, current, label }: StepperProps) {
  const { messages } = useKit();
  const statuses = stepStatuses(steps, current);
  return (
    <ol aria-label={label ?? messages.steps} className="flex flex-col gap-4 md:flex-row md:gap-6">
      {steps.map((step, index) => {
        const status = statuses[index];
        return (
          <li
            key={step.id}
            aria-current={status === "current" ? "step" : undefined}
            className="flex min-w-0 flex-1 items-start gap-3 md:border-t-2 md:pt-3 md:data-[status=upcoming]:border-border data-[status=current]:md:border-primary data-[status=done]:md:border-primary"
            data-status={status}
          >
            <span
              aria-hidden
              className={cn(
                "flex size-7 shrink-0 items-center justify-center rounded-full border text-meta font-medium tabular-nums",
                status === "done" && "border-primary bg-primary text-primary-foreground",
                status === "current" && "border-primary text-primary",
                status === "upcoming" && "border-border text-muted-foreground",
              )}
            >
              {status === "done" ? <CheckIcon className="size-4" /> : index + 1}
            </span>
            <span className="flex min-w-0 flex-col gap-0.5">
              <span
                className={cn(
                  "text-ui leading-snug",
                  status === "upcoming" ? "text-muted-foreground" : "font-medium text-foreground",
                )}
              >
                {step.label}
                <span className="sr-only"> ({messages[statusMessage[status]]})</span>
              </span>
              {step.description && (
                <span className="text-meta text-muted-foreground">{step.description}</span>
              )}
            </span>
          </li>
        );
      })}
    </ol>
  );
}
