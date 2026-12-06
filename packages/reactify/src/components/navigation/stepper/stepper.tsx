import {
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames, Slots, StateAttribute } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { observeResize, resizeBatch } from "../../../lib/resize-store";
import type { Responsive } from "../../../lib/breakpoints";
import { useElementSize, useResponsiveValue } from "../../../lib/use-container-display";
import { overflowsInline, useOverflowEdges } from "../../../hooks/use-overflow-edges";
import { LinearStep, VerticalSteps, stepperRootClass } from "./stepper-parts";
import { StepperWizard } from "./stepper-wizard";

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
  /**
   * A etapa está concluída, qualquer que seja a posição: `true` mantém o ✓ ao
   * voltar para uma etapa anterior, e `false` tira o ✓ de uma já passada.
   * Sem ele, conta a posição (as anteriores à atual estão concluídas).
   */
  done?: boolean;
  /** Vence o `clickable` do Stepper nesta etapa (a `disabled` segue inerte). */
  clickable?: boolean;
  /**
   * Conteúdo da etapa quando ela é a atual. Com `panel` em alguma etapa, o
   * Stepper vira assistente: desenha o painel e a linha de ações (Voltar,
   * Continuar e, na última etapa, Concluir). Em função, recebe os
   * `StepperControls` (`next`, `back`, `goTo`, `finish`, `isFirst`, `isLast`).
   */
  panel?: ReactNode | ((controls: StepperControls) => ReactNode);
}

/** O que o painel em função recebe para conduzir o assistente. */
export interface StepperControls {
  /** Valida com `canAdvance` e vai à próxima etapa habilitada; na última, não faz nada. */
  next: () => void;
  /** Volta à etapa habilitada anterior, sem validar. */
  back: () => void;
  /** Vai direto à etapa pelo `id`, sem validar; etapa inexistente ou desabilitada avisa e não troca. */
  goTo: (id: string) => void;
  /** Valida com `canAdvance` e chama `onFinish`. */
  finish: () => void;
  /** Não há etapa habilitada antes da atual. */
  isFirst: boolean;
  /** Não há etapa habilitada depois da atual. */
  isLast: boolean;
}

/**
 * Estado da etapa. Vem da posição (`done`, `current`, `upcoming`), ou de
 * `StepConfig.done` quando a etapa o tem, e, por cima, de `error` (vence) e
 * `disabled`: uma etapa `disabled` já passada perde o "concluída" e vira
 * `disabled`.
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

export interface StepperProps
  extends Omit<ComponentProps<"div">, "children" | "className" | "defaultValue">, KitCommonProps {
  /** As etapas, na ordem: `id`, título, descrição, ícone, estado, conteúdo e painel opcionais. */
  steps: ReadonlyArray<StepConfig>;
  /**
   * `id` da etapa em andamento (controlado); as anteriores contam como
   * concluídas (salvo `done`, `error` e `disabled`). Um `id` inexistente ou
   * desabilitado (aqui ou em `defaultValue`) avisa em dev e mostra a primeira
   * etapa habilitada; sem etapa habilitada, o Stepper não desenha nada.
   */
  value?: string;
  /** Etapa inicial no modo não controlado. Padrão: a primeira etapa habilitada. */
  defaultValue?: string;
  /** Pedido de troca de etapa (clique, Continuar, Voltar, `goTo`), nos dois modos. */
  onValueChange?: (id: string) => void;
  /**
   * Etapas viram botão: `true` todas, `"visited"` só as concluídas (pela
   * posição ou por `done`) e a atual, `false` (padrão) nenhuma.
   * `StepConfig.clickable` vence por etapa. O clique troca a etapa (no
   * controlado, pede por `onValueChange`).
   */
  clickable?: boolean | "visited";
  /**
   * Validação antes de sair da etapa pelo Continuar (e pelo Concluir): recebe
   * o `id` da atual; `false` segura a etapa. Em `Promise`, o botão fica
   * carregando enquanto ela roda, e outro clique não empilha. Se a `Promise`
   * rejeitar, a etapa fica e o botão volta ao normal; o erro é do app (mostre
   * um toast, por exemplo), e o kit só o registra no `console.error` em dev.
   */
  canAdvance?: (id: string) => boolean | Promise<boolean>;
  /**
   * Concluir na última etapa; em `Promise`, o botão fica carregando até ela
   * assentar. Se rejeitar, o botão volta ao normal; o erro é do app (mostre um
   * toast, por exemplo), e o kit só o registra no `console.error` em dev.
   */
  onFinish?: () => void | Promise<unknown>;
  /**
   * Linha de ações do assistente (Voltar, Continuar, Concluir). Padrão `true`;
   * `false` deixa o painel em função conduzir pelos `StepperControls`.
   */
  actions?: boolean;
  /** Rótulo do Voltar. Padrão: `messages.stepperBack` ("Voltar"). */
  backLabel?: string;
  /** Rótulo do Continuar. Padrão: `messages.stepperNext` ("Continuar"). */
  nextLabel?: string;
  /** Rótulo do Concluir. Padrão: `messages.stepperFinish` ("Concluir"). */
  finishLabel?: string;
  /**
   * Painéis do assistente que ficam montados ao trocar de etapa (o digitado
   * num campo não controlado volta com o Voltar). `"visited"` (padrão): os já
   * abertos; `true`: todos desde o início; `false`: só o da etapa atual. O
   * painel guardado fica `hidden`.
   */
  keepMounted?: boolean | "visited";
  /** Nome acessível da lista de etapas. */
  label?: string;
  /**
   * `horizontal` (padrão): em linha, com bolinha, título e seta entre as etapas (quando as etapas não
   * cabem na largura da peça, empilha como o `vertical`; antes da medida e no
   * servidor, empilha abaixo de `md`, 768px, de tela). `compact`: etapas lado a
   * lado com um fio no topo, para espaço apertado (empilha pela mesma regra). `vertical`: coluna com a linha
   * de ligação entre as bolinhas.
   *
   * Aceita valor por breakpoint (`{ base: "compact", lg: "vertical" }`), pela
   * tela ou pelo contêiner em volta (cartão, painel). Resolvido por JS, porque
   * troca a estrutura da lista: no servidor vale o da `base`, e a troca
   * acontece na hidratação.
   */
  layout?: Responsive<StepperLayout>;
  /** Classes da raiz (margem, padding, largura); a rolagem fica num contêiner interno. */
  className?: string;
  /**
   * Classes por parte (`stepperParts`): `step` (cada `li`), `indicator` (a
   * bolinha com o número, o ícone, o ✓ ou o perigo), `label` (o título),
   * `description` (a descrição) e `connector` (o fio entre etapas, incluindo o
   * do topo no `compact`). O fio é cheio até a etapa atual, qualquer que seja o
   * estado das etapas antes dela (também depois de uma com erro). O fio
   * horizontal e o do topo só aparecem em linha (`data-flow="row"`); empilhado,
   * o `horizontal` usa o fio vertical, que recebe a mesma classe: para vencer
   * as classes do kit, use a mesma variante (`stepper-row:flex`). No
   * assistente, `panel` é a região do painel e `actions`, a linha de botões.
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
export const stepperParts = [
  "step",
  "indicator",
  "label",
  "description",
  "connector",
  "panel",
  "actions",
] as const;
export type StepperPart = (typeof stepperParts)[number];

/** Os atributos `data-*` estáveis do Stepper (`StateAttribute`), em cada `step`. */
export const stepperStates = [
  {
    part: "root",
    attr: "data-flow",
    values: ["auto", "row", "stack"],
    when: "Só no `horizontal` e no `compact` (no assistente, no cabeçalho): `row` com as etapas em linha, `stack` empilhadas porque não cabem na largura da peça, `auto` antes da medida (no servidor), quando vale a tela a partir de `md`.",
  },
  {
    part: "step",
    attr: "data-status",
    values: ["done", "current", "upcoming", "error", "disabled"],
    when: "O estado da etapa (`StepStatus`).",
  },
] as const satisfies readonly StateAttribute<StepperPart>[];

/** As props do Stepper que aceitam valor por breakpoint. */
export const stepperResponsiveProps = ["layout"] as const;

/** Concluída por `done`, quando a etapa o tem, ou pela posição antes da atual. */
function isStepDone(step: StepConfig, index: number, currentIndex: number): boolean {
  return step.done ?? index < currentIndex;
}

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
    if (index === currentIndex) return "current";
    return isStepDone(step, index, currentIndex) ? "done" : "upcoming";
  });
}

/** A etapa vira botão? `StepConfig.clickable` vence; `"visited"` aceita concluídas e a atual. */
function isStepClickable(
  step: StepConfig,
  index: number,
  currentIndex: number,
  clickable: boolean | "visited",
): boolean {
  if (step.clickable !== undefined) return step.clickable;
  if (clickable === "visited")
    return index === currentIndex || isStepDone(step, index, currentIndex);
  return clickable;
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
function useRevealCurrentStep(scroller: HTMLElement | null, current: string | undefined) {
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

/** Como a lista linear está desenhada: `auto` antes da medida, `row` em linha, `stack` empilhada. */
type StepperFlow = "auto" | "row" | "stack";

/**
 * Em linha só quando as etapas cabem na largura da peça (não da tela): o
 * Stepper vive em diálogos, cartões e colunas. Mede pela faixa: em linha, se
 * ela estoura, guarda a largura que faltou e empilha; empilhado, volta a
 * tentar a linha quando a raiz cresce até essa largura (ou quando as etapas
 * mudam). A troca acontece no `useLayoutEffect`, antes de pintar. Antes da
 * primeira medida (e no servidor), `auto`: vale a tela a partir de `md`.
 */
function useStepperFlow(scroller: HTMLElement | null, stepsKey: string): StepperFlow {
  const size = useElementSize(scroller?.parentElement ?? null);
  const [flow, setFlow] = useState<StepperFlow>("auto");
  const needed = useRef<{ key: string; width: number } | undefined>(undefined);
  useLayoutEffect(() => {
    if (!scroller || !size) return;
    const width = needed.current?.key === stepsKey ? needed.current.width : undefined;
    if (flow !== "row") {
      // Empilhada: tenta a linha se ainda não se sabe quanto ela pede, ou se agora cabe.
      if (flow === "auto" || width === undefined || size.width >= width) setFlow("row");
      return;
    }
    if (overflowsInline(scroller)) {
      needed.current = {
        key: stepsKey,
        width: size.width + scroller.scrollWidth - scroller.clientWidth,
      };
      setFlow("stack");
    }
  }, [scroller, size, flow, stepsKey]);
  return flow;
}

// Em linha, cada fio parte de 64px e divide o aperto com o
// título (os dois encolhem); o título nunca fica mais estreito que a palavra
// mais longa dele, o fio não fica abaixo de 24px e, se faltar espaço, a peça empilha
// (`useStepperFlow`); até a medida, a faixa interna rola na horizontal em vez
// de sobrepor texto e fio. O `p-2` com `-m-2` deixa à vista o contorno de foco da
// etapa clicável, que a rolagem cortaria; fica na faixa, e não na raiz, para a
// margem e o padding do consumidor valerem (a raiz é `flow-root`, então a
// margem negativa da faixa não colapsa com a dela). A ponta com etapas
// escondidas esmaece em 24px, como nas abas.
const scrollerClass =
  "stepper-row:-m-2 stepper-row:overflow-x-auto stepper-row:overscroll-x-contain stepper-row:p-2 stepper-row:[mask-image:linear-gradient(to_right,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)] [--fade-end:0px] [--fade-start:0px]";

/** Props que só valem no assistente (com `panel` em alguma etapa). */
const wizardOnlyProps = [
  "canAdvance",
  "onFinish",
  "actions",
  "keepMounted",
  "backLabel",
  "nextLabel",
  "finishLabel",
] as const satisfies ReadonlyArray<keyof StepperProps>;

/**
 * Avisos de uso inválido, só em dev. Lê as props da instância, não as dos
 * padrões: `actions` posto no `KitDefaults` não avisa em todo Stepper só
 * cabeçalho.
 */
function warnInvalidUse(props: StepperProps, wizard: boolean, anyClickable: boolean) {
  if (props.value !== undefined && !props.onValueChange && (wizard || anyClickable)) {
    warnOnce(
      "Stepper: `value` sem `onValueChange` congela a etapa: o clique e as ações não trocam nada. Passe `onValueChange` ou use `defaultValue`.",
    );
  }
  const ignored = wizard ? [] : wizardOnlyProps.filter((key) => props[key] !== undefined);
  if (ignored.length > 0) {
    warnOnce(
      `Stepper: ${ignored.map((key) => `\`${key}\``).join(", ")} só vale no assistente, e nenhuma etapa tem \`panel\` (sem \`panel\`, o Stepper é só o cabeçalho). Ponha \`panel\` nas etapas ou tire essas props.`,
    );
  }
}

/**
 * O layout em vigor: troca a estrutura da lista, então por JS, da tela ou do
 * escopo de contêiner em volta; no servidor, o da `base`.
 */
function useStepperLayout(value: Responsive<StepperLayout>): StepperLayout {
  return (
    useResponsiveValue<StepperLayout>(value, {
      fallback: "horizontal",
      label: "Stepper.layout",
    }) ?? "horizontal"
  );
}

/** A primeira etapa habilitada: o padrão do `defaultValue`. */
function firstEnabledStep(steps: ReadonlyArray<StepConfig>): string | undefined {
  return steps.find((step) => !step.disabled)?.id;
}

/**
 * A etapa desenhada como atual: o `value` (ou o estado interno), se é uma
 * etapa habilitada; senão, a primeira habilitada, com aviso em dev (Regra 5:
 * nada quebra). Sem etapa habilitada, `undefined`: o Stepper não desenha nada.
 *
 * `silent`: o valor é o `""` do padrão (montado sem etapas, sem `value` nem
 * `defaultValue`); as etapas que chegam depois não são um uso inválido.
 */
function resolveCurrentStep(
  steps: ReadonlyArray<StepConfig>,
  value: string,
  silent: boolean,
): string | undefined {
  const fallback = firstEnabledStep(steps);
  if (fallback === undefined) {
    warnOnce(
      `Stepper: nenhuma etapa habilitada (${steps.length === 0 ? "`steps` vazio" : "todas `disabled`"}); nada é desenhado. Passe ao menos uma etapa habilitada.`,
    );
    return undefined;
  }
  const target = steps.find((step) => step.id === value);
  if (target && !target.disabled) return value;
  if (silent) return fallback;
  warnOnce(
    `Stepper: a etapa atual "${value}" ${target ? "está desabilitada" : "não existe"}; a primeira etapa habilitada ("${fallback}") fica como atual. Passe em \`value\` ou \`defaultValue\` o \`id\` de uma etapa habilitada.`,
  );
  return fallback;
}

/**
 * Etapas de um fluxo em ordem; o estado vai por ícone e texto, não só por cor.
 * Com `panel` em alguma etapa, vira assistente: painel da etapa atual e linha
 * de ações (Voltar, Continuar, Concluir), sem estado no app.
 *
 * @example
 * <Stepper steps={[{ id: "cart", title: "Carrinho", panel: <Cart /> }, …]} onFinish={placeOrder} />
 *
 * `layout`, `clickable`, `actions`, `keepMounted`, `className`, `classNames` e `slots`
 * aceitam padrão pelo `KitProvider` e pelo `KitDefaults` (chave `Stepper`); as
 * classes somam às da instância. Props nativas vão para a raiz. `layout`
 * aceita valor por breakpoint (`stepperResponsiveProps`).
 */
export function Stepper(allProps: StepperProps) {
  const {
    steps,
    value: valueProp,
    defaultValue,
    onValueChange,
    label,
    layout: layoutProp = "horizontal",
    className,
    classNames,
    slots,
    clickable = false,
    canAdvance,
    onFinish,
    actions = true,
    backLabel,
    nextLabel,
    finishLabel,
    keepMounted = "visited",
    ...rest
  } = useKitDefaults("Stepper", allProps, { layout: "horizontal" });
  const layout = useStepperLayout(layoutProp);
  const { messages } = useKit();
  const [value, setValue] = useControllableState({
    value: valueProp,
    defaultValue: defaultValue ?? firstEnabledStep(steps) ?? "",
    onChange: onValueChange,
    name: "Stepper.value",
  });
  const current = resolveCurrentStep(
    steps,
    value,
    value === "" && valueProp === undefined && defaultValue === undefined,
  );
  const statuses = current === undefined ? [] : stepStatuses(steps, current);
  const currentIndex = steps.findIndex((step) => step.id === current);
  const baseId = useId();
  const titleId = (index: number) => `${baseId}-title-${index}`;
  const wizard = steps.some((step) => step.panel !== undefined);
  const clickables = steps.map((step, index) =>
    isStepClickable(step, index, currentIndex, clickable),
  );
  warnInvalidUse(allProps, wizard, clickables.includes(true));
  const [scroller, setScroller] = useState<HTMLDivElement | null>(null);
  const { edges, measure } = useOverflowEdges(scroller, steps);
  const flow = useStepperFlow(scroller, `${layout}:${steps.map((step) => step.id).join("|")}`);
  useRevealCurrentStep(scroller, current);
  const focusTarget = useRef<string | null>(null);
  // Sem etapa habilitada, já avisado: nada a desenhar (depois dos hooks).
  if (current === undefined) return null;
  // Clicar na etapa desenhada como atual não troca nada, nem quando ela é a
  // primeira habilitada no lugar de um valor inválido (aí o `setValue` não
  // veria o igual e chamaria o `onValueChange`).
  // O clique no cabeçalho não leva o foco ao painel: desarma o pedido de foco
  // de uma ação anterior que o pai controlado recusou.
  const handleClick = (index: number) =>
    clickables[index]
      ? () => {
          focusTarget.current = null;
          if (steps[index].id !== current) setValue(steps[index].id);
        }
      : undefined;
  const listLabel = label ?? messages.steps;
  // No assistente, a raiz (com as props nativas) envolve cabeçalho e painel.
  const headerRoot: ComponentProps<"div"> & { "data-slot": string } = wizard
    ? { "data-slot": "stepper-header" }
    : { ...rest, "data-slot": "stepper", className: cn(stepperRootClass, className) };
  const wrap = (header: ReactNode) =>
    wizard ? (
      <StepperWizard
        steps={steps}
        value={current}
        setValue={setValue}
        currentIndex={currentIndex}
        canAdvance={canAdvance}
        onFinish={onFinish}
        actions={actions}
        labels={{
          back: backLabel ?? messages.stepperBack,
          next: nextLabel ?? messages.stepperNext,
          finish: finishLabel ?? messages.stepperFinish,
        }}
        layout={layout}
        keepMounted={keepMounted}
        titleId={titleId}
        focusTarget={focusTarget}
        header={header}
        className={className}
        classNames={classNames}
        rest={rest}
      />
    ) : (
      header
    );

  if (layout === "vertical") {
    return wrap(
      <VerticalSteps
        steps={steps}
        statuses={statuses}
        currentIndex={currentIndex}
        label={listLabel}
        handleClick={handleClick}
        titleId={titleId}
        classNames={classNames}
        slots={slots}
        rootProps={headerRoot}
      />,
    );
  }

  const compact = layout === "compact";
  // Faixa que estoura sem etapa clicável não tem onde parar o Tab: o foco na
  // própria faixa deixa rolar pelas setas do teclado. Focável, ela vira uma
  // região com o nome da lista, para o leitor de tela não anunciar um foco mudo.
  const focusableStrip = !clickables.includes(true) && (edges.start || edges.end);
  return wrap(
    <div {...headerRoot} data-flow={flow} className={cn("flow-root", headerRoot.className)}>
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
            "flex flex-col stepper-row:min-w-min stepper-row:flex-row",
            compact ? "gap-4 stepper-row:gap-6" : "stepper-row:gap-3",
          )}
        >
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
            />
          ))}
        </ol>
      </div>
    </div>,
  );
}
