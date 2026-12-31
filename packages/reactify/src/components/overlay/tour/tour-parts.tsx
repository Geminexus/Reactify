import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type KeyboardEvent,
  type RefObject,
} from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";

import { ActionButton } from "../../actions/action-bar/action-button";
import { Button } from "../../actions/button/button";
import { hasContent, type ClassNames } from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import { observeResize } from "../../../lib/resize-store";
import { useControllableState } from "../../../lib/use-controllable-state";
import { cn } from "../../../lib/utils";
import { tourCutout, type TourRect } from "./tour-position";
import type { TourCardVars, TourPart, TourProps } from "./tour";

// O estado, as medidas e os pedaços do `Tour`. Interno da peça.

const HIGHLIGHT_RADIUS = 10;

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

type TourStateOptions = Pick<
  TourProps,
  "steps" | "open" | "onOpenChange" | "step" | "onStepChange" | "onFinish" | "onSkip" | "storageKey"
> & { defaultOpen: boolean; defaultStep: number };

/** O aberto e o passo do passeio (controlados ou não), e a navegação entre os passos. */
export function useTourState({
  steps,
  open: openProp,
  defaultOpen,
  onOpenChange,
  step: stepProp,
  defaultStep,
  onStepChange,
  onFinish,
  onSkip,
  storageKey,
}: TourStateOptions) {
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
  return {
    open,
    index,
    count,
    current,
    isFirst,
    isLast,
    direction,
    setIndex,
    finish,
    skip,
    goTo,
    next,
    previous,
  };
}

type TourState = ReturnType<typeof useTourState>;

/**
 * Alvo que não existe: avisa em dev e segue para o próximo passo com alvo, na
 * direção em que a pessoa ia; sem nenhum, o passeio termina. Passeio sem
 * passos também avisa, em vez de abrir vazio.
 */
export function useSkipMissingTarget(
  { open, index, count, direction, setIndex, finish }: TourState,
  active: boolean,
  status: "pending" | "found" | "missing",
): void {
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
  }, [active, status, index, count, direction, setIndex, finish]);

  // Passeio sem passos não tem o que mostrar: avisa em vez de abrir vazio.
  useEffect(() => {
    if (open && count === 0) warnOnce("Tour: `steps` vazio; o passeio não tem o que mostrar.");
  }, [open, count]);
}

/** O tamanho do cartão, medido a cada passo e quando ele muda de tamanho. */
export function useCardSize(
  card: HTMLDivElement | null,
  index: number,
): { width: number; height: number } | null {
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
  return cardSize;
}

/** ← e → andam pelos passos, fora de um campo (lá, a seta é do texto). */
export function stepKeys(
  event: KeyboardEvent<HTMLElement>,
  next: () => void,
  previous: () => void,
): void {
  const from = event.target as HTMLElement;
  if (from.closest("input, textarea, select, [contenteditable=true]")) return;
  if (event.key === "ArrowRight") {
    event.preventDefault();
    next();
  } else if (event.key === "ArrowLeft") {
    event.preventDefault();
    previous();
  }
}

interface TourCardBodyProps {
  vars: TourCardVars;
  titleId: string;
  descriptionId: string;
  /** O botão de avançar, que recebe o foco inicial. */
  primaryRef: RefObject<HTMLButtonElement | null>;
  classNames: ClassNames<TourPart> | undefined;
}

/** O cartão padrão do passo: título, descrição, conteúdo, contador e ações. */
export function TourCardBody({
  vars,
  titleId,
  descriptionId,
  primaryRef,
  classNames,
}: TourCardBodyProps) {
  const { messages } = useKit();
  const { step: current, index, count, isFirst, isLast, previous, next, skip } = vars;
  return (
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
}

interface TourBackdropProps {
  /** O alvo foi achado: o recorte e o contorno aparecem. */
  shown: boolean;
  rect: TourRect | null;
  viewport: { width: number; height: number };
  /** Sem `interactive`: uma camada cobre também o buraco, e o alvo não recebe clique. */
  blocking: boolean;
  classNames: ClassNames<TourPart> | undefined;
}

/** O fundo escurecido com o recorte do alvo, a camada que bloqueia o clique e o contorno. */
export function TourBackdrop({ shown, rect, viewport, blocking, classNames }: TourBackdropProps) {
  return (
    <>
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
      {blocking && <div aria-hidden className="fixed inset-0 z-50" />}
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
    </>
  );
}
