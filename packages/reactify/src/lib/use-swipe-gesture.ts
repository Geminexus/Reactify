import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

import { readQuery } from "./display-store";

/** O sentido em que o gesto conta. O eixo sai dele: `left`/`right` é o `x`; `up`/`down`, o `y`. */
export type SwipeDirection = "left" | "right" | "up" | "down";

/** Onde o gesto começa: o documento (padrão), um elemento ou a ref dele. `null` desliga. */
export type SwipeTarget = RefObject<HTMLElement | null> | HTMLElement | null | "document";

/** O andamento do gesto, no sentido de `direction`. */
export interface SwipeProgress {
  /** Quanto o dedo andou (px) no sentido do gesto, contado depois da folga de início; nunca negativo. */
  offset: number;
  /** Velocidade (px/ms) no sentido do gesto; negativa quando o dedo volta. */
  velocity: number;
  /** O tamanho de referência (px) da decisão, de `size`. */
  size: number;
}

/** O fim do gesto, entregue a `onEnd`. */
export interface SwipeEnd extends SwipeProgress {
  /**
   * Se o gesto se confirma: passou de `threshold` do tamanho sem voltar
   * rápido, ou foi rápido (`minVelocity`) no sentido do gesto.
   */
  commit: boolean;
  /** O navegador tomou o toque (`pointercancel`): `commit` é sempre `false`. */
  canceled: boolean;
}

/** O começo do gesto, entregue a `onStart` quando a direção se decide. */
export interface SwipeStart {
  event: PointerEvent;
  /** Movimento reduzido: `onMove` não é chamado (salvo com `moveOnReducedMotion`), e só o fim decide. */
  reducedMotion: boolean;
}

export interface SwipeGestureOptions {
  /** O sentido que conta. O contrário e o eixo cruzado cancelam o gesto. */
  direction: SwipeDirection;
  /** Onde o gesto começa. Padrão: o documento. */
  target?: SwipeTarget;
  /** Padrão: `true`. Desligado, nenhum `pointerdown` é ouvido; um gesto em curso termina. */
  enabled?: boolean;
  /** Os tipos de ponteiro aceitos. Padrão: `["touch"]`. */
  pointerTypes?: readonly string[];
  /** Faixa (px) junto das bordas da tela, no eixo do gesto, onde ele não começa (o "voltar" do sistema). Padrão: `0`. */
  edgeOffset?: number;
  /** Quanto o dedo anda (px) antes de o gesto decidir a direção. Padrão: `12`. */
  slop?: number;
  /** Fração de `size` que confirma o gesto ao soltar. Padrão: `0.4`. */
  threshold?: number;
  /** Velocidade (px/ms) que confirma o gesto ao soltar, antes da fração. Padrão: `0.5`. */
  minVelocity?: number;
  /** O tamanho de referência (px). Padrão: o do alvo no eixo, ou o da tela. */
  size?: () => number;
  /** Outros elementos que ganham o `touch-action` do eixo, como um rolador dentro do alvo (cada rolador corta a herança). */
  touchActionOn?: () => readonly (HTMLElement | null | undefined)[];
  /** Filtro extra no `pointerdown`: `false` não começa o gesto. */
  shouldStart?: (event: PointerEvent) => boolean;
  /** A direção se decidiu: o gesto é seu a partir daqui. */
  onStart?: (start: SwipeStart) => void;
  /** A cada quadro (`requestAnimationFrame`) enquanto o dedo anda; sem render. */
  onMove?: (progress: SwipeProgress) => void;
  /**
   * Chama o `onMove` também com movimento reduzido. Para o gesto em que o que
   * anda segue o dedo e é o único retorno (a linha que desliza e mostra a
   * ação): ali, parar de acompanhar esconderia o que soltar vai fazer. Padrão:
   * `false` (só `onStart` e `onEnd`).
   */
  moveOnReducedMotion?: boolean;
  /** O dedo soltou (ou o navegador cancelou) depois de o gesto começar. */
  onEnd?: (end: SwipeEnd) => void;
}

/** Folga padrão (px) antes de o gesto decidir a direção. */
export const SWIPE_SLOP = 12;
/** Fração padrão do tamanho que confirma o gesto. */
export const SWIPE_THRESHOLD = 0.4;
/** Velocidade padrão (px/ms) que confirma o gesto. */
export const SWIPE_MIN_VELOCITY = 0.5;
// O eixo do gesto precisa vencer o cruzado com folga: o cruzado é rolagem.
const AXIS_LOCK = 1.5;

/**
 * A decisão do gesto enquanto o dedo ainda não andou o bastante: `pending`
 * (espera), `start` (no eixo, no sentido do gesto) ou `cancel` (no eixo
 * cruzado ou no sentido contrário). `along` é o deslocamento no sentido do
 * gesto (positivo quando vai a favor); `across`, o do eixo cruzado.
 */
export function swipeIntent(
  along: number,
  across: number,
  slop = SWIPE_SLOP,
): "pending" | "start" | "cancel" {
  if (Math.max(Math.abs(along), Math.abs(across)) < slop) return "pending";
  return along > 0 && along > Math.abs(across) * AXIS_LOCK ? "start" : "cancel";
}

/**
 * Se o gesto se confirma ao soltar: rápido a favor confirma, rápido contra
 * desiste; devagar, vale a distância (`threshold` do tamanho).
 */
export function swipeCommits(
  { offset, velocity, size }: SwipeProgress,
  threshold = SWIPE_THRESHOLD,
  minVelocity = SWIPE_MIN_VELOCITY,
): boolean {
  if (velocity >= minVelocity) return true;
  if (velocity <= -minVelocity) return false;
  return offset >= size * threshold;
}

const FIELD_SELECTOR =
  "input, textarea, select, [contenteditable]:not([contenteditable=false]), [data-swipe-ignore]";

/**
 * Elementos com arrasto próprio, onde o gesto não começa: o toast (sonner),
 * o slider, a alça do sheet do `Dialog` e todo painel de sobreposição
 * (`role=dialog`: sheet, diálogo, a drawer temporária). Elemento de fora que
 * arrasta sozinho pede `data-swipe-ignore`.
 */
export const SWIPE_OWNERS_SELECTOR =
  "[data-sonner-toast], [data-sonner-toaster], [role=slider], [data-slot=slider], [data-slot=dialog-handle], [role=dialog]";

/**
 * Se o toque começa num elemento que arrasta sozinho (`SWIPE_OWNERS_SELECTOR`)
 * dentro do alvo do gesto. O próprio alvo, ou um ancestral dele, não conta:
 * o painel de uma drawer (`role=dialog`) é o alvo do gesto de fechar.
 */
export function startsOnDragOwner(target: Element, root: Element | null): boolean {
  const owner = target.closest(SWIPE_OWNERS_SELECTOR);
  return owner !== null && !(root && owner.contains(root));
}

// O gesto não começa em campo de texto (nem no que pede `data-swipe-ignore`),
// em elemento com arrasto próprio nem em elemento que rola no mesmo eixo, do
// alvo do toque até a raiz.
function blocksSwipe(target: EventTarget | null, axis: "x" | "y", root: Element | null): boolean {
  if (!(target instanceof Element)) return true;
  if (target.closest(FIELD_SELECTOR)) return true;
  if (startsOnDragOwner(target, root)) return true;
  for (let node: Element | null = target; node; node = node.parentElement) {
    const overflows =
      axis === "x" ? node.scrollWidth > node.clientWidth : node.scrollHeight > node.clientHeight;
    if (overflows) {
      const style = getComputedStyle(node);
      const overflow = axis === "x" ? style.overflowX : style.overflowY;
      if (overflow === "auto" || overflow === "scroll") return true;
    }
    if (node === root) break;
  }
  return false;
}

function resolveTarget(target: SwipeTarget | undefined): HTMLElement | "document" | null {
  if (target === undefined || target === "document") return "document";
  if (target === null) return null;
  return target instanceof HTMLElement ? target : target.current;
}

/**
 * Motor de arrasto: um gesto num sentido (`direction`), por Pointer Events,
 * com trava de eixo, folga de início, faixa de borda, velocidade e decisão
 * ao soltar (distância ou velocidade). Quem usa move o que quiser em
 * `onMove`, chamado por quadro sem render; com movimento reduzido, só
 * `onStart` e `onEnd`. Não começa em campo de texto, em elemento que rola
 * no mesmo eixo nem em elemento com arrasto próprio (toast, slider, alça e
 * painel de sobreposição, `SWIPE_OWNERS_SELECTOR`; outro, marque com
 * `data-swipe-ignore`), e põe o `touch-action` do eixo no alvo (no documento, no
 * `html`) enquanto ligado, para o navegador seguir com a rolagem do outro
 * eixo e o zoom.
 *
 * @example
 * // Arrastar o cartão para a esquerda arquiva a tarefa.
 * const card = useRef<HTMLDivElement>(null);
 * useSwipeGesture({
 *   target: card,
 *   direction: "left",
 *   onMove: ({ offset }) => card.current!.style.translate = `${-offset}px 0`,
 *   onEnd: ({ commit }) => (commit ? archiveTask() : (card.current!.style.translate = "")),
 * });
 */
export function useSwipeGesture(options: SwipeGestureOptions): void {
  const { direction, target, enabled = true } = options;
  // O estado mais recente, lido pelos ouvintes sem religá-los a cada render.
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });
  // O gesto em curso sobrevive a desligar (`enabled`): quem o começou o termina.
  const active = useRef<(() => void) | null>(null);
  useEffect(() => () => active.current?.(), []);

  useEffect(() => {
    if (!enabled || typeof document === "undefined") return;
    const root = resolveTarget(target);
    if (root === null) return;
    const axis = direction === "left" || direction === "right" ? "x" : "y";
    const sign = direction === "right" || direction === "down" ? 1 : -1;
    const along = (event: PointerEvent) => (axis === "x" ? event.clientX : event.clientY);
    const across = (event: PointerEvent) => (axis === "x" ? event.clientY : event.clientX);
    const rootElement = root === "document" ? null : root;
    const measure = () => {
      const custom = latest.current.size?.();
      if (custom !== undefined) return custom;
      if (rootElement) return axis === "x" ? rootElement.offsetWidth : rootElement.offsetHeight;
      return axis === "x" ? window.innerWidth : window.innerHeight;
    };

    // O eixo do gesto fica com a página; o outro e o zoom, com o navegador.
    const touched = [
      rootElement ?? document.documentElement,
      ...(latest.current.touchActionOn?.() ?? []),
    ].filter((node): node is HTMLElement => node != null);
    const previous = touched.map((node) => node.style.touchAction);
    const touchAction = axis === "x" ? "pan-y pinch-zoom" : "pan-x pinch-zoom";
    for (const node of touched) node.style.touchAction = touchAction;

    const track = (down: PointerEvent) => {
      const o = latest.current;
      const slop = o.slop ?? SWIPE_SLOP;
      const startAlong = along(down);
      const startAcross = across(down);
      let phase: "pending" | "dragging" = "pending";
      let offset = 0;
      let velocity = 0;
      let last = startAlong;
      let lastTime = down.timeStamp;
      let frame = 0;
      let reduced = false;
      const progress = (): SwipeProgress => ({ offset, velocity, size: measure() });
      const paint = () => {
        frame = 0;
        latest.current.onMove?.(progress());
      };
      const onMove = (event: PointerEvent) => {
        if (event.pointerId !== down.pointerId) return;
        const moved = (along(event) - startAlong) * sign;
        if (phase === "pending") {
          const intent = swipeIntent(moved, across(event) - startAcross, slop);
          if (intent === "pending") return;
          if (intent === "cancel") return stop();
          phase = "dragging";
          reduced = readQuery("(prefers-reduced-motion: reduce)") === true;
          latest.current.onStart?.({ event, reducedMotion: reduced });
        }
        const elapsed = event.timeStamp - lastTime;
        if (elapsed > 0) velocity = ((along(event) - last) * sign) / elapsed;
        last = along(event);
        lastTime = event.timeStamp;
        offset = Math.max(0, moved - slop);
        const follows = !reduced || latest.current.moveOnReducedMotion === true;
        if (follows && !frame) frame = requestAnimationFrame(paint);
      };
      const onUp = (event: PointerEvent) => {
        if (event.pointerId !== down.pointerId) return;
        const dragging = phase === "dragging";
        stop();
        if (!dragging) return;
        const canceled = event.type === "pointercancel";
        const current = progress();
        const { threshold, minVelocity, onEnd } = latest.current;
        onEnd?.({
          ...current,
          canceled,
          commit: !canceled && swipeCommits(current, threshold, minVelocity),
        });
      };
      // Com o gesto decidido, o `touchmove` cancelado tira o toque do navegador:
      // sem isso, ele rola o eixo livre junto e a inércia dessa rolagem come o
      // próximo toque (o clique não sai). O `pointermove` vem antes do
      // `touchmove` do mesmo movimento, então a fase já está certa aqui.
      const onTouchMove = (event: TouchEvent) => {
        if (phase === "dragging" && event.cancelable) event.preventDefault();
      };
      const stop = () => {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        document.removeEventListener("pointermove", onMove);
        document.removeEventListener("touchmove", onTouchMove);
        document.removeEventListener("pointerup", onUp);
        document.removeEventListener("pointercancel", onUp);
        active.current = null;
      };
      document.addEventListener("pointermove", onMove, { passive: true });
      document.addEventListener("touchmove", onTouchMove, { passive: false });
      document.addEventListener("pointerup", onUp);
      document.addEventListener("pointercancel", onUp);
      active.current = stop;
    };

    const onDown = (event: PointerEvent) => {
      if (active.current) return;
      const o = latest.current;
      if (!(o.pointerTypes ?? ["touch"]).includes(event.pointerType)) return;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      const edge = Math.max(0, o.edgeOffset ?? 0);
      const position = along(event);
      const extent = axis === "x" ? window.innerWidth : window.innerHeight;
      if (position < edge || position > extent - edge) return;
      if (blocksSwipe(event.target, axis, rootElement)) return;
      if (o.shouldStart && !o.shouldStart(event)) return;
      track(event);
    };

    const listener: HTMLElement | Document = rootElement ?? document;
    listener.addEventListener("pointerdown", onDown as EventListener, { passive: true });
    // O navegador decide no `touchstart` se o toque pode ser cancelado: só se já
    // houver ouvinte de `touchmove` não passivo ali. Este marca a área desde
    // que o gesto liga; quem cancela é o ouvinte de cada gesto (`track`).
    const holdTouch = () => {};
    listener.addEventListener("touchmove", holdTouch, { passive: false });
    return () => {
      listener.removeEventListener("touchmove", holdTouch);
      listener.removeEventListener("pointerdown", onDown as EventListener);
      touched.forEach((node, index) => (node.style.touchAction = previous[index] ?? ""));
    };
  }, [enabled, target, direction]);
}
