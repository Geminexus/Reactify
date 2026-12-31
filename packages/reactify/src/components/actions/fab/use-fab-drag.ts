import {
  useLayoutEffect,
  useRef,
  useState,
  type DragEvent as ReactDragEvent,
  type MouseEvent as ReactMouseEvent,
  type PointerEvent as ReactPointerEvent,
  type RefObject,
} from "react";

import { EASING, MOTION } from "../../../foundations/motion";
import { capturePointer } from "../../../lib/pointer-capture";

/** Onde o botão arrastado ficou: o lado da tela e quanto subiu do pé, em px. */
export interface FabPlacement {
  side: "start" | "end";
  lift: number;
}

// Até aqui é clique; passou disso, é arrasto.
const DRAG_THRESHOLD = 8;

interface Gesture {
  pointerId: number;
  startX: number;
  startY: number;
  active: boolean;
  // Quanto o botão pode andar em cada sentido sem sair da área livre.
  minX: number;
  maxX: number;
  minY: number;
  maxY: number;
  // O deslocamento em vigor, já dentro dos limites.
  x: number;
  y: number;
}

function readPlacement(storageKey: string): FabPlacement | null {
  try {
    const raw = window.localStorage.getItem(storageKey);
    if (!raw) return null;
    const saved = JSON.parse(raw) as Partial<FabPlacement> | null;
    if (!saved || (saved.side !== "start" && saved.side !== "end")) return null;
    const lift = Number(saved.lift);
    return { side: saved.side, lift: Number.isFinite(lift) && lift > 0 ? lift : 0 };
  } catch {
    // Sem armazenamento (modo privado, cota) ou valor estranho: vale a posição da prop.
    return null;
  }
}

function writePlacement(storageKey: string, placement: FabPlacement): void {
  try {
    window.localStorage.setItem(storageKey, JSON.stringify(placement));
  } catch {
    // Sem armazenamento: a posição vale até a página recarregar.
  }
}

/** A área livre da camada: a caixa dela menos o respiro (o `padding`). */
function freeArea(layer: HTMLElement): {
  left: number;
  top: number;
  right: number;
  bottom: number;
} {
  const rect = layer.getBoundingClientRect();
  const style = getComputedStyle(layer);
  const pad = (value: string) => Number.parseFloat(value) || 0;
  return {
    left: rect.left + pad(style.paddingLeft),
    top: rect.top + pad(style.paddingTop),
    right: rect.right - pad(style.paddingRight),
    bottom: rect.bottom - pad(style.paddingBottom),
  };
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

const liftTranslate = (lift: number) => (lift > 0 ? `0px ${-lift}px` : "");

interface FabDragOptions {
  enabled: boolean;
  /** A camada que posiciona o botão: os limites do arrasto. */
  layerRef: RefObject<HTMLElement | null>;
  storageKey: string | undefined;
}

/**
 * O arrasto do botão flutuante. O ponteiro que anda mais que o limiar leva o
 * botão junto, dentro da área livre da camada; ao soltar, ele encaixa na
 * borda lateral mais próxima, na altura em que ficou, e o clique que viria
 * depois é descartado (arrastar não aciona). Com `storageKey`, a posição fica
 * guardada no aparelho. Interno.
 */
export function useFabDrag({ enabled, layerRef, storageKey }: FabDragOptions) {
  // O botão é o elemento do próprio gesto: o `ref` não atravessa o gatilho do menu.
  const buttonRef = useRef<HTMLElement | null>(null);
  const [placement, setPlacement] = useState<FabPlacement | null>(null);
  const [dragging, setDragging] = useState(false);
  const gesture = useRef<Gesture | null>(null);
  const liftRef = useRef(0);
  const dragged = useRef(false);
  // De onde o botão parte para o encaixe: a caixa dele ao soltar.
  const snapFrom = useRef<DOMRect | null>(null);

  // A posição guardada entra antes da primeira pintura no cliente.
  useLayoutEffect(() => {
    if (!enabled || storageKey === undefined) return;
    const saved = readPlacement(storageKey);
    if (saved) setPlacement(saved);
  }, [enabled, storageKey]);

  liftRef.current = enabled ? (placement?.lift ?? 0) : 0;

  // O encaixe: do ponto em que soltou até a borda, na duração base com a
  // curva de entrada. Com movimento reduzido (duração zero), troca direto.
  useLayoutEffect(() => {
    const from = snapFrom.current;
    const button = buttonRef.current;
    snapFrom.current = null;
    if (!from || !button || typeof button.animate !== "function") return;
    const to = button.getBoundingClientRect();
    const deltaX = from.left - to.left;
    const deltaY = from.top - to.top;
    const duration = MOTION.base;
    if ((deltaX === 0 && deltaY === 0) || duration === 0) return;
    const lift = liftRef.current;
    button.animate(
      [{ translate: `${deltaX}px ${deltaY - lift}px` }, { translate: `0px ${-lift}px` }],
      { duration, easing: `cubic-bezier(${EASING.enter.join(", ")})` },
    );
  }, [placement]);

  const stop = (event: ReactPointerEvent<HTMLElement>, cancelled: boolean) => {
    const current = gesture.current;
    if (!current || current.pointerId !== event.pointerId) return;
    gesture.current = null;
    if (!current.active) return;
    const button = buttonRef.current;
    const layer = layerRef.current;
    setDragging(false);
    if (!button || !layer || cancelled) {
      // Gesto interrompido: o botão volta ao lugar de antes.
      if (button) button.style.translate = liftTranslate(liftRef.current);
      return;
    }
    const area = freeArea(layer);
    const dropped = button.getBoundingClientRect();
    const onLeft = dropped.left + dropped.width / 2 < (area.left + area.right) / 2;
    const rtl = getComputedStyle(layer).direction === "rtl";
    const next: FabPlacement = {
      side: onLeft === rtl ? "end" : "start",
      lift: Math.round(
        clamp(area.bottom - dropped.bottom, 0, area.bottom - area.top - dropped.height),
      ),
    };
    snapFrom.current = dropped;
    // O deslocamento do gesto sai; o do novo lugar entra (o React só regrava
    // o `translate` se a altura mudou).
    button.style.translate = liftTranslate(next.lift);
    setPlacement(next);
    if (storageKey !== undefined) writePlacement(storageKey, next);
  };

  const handlers = {
    onPointerDown: (event: ReactPointerEvent<HTMLElement>) => {
      buttonRef.current = event.currentTarget;
      dragged.current = false;
      // Só o botão principal do mouse arrasta; toque e caneta, sempre.
      if (!enabled || (event.pointerType === "mouse" && event.button !== 0)) return;
      // Capturado já no apertar: o ponteiro rápido sai de cima do botão antes do
      // primeiro movimento, e o gesto se perderia.
      capturePointer(event.currentTarget, event.pointerId);
      gesture.current = {
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        active: false,
        minX: 0,
        maxX: 0,
        minY: 0,
        maxY: 0,
        x: 0,
        y: 0,
      };
    },
    onPointerMove: (event: ReactPointerEvent<HTMLElement>) => {
      const current = gesture.current;
      const button = buttonRef.current;
      const layer = layerRef.current;
      if (!current || current.pointerId !== event.pointerId || !button || !layer) return;
      const deltaX = event.clientX - current.startX;
      const deltaY = event.clientY - current.startY;
      if (!current.active) {
        if (Math.hypot(deltaX, deltaY) < DRAG_THRESHOLD) return;
        const area = freeArea(layer);
        const box = button.getBoundingClientRect();
        current.active = true;
        current.minX = area.left - box.left;
        current.maxX = area.right - box.right;
        current.minY = area.top - box.top;
        current.maxY = area.bottom - box.bottom;
        dragged.current = true;
        setDragging(true);
      }
      current.x = clamp(deltaX, current.minX, current.maxX);
      current.y = clamp(deltaY, current.minY, current.maxY);
      button.style.translate = `${current.x}px ${current.y - liftRef.current}px`;
    },
    onPointerUp: (event: ReactPointerEvent<HTMLElement>) => stop(event, false),
    onPointerCancel: (event: ReactPointerEvent<HTMLElement>) => stop(event, true),
    // O botão que é link não entra no arrastar-e-soltar nativo do navegador,
    // que cancelaria o gesto.
    onDragStart: (event: ReactDragEvent<HTMLElement>) => event.preventDefault(),
    // Arrastar não aciona: o clique que fecha o gesto é descartado.
    onClickCapture: (event: ReactMouseEvent<HTMLElement>) => {
      if (!dragged.current) return;
      dragged.current = false;
      event.preventDefault();
      event.stopPropagation();
    },
  };

  return {
    /** Onde o botão está depois de arrastado; `null` enquanto vale a `position`. */
    placement: enabled ? placement : null,
    dragging,
    handlers,
  };
}
