import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type KeyboardEvent,
  type ReactNode,
  type RefObject,
} from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

import { ActionButton, type IdlessAction } from "../../actions/action-bar/action-button";
import { Button } from "../../actions/button/button";
import { useAnnounce } from "../../../lib/announcer";
import {
  hasContent,
  renderSlot,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { readQuery } from "../../../lib/display-store";
import { textOf } from "../../../lib/item-text";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { observeResize } from "../../../lib/resize-store";
import { useShellGeometry } from "../../../lib/shell-geometry";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import {
  tourCutout,
  tourPosition,
  type TourPlacement,
  type TourRect,
  type TourResolvedPlacement,
} from "./tour-position";

export type { TourPlacement, TourResolvedPlacement } from "./tour-position";

/**
 * As partes do `Tour`, para `classNames`: `backdrop` (o fundo escurecido, com
 * o recorte do alvo), `highlight` (o contorno em volta do alvo), `title`,
 * `description`, `content` (o conteúdo próprio do passo), `footer` (a linha
 * do contador e dos botões), `counter` e `actions`. A raiz (`className`) é o
 * cartão.
 */
export const tourParts = [
  "backdrop",
  "highlight",
  "title",
  "description",
  "content",
  "footer",
  "counter",
  "actions",
] as const;
export type TourPart = (typeof tourParts)[number];

/** Os `data-*` de estado do `Tour`, para estilo por CSS. */
export const tourStates = [
  {
    part: "root",
    attr: "data-placement",
    values: ["top", "bottom", "start", "end", "center", "sheet"],
    when: "Onde o cartão ficou: um lado do alvo, o centro (passo sem alvo) ou a folha da tela estreita.",
  },
  { part: "root", attr: "data-step", when: "A posição do passo à vista, de 1." },
  { part: "root", attr: "data-last", when: "O último passo: o botão de avançar conclui." },
] as const satisfies readonly StateAttribute<TourPart>[];

/** O alvo de um passo: seletor CSS, `ref` ou função que devolve o elemento. */
export type TourTarget = string | RefObject<Element | null> | (() => Element | null | undefined);

/** Um passo do passeio. */
export interface TourStep {
  /** Chave estável do passo; sem ela, vale a posição. */
  id?: string;
  /**
   * O que o passo mostra: um seletor CSS (`"#novo-pedido"`), um `ref` ou uma
   * função que devolve o elemento. Sem alvo, o cartão fica no centro da tela
   * (a abertura e o fim do passeio). Alvo que não existe na tela é pulado, com
   * aviso em dev.
   */
  target?: TourTarget;
  /** O título do cartão; é o nome acessível do passo. */
  title: ReactNode;
  /** O texto do `title` quando ele é nó: é o que o leitor de tela anuncia. */
  textValue?: string;
  /** A frase que explica o que a pessoa vê. */
  description?: ReactNode;
  /** Conteúdo próprio entre o texto e os botões (uma imagem, um atalho). */
  content?: ReactNode;
  /** O lado do alvo em que o cartão fica; sem espaço, o kit troca de lado. Padrão: `bottom`. */
  placement?: TourPlacement;
  /**
   * Ações extras do passo, antes de Voltar e Próximo ("Ver um exemplo", "Abrir
   * a ajuda"), no formato das ações do kit.
   */
  actions?: ReadonlyArray<IdlessAction>;
  /**
   * Deixa clicar e digitar no alvo com o passeio aberto ("clique aqui para
   * criar o primeiro pedido"). Vence o `interactive` do `Tour`.
   */
  interactive?: boolean;
}

/** O que o slot `card` recebe: o passo, a posição e o que anda pelo passeio. */
export interface TourCardVars {
  step: TourStep;
  /** A posição do passo, de 0. */
  index: number;
  /** Quantos passos o passeio tem. */
  count: number;
  isFirst: boolean;
  isLast: boolean;
  /** Vai ao passo anterior; no primeiro, não faz nada. */
  previous: () => void;
  /** Vai ao passo seguinte; no último, conclui. */
  next: () => void;
  /** Vai a um passo pela posição. */
  goTo: (index: number) => void;
  /** Fecha sem concluir (`onSkip`). */
  skip: () => void;
  /** Fecha concluindo (`onFinish`). */
  finish: () => void;
}

export interface TourProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "title">, KitCommonProps {
  /** Os passos, na ordem. */
  steps: ReadonlyArray<TourStep>;
  /** Passeio aberto (controlado). */
  open?: boolean;
  /**
   * Começa aberto (não controlado). Com `storageKey`, só abre para quem ainda
   * não viu. Padrão: `false`.
   */
  defaultOpen?: boolean;
  /** Pedido de abrir ou fechar (concluir, pular, Esc). */
  onOpenChange?: (open: boolean) => void;
  /** A posição do passo à vista, de 0 (controlado). */
  step?: number;
  /** O passo inicial (não controlado). Padrão: `0`. */
  defaultStep?: number;
  /** Chamado com a posição do passo a cada troca. */
  onStepChange?: (step: number) => void;
  /** A pessoa chegou ao fim e concluiu. */
  onFinish?: () => void;
  /** A pessoa saiu antes do fim (Pular ou Esc); recebe a posição em que estava. */
  onSkip?: (step: number) => void;
  /**
   * Lembra que a pessoa já viu: ao concluir ou pular, o kit grava esta chave
   * no `localStorage`, e o `defaultOpen` deixa de abrir o passeio nas
   * próximas visitas. Para mostrar de novo, abra pelo `open` controlado (ou
   * apague a chave). Sem `localStorage` (servidor, modo privado), não lembra.
   *
   * @example
   * <Tour steps={steps} defaultOpen storageKey="tour-painel-v1" />
   */
  storageKey?: string;
  /**
   * Deixa clicar e digitar no alvo de todos os passos. Padrão: `false` (o
   * alvo fica à vista, mas só o cartão recebe clique e foco).
   */
  interactive?: boolean;
  /** A folga, em px, entre o alvo e o contorno do destaque. Padrão: `6`. */
  padding?: number;
  /** Nome acessível do passeio quando o título do passo não é texto. Padrão: o das mensagens. */
  label?: string;
  /** Classes do cartão. */
  className?: string;
  /** Classes por parte (`tourParts`). */
  classNames?: ClassNames<TourPart>;
  /**
   * `card` troca o conteúdo do cartão inteiro e recebe o passo, a posição e as
   * funções que andam pelo passeio (`TourCardVars`), mais o padrão
   * (`renderDefault`). O kit segue cuidando da posição, do destaque, do foco
   * e do teclado.
   */
  slots?: Slots<{ card: TourCardVars }>;
}

// Quantos quadros o passo espera o alvo aparecer (uma tela que monta depois
// do passeio, um painel que abre) antes de pular: cerca de meio segundo.
const TARGET_FRAMES = 30;
const GAP = 12;
const EDGE = 12;
const SHEET_BELOW = 480;
const HIGHLIGHT_RADIUS = 10;

function resolveTarget(target: TourTarget | undefined): Element | null {
  if (target === undefined) return null;
  if (typeof target === "string") {
    try {
      return document.querySelector(target);
    } catch {
      warnOnce(`Tour: o seletor "${target}" do \`target\` não é válido; o passo foi pulado.`);
      return null;
    }
  }
  if (typeof target === "function") return target() ?? null;
  return target.current;
}

// Só conta o alvo desenhado: um elemento escondido não tem o que destacar.
const isShown = (element: Element) => element.getClientRects().length > 0;

function readSeen(key: string | undefined): boolean {
  if (!key) return false;
  try {
    return window.localStorage.getItem(key) !== null;
  } catch {
    return false;
  }
}

function writeSeen(key: string | undefined): void {
  if (!key) return;
  try {
    window.localStorage.setItem(key, "1");
  } catch {
    // Sem `localStorage` (modo privado, cota): o passeio só não é lembrado.
  }
}

interface Viewport {
  width: number;
  height: number;
}

const readViewport = (): Viewport => ({ width: window.innerWidth, height: window.innerHeight });

/**
 * O alvo do passo e o retângulo dele na tela, acompanhado enquanto o passeio
 * está aberto: muda quando o alvo muda de tamanho, a página rola ou a tela
 * muda. `status` diz se o alvo ainda é procurado, foi achado ou não existe.
 */
function useTargetRect(
  target: TourTarget | undefined,
  step: number,
  active: boolean,
  padding: number,
) {
  const [state, setState] = useState<{
    status: "pending" | "found" | "missing";
    /** O passo a que a medida pertence: a de outro passo não vale para este. */
    step: number;
    rect: TourRect | null;
    viewport: Viewport;
  }>({ status: "pending", step, rect: null, viewport: { width: 0, height: 0 } });

  useLayoutEffect(() => {
    if (!active) return;
    let frame = 0;
    let tries = 0;
    let stops: Array<() => void> = [];
    const measure = (element: Element | null) => {
      const viewport = readViewport();
      if (!element) {
        setState({ status: "found", step, rect: null, viewport });
        return;
      }
      const box = element.getBoundingClientRect();
      const rect = {
        top: box.top - padding,
        left: box.left - padding,
        width: box.width + padding * 2,
        height: box.height + padding * 2,
      };
      setState((current) =>
        current.status === "found" &&
        current.step === step &&
        current.rect &&
        current.rect.top === rect.top &&
        current.rect.left === rect.left &&
        current.rect.width === rect.width &&
        current.rect.height === rect.height &&
        current.viewport.width === viewport.width &&
        current.viewport.height === viewport.height
          ? current
          : { status: "found", step, rect, viewport },
      );
    };
    const follow = (element: Element | null) => {
      const update = () => {
        cancelAnimationFrame(frame);
        frame = requestAnimationFrame(() => measure(element));
      };
      window.addEventListener("resize", update);
      // Na captura: o alvo pode estar num rolador de dentro (o `main` da casca).
      window.addEventListener("scroll", update, { capture: true, passive: true });
      stops = [
        () => window.removeEventListener("resize", update),
        () => window.removeEventListener("scroll", update, { capture: true }),
      ];
      if (element) stops.push(observeResize(element, update));
    };
    const find = () => {
      if (target === undefined) {
        measure(null);
        follow(null);
        return;
      }
      const element = resolveTarget(target);
      if (element && isShown(element)) {
        // O alvo fora da vista vem ao meio dela; o rolador é o que o contém
        // (o `main` da casca ou o documento). Sem animar com movimento reduzido.
        const box = element.getBoundingClientRect();
        const viewport = readViewport();
        const visible =
          box.top >= 0 &&
          box.left >= 0 &&
          box.bottom <= viewport.height &&
          box.right <= viewport.width;
        if (!visible) {
          element.scrollIntoView({
            block: "center",
            inline: "nearest",
            behavior: readQuery("(prefers-reduced-motion: reduce)") === true ? "instant" : "smooth",
          });
        }
        measure(element);
        follow(element);
        return;
      }
      tries += 1;
      if (tries > TARGET_FRAMES) {
        setState((current) => ({ ...current, step, status: "missing" }));
        return;
      }
      frame = requestAnimationFrame(find);
    };
    setState((current) => ({ ...current, step, status: "pending" }));
    find();
    return () => {
      cancelAnimationFrame(frame);
      stops.forEach((stop) => stop());
    };
  }, [target, step, active, padding]);

  // Entre a troca de passo e a primeira medida dele, o estado ainda é do
  // passo anterior: conta como "procurando".
  return state.step === step ? state : { ...state, status: "pending" as const };
}

/**
 * Passeio guiado: uma sequência de passos que mostram a tela a quem chega,
 * cada um com o alvo em destaque (o resto escurece) e um cartão ao lado com
 * título, texto, contador e os botões Voltar, Próximo e Pular. Passo sem alvo
 * fica no centro, para a abertura e o fim. O cartão troca de lado quando não
 * cabe e, em tela estreita, vira folha na borda oposta ao alvo.
 *
 * O foco fica preso no cartão e volta de onde saiu ao fechar; ← e → andam
 * pelos passos, Esc pula, e cada passo é anunciado ao leitor de tela. Aberto
 * e passo são controlados ou não. Com `storageKey`, o passeio só abre sozinho
 * para quem ainda não viu.
 *
 * `padding`, `interactive`, `className`, `classNames` e `slots` aceitam
 * padrão pelo `KitDefaults` (chave `Tour`).
 *
 * @example
 * <Tour
 *   defaultOpen
 *   storageKey="tour-pedidos-v1"
 *   steps={[
 *     { title: "Boas-vindas", description: "Em quatro passos você conhece o painel." },
 *     { target: "#novo-pedido", title: "Novo pedido", description: "Comece por aqui." },
 *   ]}
 * />
 */
export function Tour(allProps: TourProps) {
  const {
    steps,
    open: openProp,
    defaultOpen = false,
    onOpenChange,
    step: stepProp,
    defaultStep = 0,
    onStepChange,
    onFinish,
    onSkip,
    storageKey,
    interactive = false,
    padding = 6,
    label,
    className,
    classNames,
    slots,
    style,
    ...rest
  } = useKitDefaults("Tour", allProps);
  const { messages } = useKit();
  const { insets } = useShellGeometry();
  const announce = useAnnounce();
  const titleId = useId();
  const descriptionId = useId();

  // Com `storageKey`, o `defaultOpen` espera a leitura do `localStorage`: no
  // servidor e na hidratação o passeio nasce fechado.
  const [open, setOpenState] = useControllableState({
    value: openProp,
    defaultValue: defaultOpen && !storageKey,
    onChange: onOpenChange,
    name: "Tour.open",
  });
  const setOpenRef = useRef(setOpenState);
  setOpenRef.current = setOpenState;
  useEffect(() => {
    if (defaultOpen && storageKey && openProp === undefined && !readSeen(storageKey)) {
      setOpenRef.current(true);
    }
    // Só na montagem: a decisão de abrir sozinho é da primeira visita à tela.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const count = steps.length;
  const [rawIndex, setIndex] = useControllableState({
    value: stepProp,
    defaultValue: defaultStep,
    onChange: onStepChange,
    name: "Tour.step",
  });
  const index = Math.min(Math.max(rawIndex, 0), Math.max(count - 1, 0));
  const current = steps[index];
  const isFirst = index === 0;
  const isLast = index === count - 1;
  // Para onde a pessoa ia: o passo sem alvo na tela é pulado nessa direção.
  const direction = useRef<1 | -1>(1);

  const close = useCallback(
    (how: "finish" | "skip") => {
      writeSeen(storageKey);
      setOpenState(false);
      if (how === "finish") onFinish?.();
      else onSkip?.(index);
    },
    [storageKey, setOpenState, onFinish, onSkip, index],
  );
  const finish = useCallback(() => close("finish"), [close]);
  const skip = useCallback(() => close("skip"), [close]);
  const goTo = useCallback(
    (next: number) => {
      if (next < 0 || next >= count) return;
      direction.current = next < index ? -1 : 1;
      setIndex(next);
    },
    [count, index, setIndex],
  );
  const next = useCallback(
    () => (isLast ? finish() : goTo(index + 1)),
    [isLast, finish, goTo, index],
  );
  const previous = useCallback(() => goTo(index - 1), [goTo, index]);

  const active = open && current !== undefined;
  const { status, rect, viewport } = useTargetRect(current?.target, index, active, padding);

  // Alvo que não existe: avisa em dev e segue para o próximo passo com alvo,
  // na direção em que a pessoa ia; sem nenhum, o passeio termina.
  useEffect(() => {
    if (!active || status !== "missing") return;
    warnOnce(
      `Tour: o alvo do passo ${index + 1} não está na tela; o passo foi pulado. Confira o \`target\` (seletor, ref ou função) ou tire o passo quando a peça não aparece.`,
    );
    const target = index + direction.current;
    if (target < 0 || target >= count) {
      // Sem para onde ir nessa direção: tenta a outra uma vez; no fim, fecha.
      if (direction.current === -1 && index + 1 < count) {
        direction.current = 1;
        setIndex(index + 1);
      } else {
        finish();
      }
      return;
    }
    setIndex(target);
  }, [active, status, index, count, setIndex, finish]);

  // Passeio sem passos não tem o que mostrar: avisa em vez de abrir vazio.
  useEffect(() => {
    if (open && count === 0) warnOnce("Tour: `steps` vazio; o passeio não tem o que mostrar.");
  }, [open, count]);

  // O foco entra no botão de avançar: Enter segue o passeio sem caçar o botão.
  const primaryRef = useRef<HTMLButtonElement>(null);
  const [card, setCard] = useState<HTMLDivElement | null>(null);
  const [cardSize, setCardSize] = useState<{ width: number; height: number } | null>(null);
  useLayoutEffect(() => {
    if (!card) return;
    const measure = () =>
      setCardSize((size) =>
        size && size.width === card.offsetWidth && size.height === card.offsetHeight
          ? size
          : { width: card.offsetWidth, height: card.offsetHeight },
      );
    measure();
    return observeResize(card, measure);
  }, [card, index]);

  const shown = active && status === "found";
  const titleText = current ? textOf(current.title, current.textValue, undefined) : undefined;
  // Cada passo é anunciado: o diálogo é o mesmo, e o leitor de tela não relê
  // o título que só mudou de texto.
  useEffect(() => {
    if (!shown || !current) return;
    const position = messages.tourCounter(index + 1, count);
    announce(titleText ? `${position}: ${titleText}` : position);
    // O anúncio é do passo que entra, não de cada render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [shown, index]);

  if (!active || !current) return null;

  const inset = {
    top: insets.top + EDGE,
    right: insets.right + EDGE,
    bottom: insets.bottom + EDGE,
    left: insets.left + EDGE,
  };
  const position =
    shown && cardSize
      ? tourPosition({
          target: rect,
          card: cardSize,
          viewport,
          placement: current.placement,
          gap: GAP,
          inset,
          sheetBelow: SHEET_BELOW,
        })
      : null;
  const sheet = viewport.width > 0 && viewport.width < SHEET_BELOW;
  const stepInteractive = current.interactive ?? interactive;
  const vars: TourCardVars = {
    step: current,
    index,
    count,
    isFirst,
    isLast,
    previous,
    next,
    goTo,
    skip,
    finish,
  };

  // ← e → andam pelos passos, fora de um campo (lá, a seta é do texto).
  const keys = (event: KeyboardEvent<HTMLDivElement>) => {
    const from = event.target as HTMLElement;
    if (from.closest("input, textarea, select, [contenteditable=true]")) return;
    if (event.key === "ArrowRight") {
      event.preventDefault();
      next();
    } else if (event.key === "ArrowLeft") {
      event.preventDefault();
      previous();
    }
  };

  const renderCard = (): ReactNode => (
    <>
      <div className="flex flex-col gap-1.5">
        <DialogPrimitive.Title
          id={titleId}
          data-slot="tour-title"
          className={cn("text-heading text-balance text-foreground", classNames?.title)}
        >
          {current.title}
        </DialogPrimitive.Title>
        {hasContent(current.description) && (
          <DialogPrimitive.Description
            id={descriptionId}
            data-slot="tour-description"
            className={cn("text-body text-pretty text-muted-foreground", classNames?.description)}
          >
            {current.description}
          </DialogPrimitive.Description>
        )}
      </div>
      {hasContent(current.content) && (
        <div data-slot="tour-content" className={classNames?.content}>
          {current.content}
        </div>
      )}
      <div
        data-slot="tour-footer"
        className={cn("flex flex-wrap items-center gap-x-3 gap-y-2", classNames?.footer)}
      >
        {count > 1 && (
          <span
            data-slot="tour-counter"
            // O anúncio de cada passo já diz a posição.
            aria-hidden
            className={cn("text-meta text-muted-foreground tabular-nums", classNames?.counter)}
          >
            {messages.tourCounter(index + 1, count)}
          </span>
        )}
        <div
          data-slot="tour-actions"
          className={cn(
            "ms-auto flex flex-wrap items-center justify-end gap-2",
            classNames?.actions,
          )}
        >
          {!isLast && (
            <Button variant="text" color="neutral" size="sm" onClick={skip}>
              {messages.skip}
            </Button>
          )}
          {current.actions?.map((action, position) =>
            action.show === false ? null : (
              <ActionButton
                key={action.id ?? position}
                action={action}
                variant="outlined"
                color="neutral"
                size="sm"
              />
            ),
          )}
          {!isFirst && (
            <Button variant="outlined" color="neutral" size="sm" onClick={previous}>
              {messages.back}
            </Button>
          )}
          <Button ref={primaryRef} variant="flat" color="primary" size="sm" onClick={next}>
            {isLast ? messages.tourFinish : messages.next}
          </Button>
        </div>
      </div>
    </>
  );

  return (
    <DialogPrimitive.Root
      open
      // Com o alvo clicável, o resto da página segue vivo e só o foco fica preso.
      modal={stepInteractive ? "trap-focus" : true}
      // O clique fora não fecha: o passeio sai por Pular, Concluir ou Esc.
      disablePointerDismissal
      onOpenChange={(nextOpen) => {
        if (!nextOpen) skip();
      }}
    >
      <DialogPrimitive.Portal>
        <div
          data-slot="tour-backdrop"
          aria-hidden
          style={
            shown
              ? {
                  clipPath: `path(evenodd, "${tourCutout(viewport, rect, HIGHLIGHT_RADIUS)}")`,
                }
              : undefined
          }
          className={cn(
            "motion-overlay fixed inset-0 z-50 bg-black/55",
            // O recorte acompanha o alvo sem saltar; parado com movimento reduzido.
            "transition-[clip-path] duration-(--duration-base) ease-enter motion-reduce:transition-none",
            classNames?.backdrop,
          )}
        />
        {/* Sem `interactive`, uma camada transparente cobre também o buraco:
            o alvo fica à vista, mas não recebe clique. */}
        {!stepInteractive && <div aria-hidden className="fixed inset-0 z-50" />}
        {shown && rect && (
          <div
            data-slot="tour-highlight"
            aria-hidden
            style={{ top: rect.top, left: rect.left, width: rect.width, height: rect.height }}
            className={cn(
              "pointer-events-none fixed z-50 rounded-[10px] ring-2 ring-primary",
              "transition-[top,left,width,height] duration-(--duration-base) ease-enter motion-reduce:transition-none",
              classNames?.highlight,
            )}
          />
        )}
        <DialogPrimitive.Popup
          {...rest}
          ref={(node) => {
            setCard(node);
            const { ref } = rest;
            if (typeof ref === "function") ref(node);
            else if (ref) ref.current = node;
          }}
          data-slot="tour"
          initialFocus={primaryRef}
          data-placement={position?.placement}
          data-step={index + 1}
          data-last={isLast || undefined}
          aria-label={titleText === undefined ? (label ?? messages.tour) : undefined}
          onKeyDown={(event) => {
            rest.onKeyDown?.(event);
            if (!event.defaultPrevented) keys(event);
          }}
          style={{
            ...style,
            top: position?.top ?? 0,
            left: position?.left ?? 0,
            // Antes da primeira medida, transparente: o cartão não pisca no canto, e
            // segue focável e na árvore de acessibilidade (o foco inicial não se perde).
            opacity: position ? undefined : 0,
            width: sheet ? viewport.width - inset.left - inset.right : undefined,
          }}
          className={cn(
            "fixed z-50 flex w-88 max-w-[calc(100vw---spacing(6))] flex-col gap-4 rounded-xl border border-border bg-popover p-4 text-popover-foreground shadow-lg outline-none",
            "transition-[top,left] duration-(--duration-base) ease-enter motion-reduce:transition-none",
            className,
          )}
        >
          {renderSlot(slots?.card, vars, renderCard)}
        </DialogPrimitive.Popup>
      </DialogPrimitive.Portal>
    </DialogPrimitive.Root>
  );
}
