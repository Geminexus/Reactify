import { useId, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type SlotProps,
} from "../../../lib/customization";
import { disabledReasonText } from "../../../lib/disabled-reason";
import { useKit } from "../../../lib/kit-provider";
import { ReasonTooltip } from "../../actions/button/button-parts";
import { KitIcon } from "../../../lib/kit-icon";
import type { KitMessages } from "../../../lib/messages";
import type { ScrollRegionProps } from "../../../lib/use-scroll-region";
import type {
  StepConfig,
  StepperPart,
  StepperSlotProps,
  StepperSlots,
  StepStatus,
} from "./stepper";

/**
 * Classe da raiz do Stepper (solto ou assistente): a faixa que rola não dá à
 * peça a largura de todas as etapas; num pai flex ou numa grade, sem
 * `min-w-0` do app, ela encolhe e a faixa rola por dentro. O `horizontal`
 * segue a largura medida da peça (`useHorizontalFits`), não a da tela.
 */
export const stepperRootClass = "min-w-0 max-w-full";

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
      // Interno: o preenchimento animado do fio; a classe do fio (`connector`) já o alcança.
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
  /** Props da dica do motivo (`slotProps.tooltip`). */
  tooltipProps?: SlotProps<StepperSlotProps>["tooltip"];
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
        "flex size-7 shrink-0 items-center justify-center rounded-full border text-count transition-colors duration-(--duration-base) ease-enter",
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
  const all = flags.includes(status) ? flags : [status, ...flags];
  // Com motivo, "Indisponível: <motivo>" já diz o estado: não repete.
  return disabledReasonText(step.disabled) === undefined
    ? all
    : all.filter((item) => item !== "disabled");
}

function StepText({
  step,
  status,
  index,
  slots,
  classNames,
  titleId,
}: StepPartProps & { titleId?: string }) {
  const { messages } = useKit();
  const muted = status === "upcoming" || status === "disabled";
  const spoken = spokenStatuses(step, status)
    .map((item) => messages[statusMessage[item]])
    .join(", ");
  // O `id` nomeia o painel do assistente: no padrão fica só no título; com o
  // slot `content`, no que o slot desenha (o padrão chamado de dentro dele vem
  // sem `id`, para não repetir).
  const renderDefault = (id?: string) => (
    <>
      <span
        id={id}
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
        <span
          data-slot="stepper-optional"
          className={cn("text-meta text-muted-foreground", classNames?.optional)}
        >
          {messages.stepOptional}
        </span>
      )}
      {hasContent(step.content) && (
        <span data-slot="stepper-content" className={cn("text-meta", classNames?.content)}>
          {step.content}
        </span>
      )}
    </>
  );
  return (
    <span className="flex flex-col gap-0.5 wrap-break-word">
      {slots?.content ? (
        <span id={titleId} className="contents">
          {renderSlot(slots.content, { index, status, step }, () => renderDefault())}
        </span>
      ) : (
        renderDefault(titleId)
      )}
      {/* O estado fica fora do slot `content`: trocar o conteúdo não o apaga. */}{" "}
      {spoken !== "" && <span className="sr-only">({spoken})</span>}
    </span>
  );
}

interface StepHeadProps extends StepPartProps {
  onClick?: () => void;
  className?: string;
  /** `id` do título, que nomeia o painel do assistente. */
  titleId?: string;
}

/**
 * Bolinha e textos; vira `button` nativo quando a etapa é clicável (desabilitado
 * na etapa `disabled`).
 */
export function StepHead({ titleId, ...props }: StepHeadProps) {
  const { slots, index, status, step } = props;
  if (!slots?.step) return <DefaultStepHead {...props} titleId={titleId} />;
  // O `id` nomeia o painel do assistente. Com `renderDefault`, o padrão leva o
  // `id` no título, e o nome do painel segue o título; sem ele, o `id` vai num
  // envoltório sem caixa, que dá o nome do que o app desenhou.
  // Só a primeira chamada leva o `id`: chamado de novo, o padrão não o repete.
  let usedDefault = false;
  const node = renderSlot(slots.step, { index, status, step, onSelect: props.onClick }, () => {
    const first = !usedDefault;
    usedDefault = true;
    return <DefaultStepHead {...props} titleId={first ? titleId : undefined} />;
  });
  return usedDefault ? (
    node
  ) : (
    <span id={titleId} className="contents">
      {node}
    </span>
  );
}

function DefaultStepHead({ onClick, className, titleId, ...part }: StepHeadProps) {
  const { classNames, tooltipProps } = part;
  const { messages } = useKit();
  const reasonId = useId();
  const { step } = part;
  const reason = disabledReasonText(step.disabled);
  const content = (
    <>
      <StepIndicator {...part} />
      <StepText {...part} titleId={titleId} />
    </>
  );
  const layout = cn("flex items-start gap-3 text-start", className);
  // O motivo é lido por inteiro: ao lado do botão, pelo `aria-describedby`
  // (escondido, para não repetir); sem botão, como texto da própria etapa.
  const reasonText = reason !== undefined && (
    <span id={reasonId} aria-hidden={onClick ? true : undefined} className="sr-only">
      {messages.unavailableReason(reason)}
    </span>
  );
  if (!onClick)
    return (
      <span data-slot="stepper-head" className={cn(layout, classNames?.head)}>
        {content}
        {reasonText}
      </span>
    );
  const button = (
    <button
      data-slot="stepper-head"
      type="button"
      onClick={onClick}
      // Com motivo, a etapa fica fora do `disabled` nativo para seguir
      // focável e abrir a dica no teclado; o clique é recusado no Stepper.
      disabled={step.disabled === true}
      aria-disabled={reason !== undefined ? true : undefined}
      aria-describedby={reason !== undefined ? reasonId : undefined}
      className={cn(
        layout,
        "-m-1 cursor-pointer rounded-sm p-1 transition-colors duration-(--duration-fast) ease-enter hover:bg-muted focus-visible:focus-outline disabled:cursor-not-allowed disabled:hover:bg-transparent aria-disabled:cursor-not-allowed aria-disabled:hover:bg-transparent",
        classNames?.head,
      )}
    >
      {content}
    </button>
  );
  if (reason === undefined) return button;
  return (
    <>
      <ReasonTooltip reason={reason} tooltipProps={tooltipProps}>
        {button}
      </ReasonTooltip>
      {reasonText}
    </>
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
    <span aria-hidden className={cn("flex h-7 grow basis-16 items-center gap-1", className)}>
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

interface LinearStepProps extends StepPartProps {
  /** Índice da etapa atual: o fio segue a posição, cheio até ela. */
  currentIndex: number;
  last: boolean;
  compact: boolean;
  onClick?: () => void;
  titleId: string;
}

/** Uma etapa do `horizontal` ou do `compact`, com o fio que a liga à próxima. */
export function LinearStep({
  currentIndex,
  last,
  compact,
  onClick,
  titleId,
  ...part
}: LinearStepProps) {
  const { index, status, classNames } = part;
  // O fio segue a posição, não o estado: cheio até a etapa atual.
  const passed = index < currentIndex;
  return compact ? (
    <li
      aria-current={index === currentIndex ? "step" : undefined}
      className={cn("relative flex flex-1 pt-3.5", classNames?.step)}
      data-status={status}
    >
      {/* Fio do topo: cheio até a etapa atual. */}
      <span
        aria-hidden
        className={cn(
          "absolute inset-x-0 top-0 h-0.5 overflow-hidden bg-border",
          classNames?.connector,
        )}
      >
        <ConnectorFill filled={index <= currentIndex} axis="x" />
      </span>
      <StepHead {...part} onClick={onClick} titleId={titleId} />
    </li>
  ) : (
    <li
      aria-current={index === currentIndex ? "step" : undefined}
      className={cn("relative flex items-start gap-3", !last && "flex-1", classNames?.step)}
      data-status={status}
    >
      {/* O texto para em 240px e quebra; o resto vai para o fio. */}
      <StepHead {...part} onClick={onClick} titleId={titleId} className="max-w-60" />
      {!last && <HorizontalConnector filled={passed} className={classNames?.connector} />}
    </li>
  );
}

interface VerticalStepsProps {
  steps: ReadonlyArray<StepConfig>;
  statuses: StepStatus[];
  /** Índice da etapa atual: os fios até ela ficam cheios. */
  currentIndex: number;
  label: string;
  /** O clique da etapa pelo índice; `undefined` quando ela não é clicável. */
  handleClick: (index: number) => (() => void) | undefined;
  /** `id` do título de cada etapa, que nomeia o painel do assistente. */
  titleId: (index: number) => string;
  classNames?: ClassNames<StepperPart>;
  slots?: StepperSlots;
  tooltipProps?: StepPartProps["tooltipProps"];
  /** Props da raiz: as nativas e o `className` (ou só o `data-slot`, no assistente). */
  rootProps: ComponentProps<"div">;
}

/** O layout `vertical`: coluna de etapas com a linha de ligação entre as bolinhas. */
export function VerticalSteps({
  steps,
  statuses,
  currentIndex,
  label,
  handleClick,
  titleId,
  classNames,
  slots,
  tooltipProps,
  rootProps,
}: VerticalStepsProps): ReactNode {
  return (
    <div {...rootProps}>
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
              onClick={handleClick(index)}
              titleId={titleId(index)}
              classNames={classNames}
              slots={slots}
              tooltipProps={tooltipProps}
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

// No `horizontal`, cada fio parte de 64px e divide o aperto com o título (os
// dois encolhem); o título nunca fica mais estreito que a palavra mais longa
// dele e o fio não fica abaixo de 24px. Se ainda faltar espaço, a peça vira
// `compact` (`useHorizontalFits`), e o `compact` que não cabe rola a faixa em
// vez de sobrepor texto e fio. O `p-2` com `-m-2` deixa à vista o contorno de
// foco da etapa clicável, que a rolagem cortaria; fica na faixa, e não na
// raiz, para a margem e o padding do consumidor valerem (a raiz é
// `flow-root`, então a margem negativa da faixa não colapsa com a dela). A
// ponta com etapas escondidas esmaece pelo mecanismo único (`useScrollRegion`,
// `--scroll-fade-size`), como nas abas; a folga `scroll-px-(--scroll-fade-size)`
// leva a etapa trazida à vista para fora da ponta esmaecida.
const scrollerClass =
  "-m-2 overflow-x-auto overscroll-x-contain p-2 scroll-px-(--scroll-fade-size)";

interface StepperStripProps {
  /** Props da raiz (ou do cabeçalho, no assistente), com `data-layout` e `data-overflow`. */
  rootProps: ComponentProps<"div">;
  setScroller: (element: HTMLDivElement | null) => void;
  /** As props da região que rola (`useScrollRegion`): esmaecimento, `data-scroll-*` e, quando é parada de Tab, `role` e nome. */
  regionProps: Omit<ScrollRegionProps<HTMLDivElement>, "ref">;
  steps: ReadonlyArray<StepConfig>;
  statuses: StepStatus[];
  currentIndex: number;
  compact: boolean;
  label: string;
  handleClick: (index: number) => (() => void) | undefined;
  titleId: (index: number) => string;
  classNames?: ClassNames<StepperPart>;
  slots?: StepperSlots;
  tooltipProps?: StepPartProps["tooltipProps"];
}

/** A faixa do `horizontal` e do `compact`: o contêiner que rola e a lista de etapas. */
export function StepperStrip({
  rootProps,
  setScroller,
  regionProps: { className: regionClass, ...regionData },
  steps,
  statuses,
  currentIndex,
  compact,
  label,
  handleClick,
  titleId,
  classNames,
  slots,
  tooltipProps,
}: StepperStripProps) {
  // Faixa que estoura sem etapa clicável não tem onde parar o Tab: o
  // `regionProps` a torna focável, como região com o nome da lista, para rolar
  // pelas setas do teclado sem o leitor de tela anunciar um foco mudo.
  return (
    <div {...rootProps} className={cn("flow-root", rootProps.className)}>
      {/* Interno (`stepper-scroll`): só rola; a largura e o espaço são da raiz (`className`). */}
      <div
        {...regionData}
        ref={setScroller}
        data-slot="stepper-scroll"
        className={cn(regionClass, scrollerClass, "focus-visible:focus-outline-inset")}
      >
        {/* `min-w-min`: com estouro, a lista cresce até o mínimo das etapas e
            a faixa rola, em vez de as etapas vazarem da lista. */}
        <ol aria-label={label} className={cn("flex min-w-min", compact ? "gap-6" : "gap-3")}>
          {steps.map((step, index) => (
            <LinearStep
              key={step.id}
              step={step}
              status={statuses[index]}
              index={index}
              currentIndex={currentIndex}
              last={index === steps.length - 1}
              compact={compact}
              onClick={handleClick(index)}
              titleId={titleId(index)}
              classNames={classNames}
              slots={slots}
              tooltipProps={tooltipProps}
            />
          ))}
        </ol>
      </div>
    </div>
  );
}
