import { useEffect, useLayoutEffect, useRef, type RefObject } from "react";

import { readQuery } from "../../../lib/display-store";
import type { DrawerLocation } from "./drawer";

// Interno: não sai pela raiz do pacote.

/** Distância padrão (px) da borda da tela em que o gesto não começa: lá nasce o "voltar" do sistema. */
export const SWIPE_EDGE_OFFSET = 24;
/** Quanto o dedo anda (px) antes de o gesto decidir a direção. */
export const SWIPE_SLOP = 12;
/** Fração da largura do painel que, passada ao soltar, deixa a drawer aberta. */
export const SWIPE_OPEN_RATIO = 0.4;
/** Velocidade (px/ms) que abre a drawer ao soltar, mesmo antes da fração. */
export const SWIPE_FLING_VELOCITY = 0.5;
// Prazo (ms) em que o clique sintético do gesto que abriu ainda pode chegar.
const CLICK_SUPPRESS_MS = 400;
// O horizontal precisa vencer o vertical com folga: vertical é rolagem.
const DIRECTION_LOCK = 1.5;

/**
 * A decisão do gesto enquanto o dedo ainda não andou o bastante: `pending`
 * (espera), `open` (horizontal, no sentido que abre a drawer) ou `cancel`
 * (vertical ou no sentido contrário). `sign` é `1` quando abrir é arrastar
 * para a direita (a drawer da esquerda) e `-1` no contrário.
 */
export function swipeIntent(
  dx: number,
  dy: number,
  sign: 1 | -1,
  slop = SWIPE_SLOP,
): "pending" | "open" | "cancel" {
  if (Math.max(Math.abs(dx), Math.abs(dy)) < slop) return "pending";
  return dx * sign > 0 && Math.abs(dx) > Math.abs(dy) * DIRECTION_LOCK ? "open" : "cancel";
}

/** Se a drawer fica aberta ao soltar: passou da fração da largura ou foi rápido no sentido que abre. */
export function swipeShouldOpen(offset: number, width: number, velocity: number): boolean {
  return offset >= width * SWIPE_OPEN_RATIO || velocity >= SWIPE_FLING_VELOCITY;
}

// Onde o gesto não começa: campo de texto, diálogo, drawer já aberta (o
// painel e o fundo dela) e elemento que rola na horizontal (carrossel,
// `ScrollRow`, tabela larga). O toque no fundo de uma drawer aberta é de
// quem fecha: nenhuma outra drawer o trata.
function blocksSwipe(target: EventTarget | null): boolean {
  if (!(target instanceof Element)) return true;
  if (
    target.closest(
      "input, textarea, select, [contenteditable]:not([contenteditable=false]), [role=dialog], [data-slot=drawer], [data-slot=sheet-overlay]",
    )
  )
    return true;
  for (let node: Element | null = target; node; node = node.parentElement) {
    if (node.scrollWidth <= node.clientWidth) continue;
    const overflow = getComputedStyle(node).overflowX;
    if (overflow === "auto" || overflow === "scroll") return true;
  }
  return false;
}

interface Drag {
  pointerId: number;
  startX: number;
  startY: number;
  phase: "pending" | "dragging";
  offset: number;
  lastX: number;
  lastTime: number;
  velocity: number;
}

export interface DrawerSwipeOptions {
  enabled: boolean;
  location: DrawerLocation;
  open: boolean;
  setOpen: (open: boolean) => void;
  /** O painel da temporária (montado ao abrir), que segue o dedo. */
  panel: HTMLElement | null;
  /** A área que rola do shell, que ganha o `touch-action` junto do documento. */
  scroller?: RefObject<HTMLElement | null>;
  edgeOffset?: number;
}

/**
 * Arrastar na tela para abrir a drawer temporária: da esquerda para a direita
 * abre a da esquerda; da direita para a esquerda, a da direita. Só toque
 * (Pointer Events), longe da borda (`edgeOffset`), com trava de direção. O
 * painel segue o dedo por `translate`, sem render a cada movimento; com
 * movimento reduzido, só decide ao soltar.
 */
export function useDrawerSwipe(options: DrawerSwipeOptions) {
  const { enabled, location, scroller, edgeOffset = SWIPE_EDGE_OFFSET } = options;
  // O estado mais recente, lido pelos ouvintes sem religá-los a cada render.
  const latest = useRef(options);
  useLayoutEffect(() => {
    latest.current = options;
  });

  useEffect(() => {
    if (!enabled || typeof document === "undefined") return;
    // A drawer da esquerda (`start`, o `side` do sheet é físico) abre para a direita.
    const sign: 1 | -1 = location === "start" ? 1 : -1;
    let drag: Drag | null = null;
    let frame = 0;
    let reduced = false;
    // Desliga a supressão do clique do gesto que abriu (ver `suppressClick`).
    let releaseClick: (() => void) | null = null;

    // Rolagem vertical e zoom seguem com o navegador; o arrasto horizontal
    // fica com a página, para o gesto não virar `pointercancel`. Vale no
    // documento e na área que rola do shell (cada rolador corta a herança).
    const touched = [document.documentElement, scroller?.current].filter(
      (node): node is HTMLElement => node != null,
    );
    const previous = touched.map((node) => node.style.touchAction);
    for (const node of touched) node.style.touchAction = "pan-y pinch-zoom";

    const panelStyle = (translate: string, transition: string) => {
      const panel = latest.current.panel;
      if (!panel) return;
      panel.style.translate = translate;
      panel.style.transition = transition;
    };
    const paint = () => {
      frame = 0;
      const panel = latest.current.panel;
      if (!drag || !panel) return;
      const width = panel.offsetWidth;
      const hidden = Math.max(0, width - Math.min(drag.offset, width));
      panelStyle(`${-sign * hidden}px 0`, "none");
    };
    const reset = () => {
      if (frame) cancelAnimationFrame(frame);
      frame = 0;
      drag = null;
      // Sem o estilo do dedo, o painel volta à transição do sheet a partir daqui.
      panelStyle("", "");
    };

    // O soltar do gesto que abriu não pode virar "toque fora" no fundo da
    // drawer recém-aberta: engole só o clique que vier dele, uma vez. Um novo
    // toque (`pointerdown`) ou o prazo desligam a supressão, e o toque
    // seguinte fecha a drawer como na aberta pelo botão.
    const suppressClick = () => {
      releaseClick?.();
      const swallow = (event: MouseEvent) => {
        event.stopPropagation();
        event.preventDefault();
        release();
      };
      const timer = window.setTimeout(() => release(), CLICK_SUPPRESS_MS);
      const release = () => {
        window.clearTimeout(timer);
        window.removeEventListener("click", swallow, true);
        window.removeEventListener("pointerdown", release, true);
        releaseClick = null;
      };
      window.addEventListener("click", swallow, true);
      window.addEventListener("pointerdown", release, true);
      releaseClick = release;
    };

    const onDown = (event: PointerEvent) => {
      const { open } = latest.current;
      // Com a drawer aberta, o hook não trata nenhum toque: fechar é do sheet.
      if (event.pointerType !== "touch" || open || drag) return;
      const edge = Math.max(0, edgeOffset);
      if (event.clientX < edge || event.clientX > window.innerWidth - edge) return;
      if (blocksSwipe(event.target)) return;
      drag = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        phase: "pending",
        offset: 0,
        lastX: event.clientX,
        lastTime: event.timeStamp,
        velocity: 0,
      };
    };
    const onMove = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const dx = event.clientX - drag.startX;
      if (drag.phase === "pending") {
        const intent = swipeIntent(dx, event.clientY - drag.startY, sign);
        if (intent === "pending") return;
        if (intent === "cancel") {
          drag = null;
          return;
        }
        drag.phase = "dragging";
        reduced = readQuery("(prefers-reduced-motion: reduce)") === true;
        // O painel monta já fora da tela e passa a seguir o dedo.
        if (!reduced) latest.current.setOpen(true);
      }
      const elapsed = event.timeStamp - drag.lastTime;
      if (elapsed > 0) drag.velocity = ((event.clientX - drag.lastX) * sign) / elapsed;
      drag.lastX = event.clientX;
      drag.lastTime = event.timeStamp;
      drag.offset = Math.max(0, dx * sign - SWIPE_SLOP);
      if (!reduced && !frame) frame = requestAnimationFrame(paint);
    };
    const onUp = (event: PointerEvent) => {
      if (!drag || event.pointerId !== drag.pointerId) return;
      const { phase, offset, velocity } = drag;
      const { panel, setOpen } = latest.current;
      reset();
      if (phase !== "dragging") return;
      // Sem o painel (movimento reduzido), a largura é a da sheet: 3/4 da tela.
      const width = panel?.offsetWidth || window.innerWidth * 0.75;
      const keep = event.type === "pointerup" && swipeShouldOpen(offset, width, velocity);
      if (keep) suppressClick();
      if (reduced) {
        if (keep) setOpen(true);
      } else if (!keep) setOpen(false);
    };

    document.addEventListener("pointerdown", onDown, { passive: true });
    document.addEventListener("pointermove", onMove, { passive: true });
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onUp);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      if (frame) cancelAnimationFrame(frame);
      releaseClick?.();
      touched.forEach((node, index) => (node.style.touchAction = previous[index] ?? ""));
    };
  }, [enabled, location, scroller, edgeOffset]);
}
