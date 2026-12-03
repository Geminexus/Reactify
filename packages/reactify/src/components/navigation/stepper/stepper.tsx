import { useLayoutEffect, useState, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import type { KitMessages } from "../../../lib/messages";
import { overflowsInline, useOverflowEdges } from "../../../hooks/use-overflow-edges";

export interface StepConfig {
  id: string;
  title: ReactNode;
  description?: ReactNode;
}

export type StepStatus = "done" | "current" | "upcoming";

export type StepperVariant = "default" | "compact" | "vertical";

interface StepperBaseProps {
  /** As etapas, na ordem: `id`, título e descrição opcional. */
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
  /** Classes da raiz (margem, padding, largura); a rolagem fica num contêiner interno. */
  className?: string;
  /**
   * Classes por parte (`stepperParts`): `step` (cada `li`), `indicator` (a
   * bolinha com o número ou o ✓), `label` (o título), `description` (a
   * descrição) e `connector` (o fio entre etapas, incluindo o do topo no
   * `compact`). O fio horizontal e o do topo só aparecem a partir de `md`
   * (768px); abaixo disso o `default` usa o fio vertical, que recebe a mesma
   * classe: para vencer as classes responsivas do kit, use a mesma variante
   * (`md:flex`).
   */
  classNames?: ClassNames<StepperPart>;
}

/** As partes do Stepper que aceitam classe em `classNames`. */
export const stepperParts = ["step", "indicator", "label", "description", "connector"] as const;
export type StepperPart = (typeof stepperParts)[number];

/**
 * Com `clickable`, cada etapa vira botão e o clique (ir ou voltar) chama
 * `onStepChange` com o `id` dela; quem controla `current` decide se troca.
 */
export type StepperProps = StepperBaseProps &
  (
    | {
        /** Cada etapa vira botão; exige `onStepChange`. */
        clickable: true;
        /** Recebe o `id` da etapa clicada; quem controla `current` decide se troca. */
        onStepChange: (id: string) => void;
      }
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

function StepDot({
  status,
  index,
  className,
}: {
  status: StepStatus;
  index: number;
  className?: string;
}) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex size-7 shrink-0 items-center justify-center rounded-full border text-meta font-medium tabular-nums transition-colors duration-(--duration-base) ease-enter",
        status === "done" && "border-foreground bg-foreground text-background",
        status === "current" && "border-primary-outline text-primary-outline",
        status === "upcoming" && "border-border text-muted-foreground",
        className,
      )}
    >
      {status === "done" ? <KitIcon name="check" className="[&_svg]:size-4!" /> : index + 1}
    </span>
  );
}

function StepText({
  step,
  status,
  classNames,
}: {
  step: StepConfig;
  status: StepStatus;
  classNames?: ClassNames<StepperPart>;
}) {
  const { messages } = useKit();
  return (
    <span className="flex flex-col gap-0.5 wrap-break-word">
      <span
        className={cn(
          "text-ui leading-snug",
          status === "upcoming" ? "text-muted-foreground" : "font-medium text-foreground",
          classNames?.label,
        )}
      >
        {step.title}
        <span className="sr-only"> ({messages[statusMessage[status]]})</span>
      </span>
      {step.description && (
        <span className={cn("text-meta text-muted-foreground", classNames?.description)}>
          {step.description}
        </span>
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
  classNames?: ClassNames<StepperPart>;
}

/** Bolinha e textos; vira `button` nativo quando a etapa é clicável. */
function StepHead({ step, status, index, onClick, className, classNames }: StepHeadProps) {
  const content = (
    <>
      <StepDot status={status} index={index} className={classNames?.indicator} />
      <StepText step={step} status={status} classNames={classNames} />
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
      className={cn(
        layout,
        "-m-1 cursor-pointer rounded-sm p-1 transition-colors duration-(--duration-fast) ease-enter hover:bg-muted focus-visible:focus-outline",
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
function HorizontalConnector({ filled, className }: { filled: boolean; className?: string }) {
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

interface VerticalStepsProps {
  steps: ReadonlyArray<StepConfig>;
  statuses: StepStatus[];
  label: string;
  handleClick: (id: string) => (() => void) | undefined;
  className?: string;
  classNames?: ClassNames<StepperPart>;
}

/** A variante `vertical`: coluna de etapas com a linha de ligação entre as bolinhas. */
function VerticalSteps({
  steps,
  statuses,
  label,
  handleClick,
  className,
  classNames,
}: VerticalStepsProps) {
  return (
    <div data-slot="stepper" className={className}>
      <ol aria-label={label} className="flex flex-col">
        {steps.map((step, index) => (
          <li
            key={step.id}
            aria-current={statuses[index] === "current" ? "step" : undefined}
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
            />
            {index < steps.length - 1 && (
              <VerticalConnector
                filled={statuses[index] === "done"}
                className={classNames?.connector}
              />
            )}
          </li>
        ))}
      </ol>
    </div>
  );
}

/** Largura da ponta esmaecida (`--spacing(6)`): a etapa trazida para a vista para fora dela. */
const EDGE_FADE_PX = 24;

/**
 * Traz a etapa atual para a vista rolando só a faixa, nunca a página (o
 * `scrollIntoView` rolaria a página na montagem, com o Stepper fora da tela).
 * Rola o mínimo para a etapa ficar fora da ponta esmaecida; já à vista, ou com
 * tudo cabendo, não rola.
 */
function revealCurrentStep(scroller: HTMLElement) {
  if (!overflowsInline(scroller)) return;
  const head = scroller.querySelector('[aria-current="step"] [data-slot="stepper-head"]');
  if (!head) return;
  const view = scroller.getBoundingClientRect();
  const step = head.getBoundingClientRect();
  const hiddenBefore = view.left + EDGE_FADE_PX - step.left;
  const hiddenAfter = step.right - (view.right - EDGE_FADE_PX);
  if (hiddenBefore > 0) scroller.scrollBy({ left: -hiddenBefore });
  else if (hiddenAfter > 0) scroller.scrollBy({ left: hiddenAfter });
}

// Em linha (a partir de md), cada fio parte de 64px e divide o aperto com o
// título (os dois encolhem); o título nunca fica mais estreito que a palavra
// mais longa dele, o fio não fica abaixo de 24px e, se faltar espaço (muitas
// etapas numa tela estreita), a faixa interna rola na horizontal em vez de
// sobrepor texto e fio. O `p-2` com `-m-2` deixa à vista o contorno de foco da
// etapa clicável, que a rolagem cortaria; fica na faixa, e não na raiz, para a
// margem e o padding do consumidor valerem (a raiz é `flow-root`, então a
// margem negativa da faixa não colapsa com a dela). A ponta com etapas
// escondidas esmaece em 24px, como nas abas.
const scrollerClass =
  "md:-m-2 md:overflow-x-auto md:overscroll-x-contain md:p-2 md:[mask-image:linear-gradient(to_right,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)] [--fade-end:0px] [--fade-start:0px]";

/**
 * Etapas de um fluxo em ordem; o estado vai por ícone e texto, não só por cor.
 *
 * `variant`, `className` e `classNames` aceitam padrão pelo `KitProvider` e
 * pelo `KitDefaults` (chave `Stepper`); as classes somam às da instância.
 */
export function Stepper(allProps: StepperProps) {
  const {
    steps,
    current,
    label,
    variant = "default",
    className,
    classNames,
    clickable,
    onStepChange,
  } = useKitDefaults("Stepper", allProps);
  const { messages } = useKit();
  const statuses = stepStatuses(steps, current);
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const { edges, measure } = useOverflowEdges(scroller, steps);
  // Na montagem, a cada troca de etapa e quando a faixa ou a lista muda de
  // largura (fonte que carrega, janela que estreita), a atual entra na vista.
  // Só a largura conta: aviso sem mudança de largura não desfaz a rolagem
  // feita à mão.
  useLayoutEffect(() => {
    if (!scroller) return;
    revealCurrentStep(scroller);
    const widths = new Map<Element, number>();
    const observer = new ResizeObserver((entries) => {
      let widthChanged = false;
      for (const { target, contentRect } of entries) {
        if (widths.get(target) !== contentRect.width) widthChanged = true;
        widths.set(target, contentRect.width);
      }
      if (widthChanged) revealCurrentStep(scroller);
    });
    observer.observe(scroller);
    for (const child of scroller.children) observer.observe(child);
    return () => observer.disconnect();
  }, [scroller, current]);
  // Clicar na própria etapa atual não troca nada.
  const handleClick = (id: string) =>
    clickable
      ? () => {
          if (id !== current) onStepChange(id);
        }
      : undefined;
  const listLabel = label ?? messages.steps;

  if (variant === "vertical") {
    return (
      <VerticalSteps
        steps={steps}
        statuses={statuses}
        label={listLabel}
        handleClick={handleClick}
        className={className}
        classNames={classNames}
      />
    );
  }

  const compact = variant === "compact";
  // Faixa que estoura sem etapa clicável não tem onde parar o Tab: o foco na
  // própria faixa deixa rolar pelas setas do teclado. Focável, ela vira uma
  // região com o nome da lista, para o leitor de tela não anunciar um foco mudo.
  const focusableStrip = !clickable && (edges.start || edges.end);
  return (
    <div data-slot="stepper" className={cn("flow-root", className)}>
      <div
        ref={setScroller}
        data-slot="stepper-scroll"
        onScroll={measure}
        tabIndex={focusableStrip ? 0 : undefined}
        role={focusableStrip ? "region" : undefined}
        aria-label={focusableStrip ? listLabel : undefined}
        className={cn(
          scrollerClass,
          "focus-visible:focus-outline-inset",
          edges.start && "[--fade-start:--spacing(6)]",
          edges.end && "[--fade-end:--spacing(6)]",
        )}
      >
        {/* `min-w-min`: com estouro, a lista cresce até o mínimo das etapas e
            a faixa rola, em vez de as etapas vazarem da lista. */}
        <ol
          aria-label={listLabel}
          className={cn(
            "flex flex-col md:min-w-min md:flex-row",
            compact ? "gap-4 md:gap-6" : "md:gap-3",
          )}
        >
          {steps.map((step, index) => {
            const status = statuses[index];
            const last = index === steps.length - 1;
            return compact ? (
              <li
                key={step.id}
                aria-current={status === "current" ? "step" : undefined}
                className={cn(
                  "relative flex min-w-0 flex-1 md:min-w-auto md:pt-3.5",
                  classNames?.step,
                )}
                data-status={status}
              >
                {/* Fio do topo (só a partir de md): cheio na concluída e na atual. */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 top-0 hidden h-0.5 overflow-hidden bg-border md:block",
                    classNames?.connector,
                  )}
                >
                  <ConnectorFill filled={status !== "upcoming"} axis="x" />
                </span>
                <StepHead
                  step={step}
                  status={status}
                  index={index}
                  onClick={handleClick(step.id)}
                  classNames={classNames}
                />
              </li>
            ) : (
              <li
                key={step.id}
                aria-current={status === "current" ? "step" : undefined}
                className={cn(
                  "relative flex min-w-0 items-start gap-3 md:min-w-auto md:pb-0",
                  !last && "pb-6 md:flex-1",
                  classNames?.step,
                )}
                data-status={status}
              >
                {/* Em linha, o texto para em 240px e quebra; o resto vai para o fio. */}
                <StepHead
                  step={step}
                  status={status}
                  index={index}
                  onClick={handleClick(step.id)}
                  className="md:max-w-60"
                  classNames={classNames}
                />
                {!last && (
                  <>
                    <HorizontalConnector
                      filled={status === "done"}
                      className={cn("hidden md:flex", classNames?.connector)}
                    />
                    <VerticalConnector
                      filled={status === "done"}
                      className={cn("md:hidden", classNames?.connector)}
                    />
                  </>
                )}
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
