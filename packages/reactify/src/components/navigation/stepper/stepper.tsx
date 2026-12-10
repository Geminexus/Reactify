import {
  useCallback,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
} from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames, Slots, SlotProps, StateAttribute } from "../../../lib/customization";
import type { ButtonProps } from "../../actions/button/button";
import type { ReasonTooltipProps } from "../../actions/button/button-parts";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useControllableState } from "../../../lib/use-controllable-state";
import { observeResize, resizeBatch } from "../../../lib/resize-store";
import type { Responsive } from "../../../lib/breakpoints";
import { useElementSize, useResponsiveValue } from "../../../lib/use-container-display";
import { overflowsInline } from "../../../hooks/use-overflow-edges";
import { useScrollRegion, type ScrollRegion } from "../../../lib/use-scroll-region";
import { StepperStrip, VerticalSteps, stepperRootClass } from "./stepper-parts";
import { StepperWizard } from "./stepper-wizard";

export interface StepConfig {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  /** Ícone da bolinha enquanto a etapa não está concluída nem com erro (padrão: o número). */
  icon?: ReactNode;
  /** A etapa tem um problema a resolver; a bolinha vira o ícone de perigo. */
  error?: boolean;
  /**
   * A etapa não está disponível: não pode ser a atual nem trocar no clique.
   * `true` a tira do alcance (botão nativo desabilitado, quando clicável); um
   * texto é o motivo: a etapa clicável segue focável, mostra o motivo numa
   * dica (mouse, foco e toque), é lida com "Indisponível: <motivo>" e o clique
   * não troca nada. Com `clickable="visited"` (ou `true`), a etapa `disabled`
   * anterior à atual também vira botão, sempre inerte: com motivo, segue a
   * regra acima; com `true`, é o botão nativo desabilitado.
   */
  disabled?: boolean | string;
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

/** Variáveis do slot `step`: as da etapa e o clique dela. */
export interface StepItemSlotVars extends StepSlotVars {
  /** Pede a troca para esta etapa (o clique do kit); `undefined` quando a etapa não é clicável. */
  onSelect?: () => void;
}

/**
 * Slots: `indicator` (o conteúdo da bolinha), `content` (o bloco de texto
 * inteiro da etapa) e `step` (a etapa inteira: bolinha, textos e o botão, no
 * `li` do kit).
 */
export type StepperSlots = Slots<{
  indicator: StepSlotVars;
  content: StepSlotVars;
  step: StepItemSlotVars;
}>;

/** As props do botão do assistente que a instância troca (`slotProps.back` e `next`). */
export type StepperButtonSlotProps = Pick<
  ButtonProps,
  "variant" | "color" | "rounded" | "className" | "classNames" | "prependIcon" | "appendIcon"
>;

/** As subpeças do kit que o Stepper desenha, para o `slotProps`. */
export interface StepperSlotProps {
  /** A dica do motivo da etapa `disabled` com texto: `side`, `align`, `className`, `classNames`. */
  tooltip: ReasonTooltipProps;
  /** O botão Voltar do assistente: `variant`, `color`, `rounded`, `className`, `classNames`. */
  back: StepperButtonSlotProps;
  /** O botão Continuar do assistente (também o Concluir, na última etapa): as mesmas props do `back`. */
  next: StepperButtonSlotProps;
  /** Só o Concluir (o botão da última etapa): soma ao `next` e vence nele. */
  finish: StepperButtonSlotProps;
}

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
   * `horizontal` (padrão): em linha, com bolinha, título e seta entre as
   * etapas; quando elas não cabem na largura da peça, vira o desenho do
   * `compact` (no servidor e antes da medida, vale o `horizontal`).
   * `compact`: etapas lado a lado com um fio no topo, para espaço apertado;
   * sem espaço, a faixa rola na horizontal, com a ponta esmaecida, e a etapa
   * atual fica à vista. `vertical`: coluna com a linha de ligação entre as
   * bolinhas, o único que empilha. O desenho em vigor sai em `data-layout`.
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
   * do topo no `compact`), `head` (a área da etapa, que é o botão quando ela é
   * clicável), `optional` (o "Opcional") e `content` (o `StepConfig.content`). O fio é cheio até a etapa atual, qualquer que seja o
   * estado das etapas antes dela (também depois de uma com erro): a seta do
   * `horizontal`, o fio do topo do `compact` e a linha do `vertical` recebem
   * a mesma classe. No
   * assistente, `header` é o cabeçalho com a lista de etapas, `panel` é a
   * região do painel e `actions`, a linha de botões. A etapa `disabled` com
   * motivo leva `aria-disabled="true"`: é o gancho de estilo dela.
   */
  classNames?: ClassNames<StepperPart>;
  /**
   * Conteúdo por parte: `indicator` troca o que vai dentro da bolinha (o kit
   * mantém a bolinha), `content` cobre o bloco de texto inteiro (título,
   * descrição, "Opcional" e `content`; o estado lido pelo leitor de tela fica
   * fora dele, com o kit) e `step` cobre a etapa inteira (bolinha, textos e o
   * botão da etapa clicável); o `li`, o fio e o `aria-current` ficam com o
   * kit. Recebe também `onSelect` (o clique do kit, `undefined` se a etapa não
   * é clicável). Chamando o `renderDefault`, o painel do assistente segue
   * nomeado pelo título; sem chamá-lo, é nomeado pelo texto que o app
   * desenha. Em função, recebe `{ index, status, step }` e
   * `renderDefault`.
   */
  slots?: StepperSlots;
  /**
   * Props das subpeças do kit (`StepperSlotProps`): `tooltip`, a dica do motivo
   * da etapa `disabled` com texto, e `back`, `next` e `finish`, os botões do assistente.
   *
   * @example
   * slotProps={{ tooltip: { side: "bottom" } }}
   */
  slotProps?: SlotProps<StepperSlotProps>;
}

/** As partes do Stepper que aceitam classe em `classNames`. */
export const stepperParts = [
  "step",
  "indicator",
  "label",
  "description",
  "connector",
  "head",
  "optional",
  "content",
  "header",
  "panel",
  "actions",
] as const;
export type StepperPart = (typeof stepperParts)[number];

/**
 * Os atributos `data-*` estáveis do Stepper (`StateAttribute`), em cada `step`.
 * A etapa `disabled` com motivo leva também `aria-disabled="true"` no botão
 * (gancho de estilo; `StateAttribute` só descreve `data-*`).
 */
export const stepperStates = [
  {
    part: "root",
    attr: "data-layout",
    values: ["horizontal", "compact", "vertical"],
    when: "O desenho em vigor (no assistente, no cabeçalho): o `layout` resolvido pelo breakpoint, com o `horizontal` que não cabe na largura da peça desenhado como `compact`. No servidor e antes da medida, vale o `layout` pedido.",
  },
  {
    part: "root",
    attr: "data-overflow",
    values: ["none", "collapsed"],
    when: "No assistente, o atributo vai no cabeçalho (`stepper-header`), não na raiz. `collapsed`: o `horizontal` não cabe na largura da peça e é desenhado como `compact`. `none`: o desenho pedido cabe (ou o `layout` já é `compact` ou `vertical`).",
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

/**
 * Traz a etapa atual para a vista rolando só a faixa, nunca a página (o
 * `scrollIntoView` rolaria a página na montagem, com o Stepper fora da tela),
 * pelo `reveal` do mecanismo único: rola o mínimo para a etapa ficar fora da
 * ponta esmaecida (a folga é o `scroll-padding` da faixa); já à vista, ou com
 * tudo cabendo, não rola.
 */
function revealCurrentStep(
  scroller: HTMLElement,
  reveal: ScrollRegion["reveal"],
  instant: boolean,
) {
  const head = scroller.querySelector('[aria-current="step"] [data-slot="stepper-head"]');
  if (head) reveal(head, { instant });
}

/**
 * Na montagem, a cada troca de etapa e quando a faixa ou a lista muda de
 * largura (fonte que carrega, janela que estreita), a atual entra na vista.
 * Só a largura conta: aviso sem mudança de largura não desfaz a rolagem feita
 * à mão. A primeira revelação com estouro vai de uma vez (`instant`), sem a
 * faixa deslizar na carga; a troca e o resize seguem a rolagem do CSS (suave,
 * ou sem animação com movimento reduzido).
 */
function useRevealCurrentStep(
  scroller: HTMLElement | null,
  current: string | undefined,
  reveal: ScrollRegion["reveal"],
  overflows: boolean,
) {
  const revealed = useRef(false);
  useLayoutEffect(() => {
    if (!scroller) return;
    revealCurrentStep(scroller, reveal, !revealed.current);
    if (overflows) revealed.current = true;
    // Pelo observer compartilhado, um aviso por elemento: a faixa e a lista
    // que mudam no mesmo aviso revelam uma vez só.
    const widths = new Map<Element, number>();
    let revealedIn = -1;
    const onResize = ({ target, contentRect }: ResizeObserverEntry) => {
      const widthChanged = widths.get(target) !== contentRect.width;
      widths.set(target, contentRect.width);
      if (!widthChanged || revealedIn === resizeBatch()) return;
      revealedIn = resizeBatch();
      revealCurrentStep(scroller, reveal, false);
    };
    const unsubscribe = [scroller, ...scroller.children].map((target) =>
      observeResize(target, onResize),
    );
    return () => unsubscribe.forEach((undo) => undo());
  }, [scroller, current, reveal, overflows]);
}

/**
 * A faixa é a região que rola do mecanismo único (`useScrollRegion`): mede as
 * pontas, esmaece e traz a etapa atual à vista (`useRevealCurrentStep`).
 * Estourando sem etapa clicável (nada focável dentro), vira parada de Tab com
 * o nome da lista, para rolar pelo teclado.
 */
function useStepperScroll(
  steps: ReadonlyArray<StepConfig>,
  current: string | undefined,
  label: string,
  clickableKey: string,
) {
  // O `clickable` entra no conteúdo: etapa que vira botão (ou deixa de ser)
  // refaz a varredura de focáveis da parada de Tab.
  const content = useMemo(() => [steps, clickableKey], [steps, clickableKey]);
  const {
    regionProps: { ref: setRegion, ...regionProps },
    overflows,
    reveal,
  } = useScrollRegion({ content, focusable: "auto", label });
  const [scroller, setScrollerNode] = useState<HTMLDivElement | null>(null);
  const setScroller = useCallback(
    (node: HTMLDivElement | null) => {
      setScrollerNode(node);
      setRegion(node);
    },
    [setRegion],
  );
  useRevealCurrentStep(scroller, current, reveal, overflows);
  return { scroller, setScroller, regionProps };
}

/**
 * O `horizontal` cabe na largura da peça (não na da tela: o Stepper vive em
 * diálogos, cartões e colunas)? Mede pela faixa: em linha, se ela estoura,
 * guarda a largura que faltou e responde `false` (a peça vira `compact`); no
 * `compact`, volta a tentar o `horizontal` só quando a raiz cresce até essa
 * largura (ou quando as etapas mudam), sem laço de medida. A troca acontece
 * no `useLayoutEffect`, antes de pintar. Antes da primeira medida (e no
 * servidor), `true`: vale o layout pedido. Fora do `horizontal`, não mede.
 */
function useHorizontalFits(
  scroller: HTMLElement | null,
  stepsKey: string,
  enabled: boolean,
): boolean {
  const size = useElementSize(enabled ? (scroller?.parentElement ?? null) : null);
  const [fits, setFits] = useState(true);
  const needed = useRef<{ key: string; width: number } | undefined>(undefined);
  useLayoutEffect(() => {
    if (!enabled || !scroller || !size) return;
    if (!fits) {
      const width = needed.current?.key === stepsKey ? needed.current.width : undefined;
      // No `compact`: tenta a linha se não se sabe quanto ela pede, ou se agora cabe.
      if (width === undefined || size.width >= width) setFits(true);
      return;
    }
    if (overflowsInline(scroller)) {
      needed.current = {
        key: stepsKey,
        width: size.width + scroller.scrollWidth - scroller.clientWidth,
      };
      setFits(false);
    }
  }, [enabled, scroller, size, fits, stepsKey]);
  return fits;
}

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
    slotProps,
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
  const listLabel = label ?? messages.steps;
  const { scroller, setScroller, regionProps } = useStepperScroll(
    steps,
    current,
    listLabel,
    clickables.join(),
  );
  const horizontalFits = useHorizontalFits(
    scroller,
    steps.map((step) => step.id).join("|"),
    layout === "horizontal",
  );
  // O `horizontal` sem espaço desenha o `compact`: só o `vertical` empilha.
  const drawn: StepperLayout = layout === "horizontal" && !horizontalFits ? "compact" : layout;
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
          // Etapa com motivo segue focável, mas o clique é recusado.
          if (steps[index].disabled) return;
          if (steps[index].id !== current) setValue(steps[index].id);
        }
      : undefined;
  // No assistente, a raiz (com as props nativas) envolve cabeçalho e painel.
  const overflow = drawn !== layout ? "collapsed" : "none";
  const headerRoot: ComponentProps<"div"> & {
    "data-slot": string;
    "data-layout": StepperLayout;
    "data-overflow": "none" | "collapsed";
  } = wizard
    ? {
        "data-slot": "stepper-header",
        "data-layout": drawn,
        "data-overflow": overflow,
        className: classNames?.header,
      }
    : {
        ...rest,
        "data-slot": "stepper",
        "data-layout": drawn,
        "data-overflow": overflow,
        className: cn(stepperRootClass, className),
      };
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
        slotProps={slotProps}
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
        tooltipProps={slotProps?.tooltip}
        rootProps={headerRoot}
      />,
    );
  }

  return wrap(
    <StepperStrip
      rootProps={headerRoot}
      setScroller={setScroller}
      regionProps={regionProps}
      steps={steps}
      statuses={statuses}
      currentIndex={currentIndex}
      compact={drawn === "compact"}
      label={listLabel}
      handleClick={handleClick}
      titleId={titleId}
      classNames={classNames}
      slots={slots}
      tooltipProps={slotProps?.tooltip}
    />,
  );
}
