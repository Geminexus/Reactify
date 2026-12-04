import { useLayoutEffect, useState, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames, Slots } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { observeResize, resizeBatch } from "../../../lib/resize-store";
import { overflowsInline, useOverflowEdges } from "../../../hooks/use-overflow-edges";
import {
  ConnectorFill,
  HorizontalConnector,
  StepHead,
  VerticalConnector,
  VerticalSteps,
} from "./stepper-parts";

export interface StepConfig {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Ícone da bolinha enquanto a etapa não está concluída nem com erro (padrão: o número). */
  icon?: ReactNode;
  /** A etapa tem um problema a resolver; a bolinha vira o ícone de perigo. */
  error?: boolean;
  /** A etapa não está disponível: não é clicável e não pode ser a atual. */
  disabled?: boolean;
  /** Mostra "Opcional" sob o título; não é um estado, convive com os demais. */
  optional?: boolean;
  /**
   * Conteúdo sob o texto da etapa (um resumo, um aviso), sempre que existe.
   * Com etapa clicável ele vai dentro do `<button>`: use só texto e elementos
   * inline (phrasing content), nunca controles interativos nem blocos.
   */
  content?: ReactNode;
}

/**
 * Estado da etapa. Vem da posição (`done`, `current`, `upcoming`) e, por cima
 * dela, de `error` (vence) e `disabled`: uma etapa `disabled` já passada perde o
 * "concluída" e vira `disabled`.
 */
export type StepStatus = "done" | "current" | "upcoming" | "error" | "disabled";

export type StepperLayout = "horizontal" | "compact" | "vertical";

/** Variáveis dos slots do Stepper: a posição, o estado e a etapa. */
export interface StepSlotVars {
  index: number;
  status: StepStatus;
  step: StepConfig;
}

/** Slots: `indicator` (o conteúdo da bolinha) e `content` (o bloco de texto inteiro da etapa). */
export type StepperSlots = Slots<{ indicator: StepSlotVars; content: StepSlotVars }>;

interface StepperBaseProps extends Omit<ComponentProps<"div">, "children" | "className"> {
  /** As etapas, na ordem: `id`, título, descrição, ícone, estado e conteúdo opcionais. */
  steps: ReadonlyArray<StepConfig>;
  /** `id` da etapa em andamento; as anteriores contam como concluídas (salvo `error` e `disabled`). */
  current: string;
  /** Nome acessível da lista de etapas. */
  label?: string;
  /**
   * `horizontal` (padrão): em linha, com bolinha, título e seta entre as etapas (abaixo
   * de `md`, 768px, empilha como o `vertical`). `compact`: etapas lado a lado
   * com um fio no topo, para espaço apertado. `vertical`: coluna com a linha
   * de ligação entre as bolinhas.
   */
  layout?: StepperLayout;
  /** Classes da raiz (margem, padding, largura); a rolagem fica num contêiner interno. */
  className?: string;
  /**
   * Classes por parte (`stepperParts`): `step` (cada `li`), `indicator` (a
   * bolinha com o número, o ícone, o ✓ ou o perigo), `label` (o título),
   * `description` (a descrição) e `connector` (o fio entre etapas, incluindo o
   * do topo no `compact`). O fio é cheio até a etapa atual, qualquer que seja o
   * estado das etapas antes dela (também depois de uma com erro). O fio
   * horizontal e o do topo só aparecem a partir de `md` (768px); abaixo disso o
   * `horizontal` usa o fio vertical, que recebe a mesma classe: para vencer as
   * classes responsivas do kit, use a mesma variante (`md:flex`).
   */
  classNames?: ClassNames<StepperPart>;
  /**
   * Conteúdo por parte: `indicator` troca o que vai dentro da bolinha (o kit
   * mantém a bolinha) e `content` cobre o bloco de texto inteiro (título,
   * descrição, "Opcional" e `content`; o estado lido pelo leitor de tela fica
   * fora dele, com o kit); em função, recebe `{ index, status, step }` e
   * `renderDefault`.
   */
  slots?: StepperSlots;
}

/** As partes do Stepper que aceitam classe em `classNames`. */
export const stepperParts = ["step", "indicator", "label", "description", "connector"] as const;
export type StepperPart = (typeof stepperParts)[number];

/**
 * Com `clickable`, cada etapa vira botão (a `disabled` fica desabilitada) e o
 * clique (ir ou voltar) chama `onStepChange` com o `id` dela; quem controla
 * `current` decide se troca.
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

/**
 * Estado de cada etapa a partir da etapa atual; id desconhecido, ou atual
 * desabilitada, falha explícito.
 */
export function stepStatuses(steps: ReadonlyArray<StepConfig>, current: string): StepStatus[] {
  const currentIndex = steps.findIndex((step) => step.id === current);
  if (currentIndex === -1) throw new Error(`Stepper: etapa atual "${current}" não existe.`);
  if (steps[currentIndex].disabled)
    throw new Error(`Stepper: a etapa atual "${current}" está desabilitada.`);
  return steps.map((step, index) => {
    if (step.error) return "error";
    if (step.disabled) return "disabled";
    return index < currentIndex ? "done" : index === currentIndex ? "current" : "upcoming";
  });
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

/**
 * Na montagem, a cada troca de etapa e quando a faixa ou a lista muda de
 * largura (fonte que carrega, janela que estreita), a atual entra na vista.
 * Só a largura conta: aviso sem mudança de largura não desfaz a rolagem feita
 * à mão.
 */
function useRevealCurrentStep(scroller: HTMLElement | null, current: string) {
  useLayoutEffect(() => {
    if (!scroller) return;
    revealCurrentStep(scroller);
    // Pelo observer compartilhado, um aviso por elemento: a faixa e a lista
    // que mudam no mesmo aviso revelam uma vez só.
    const widths = new Map<Element, number>();
    let revealedIn = -1;
    const onResize = ({ target, contentRect }: ResizeObserverEntry) => {
      const widthChanged = widths.get(target) !== contentRect.width;
      widths.set(target, contentRect.width);
      if (!widthChanged || revealedIn === resizeBatch()) return;
      revealedIn = resizeBatch();
      revealCurrentStep(scroller);
    };
    const unsubscribe = [scroller, ...scroller.children].map((target) =>
      observeResize(target, onResize),
    );
    return () => unsubscribe.forEach((undo) => undo());
  }, [scroller, current]);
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
 * `layout`, `className`, `classNames` e `slots` aceitam padrão pelo
 * `KitProvider` e pelo `KitDefaults` (chave `Stepper`); as classes somam às da
 * instância. Props nativas vão para a raiz.
 */
export function Stepper(allProps: StepperProps) {
  const {
    steps,
    current,
    label,
    layout = "horizontal",
    className,
    classNames,
    slots,
    clickable,
    onStepChange,
    ...rest
  } = useKitDefaults("Stepper", allProps);
  const { messages } = useKit();
  const statuses = stepStatuses(steps, current);
  const currentIndex = steps.findIndex((step) => step.id === current);
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const { edges, measure } = useOverflowEdges(scroller, steps);
  useRevealCurrentStep(scroller, current);
  // Clicar na própria etapa atual não troca nada.
  const handleClick = (id: string) =>
    clickable
      ? () => {
          if (id !== current) onStepChange(id);
        }
      : undefined;
  const listLabel = label ?? messages.steps;

  if (layout === "vertical") {
    return (
      <VerticalSteps
        steps={steps}
        statuses={statuses}
        currentIndex={currentIndex}
        label={listLabel}
        handleClick={handleClick}
        className={className}
        classNames={classNames}
        slots={slots}
        rest={rest}
      />
    );
  }

  const compact = layout === "compact";
  // Faixa que estoura sem etapa clicável não tem onde parar o Tab: o foco na
  // própria faixa deixa rolar pelas setas do teclado. Focável, ela vira uma
  // região com o nome da lista, para o leitor de tela não anunciar um foco mudo.
  const focusableStrip = !clickable && (edges.start || edges.end);
  return (
    <div {...rest} data-slot="stepper" className={cn("flow-root", className)}>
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
            // O fio segue a posição, não o estado: cheio até a etapa atual.
            const passed = index < currentIndex;
            return compact ? (
              <li
                key={step.id}
                aria-current={index === currentIndex ? "step" : undefined}
                className={cn(
                  "relative flex min-w-0 flex-1 md:min-w-auto md:pt-3.5",
                  classNames?.step,
                )}
                data-status={status}
              >
                {/* Fio do topo (só a partir de md): cheio até a etapa atual. */}
                <span
                  aria-hidden
                  className={cn(
                    "absolute inset-x-0 top-0 hidden h-0.5 overflow-hidden bg-border md:block",
                    classNames?.connector,
                  )}
                >
                  <ConnectorFill filled={index <= currentIndex} axis="x" />
                </span>
                <StepHead
                  step={step}
                  status={status}
                  index={index}
                  onClick={handleClick(step.id)}
                  classNames={classNames}
                  slots={slots}
                />
              </li>
            ) : (
              <li
                key={step.id}
                aria-current={index === currentIndex ? "step" : undefined}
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
                  slots={slots}
                />
                {!last && (
                  <>
                    <HorizontalConnector
                      filled={passed}
                      className={cn("hidden md:flex", classNames?.connector)}
                    />
                    <VerticalConnector
                      filled={passed}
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
