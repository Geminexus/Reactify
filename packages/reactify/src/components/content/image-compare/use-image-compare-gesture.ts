import {
  useRef,
  useState,
  type FocusEventHandler,
  type KeyboardEvent,
  type KeyboardEventHandler,
  type MouseEvent,
  type MouseEventHandler,
  type PointerEvent,
  type PointerEventHandler,
  type RefObject,
} from "react";

import { capturePointer } from "../../../lib/pointer-capture";
import { isRtlAround } from "../../../lib/text-direction";

const KEY_STEP = 1;
const KEY_STEP_LARGE = 10;
// Quanto o dedo anda, em px, antes de a divisa partir.
const TOUCH_SLOP = 4;

/** Prende a posição na faixa da divisa, de 0 a 100. */
export const clampPosition = (value: number) => Math.min(100, Math.max(0, value));

/** Os eventos de ponteiro e de mouse de quem usa a peça, chamados antes dos dela. */
export interface ImageCompareRootHandlers {
  onPointerDown?: PointerEventHandler<HTMLDivElement> | undefined;
  onPointerMove?: PointerEventHandler<HTMLDivElement> | undefined;
  onPointerUp?: PointerEventHandler<HTMLDivElement> | undefined;
  onPointerCancel?: PointerEventHandler<HTMLDivElement> | undefined;
  onLostPointerCapture?: PointerEventHandler<HTMLDivElement> | undefined;
  onMouseDown?: MouseEventHandler<HTMLDivElement> | undefined;
}

interface GestureOptions {
  rootRef: RefObject<HTMLDivElement | null>;
  handleRef: RefObject<HTMLDivElement | null>;
  vertical: boolean;
  disabled: boolean;
  value: number;
  setValue: (value: number) => void;
  /** Os eventos de quem usa, repassados. */
  user: ImageCompareRootHandlers;
}

/** O que o gesto devolve: o estado à vista e os eventos da raiz e da alça. */
export interface ImageCompareGesture {
  /** O ponteiro está arrastando a divisa. */
  dragging: boolean;
  /** O foco chegou à alça pelo ponteiro: sem o contorno do teclado. */
  pointerFocus: boolean;
  root: Required<ImageCompareRootHandlers>;
  handle: {
    onKeyDown: KeyboardEventHandler<HTMLDivElement>;
    onBlur: FocusEventHandler<HTMLDivElement>;
  };
}

/**
 * O gesto da `ImageCompare`: a divisa segue o ponteiro em qualquer ponto da
 * caixa, o toque no sentido dela e o teclado na alça. Interno.
 */
export function useImageCompareGesture(options: GestureOptions): ImageCompareGesture {
  const { rootRef, handleRef, vertical, disabled, value, setValue, user } = options;
  // O gesto em curso: o ponteiro que o começou, onde, e se ele já andou.
  const gesture = useRef<{
    id: number;
    moved: boolean;
    touch: boolean;
    x: number;
    y: number;
  } | null>(null);
  const [dragging, setDragging] = useState(false);
  const [pointerFocus, setPointerFocus] = useState(false);

  // A posição sob o ponteiro, de 0 a 100, a partir do início da caixa.
  const valueAt = (event: PointerEvent<HTMLDivElement>): number => {
    const root = rootRef.current;
    if (!root) return value;
    const box = root.getBoundingClientRect();
    const size = vertical ? box.height : box.width;
    if (size <= 0) return value;
    const offset = vertical ? event.clientY - box.top : event.clientX - box.left;
    const ratio = !vertical && isRtlAround(root) ? 1 - offset / size : offset / size;
    return clampPosition(Math.round(ratio * 1000) / 10);
  };

  const endGesture = () => {
    gesture.current = null;
    setDragging(false);
  };

  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    user.onPointerDown?.(event);
    if (disabled || event.defaultPrevented || event.button !== 0) return;
    const touch = event.pointerType === "touch";
    gesture.current = {
      id: event.pointerId,
      moved: false,
      touch,
      x: event.clientX,
      y: event.clientY,
    };
    capturePointer(event.currentTarget, event.pointerId);
    // No toque, a divisa só anda quando o dedo anda (ou num toque seco): um
    // dedo que pousa para rolar a página não a desloca.
    if (touch) return;
    // O foco vai à alça, para o teclado seguir dali (o `mousedown` é quem
    // segura a seleção de texto e a perda do foco).
    setPointerFocus(true);
    handleRef.current?.focus({ preventScroll: true });
    setValue(valueAt(event));
  };

  // O clique na caixa não seleciona texto nem tira o foco da alça. O
  // `pointerdown` segue sem `preventDefault`: assim o navegador vê o clique do
  // mouse como clique.
  const onMouseDown = (event: MouseEvent<HTMLDivElement>) => {
    user.onMouseDown?.(event);
    if (!disabled && event.button === 0) event.preventDefault();
  };

  const onPointerMove = (event: PointerEvent<HTMLDivElement>) => {
    user.onPointerMove?.(event);
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    if (current.touch && !current.moved) {
      // O dedo que começa cruzando a divisa vai rolar a página (o navegador
      // cancela o gesto em seguida): a divisa só parte quando ele anda no
      // sentido dela.
      const along = Math.abs(vertical ? event.clientY - current.y : event.clientX - current.x);
      const across = Math.abs(vertical ? event.clientX - current.x : event.clientY - current.y);
      if (along < TOUCH_SLOP || along <= across) return;
    }
    if (!current.moved) {
      current.moved = true;
      // Arrastando, a divisa segue o ponteiro sem transição.
      setDragging(true);
    }
    setValue(valueAt(event));
  };

  const onPointerUp = (event: PointerEvent<HTMLDivElement>) => {
    user.onPointerUp?.(event);
    const current = gesture.current;
    if (!current || current.id !== event.pointerId) return;
    // O toque seco leva a divisa ao ponto tocado.
    if (current.touch && !current.moved) setValue(valueAt(event));
    endGesture();
  };

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (disabled) return;
    // Qualquer tecla na alça devolve o contorno de foco.
    setPointerFocus(false);
    const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
    // A seta leva a divisa: na horizontal, a do lado do fim aumenta (o lado
    // de antes cresce); na vertical, a de baixo.
    const rtl = rootRef.current ? isRtlAround(rootRef.current) : false;
    const towardEnd = rtl ? "ArrowLeft" : "ArrowRight";
    const towardStart = rtl ? "ArrowRight" : "ArrowLeft";
    const increase = vertical ? ["ArrowDown", towardEnd] : [towardEnd, "ArrowUp"];
    const decrease = vertical ? ["ArrowUp", towardStart] : [towardStart, "ArrowDown"];
    let next: number;
    if (increase.includes(event.key)) next = value + step;
    else if (decrease.includes(event.key)) next = value - step;
    else if (event.key === "PageUp") next = value + KEY_STEP_LARGE;
    else if (event.key === "PageDown") next = value - KEY_STEP_LARGE;
    else if (event.key === "Home") next = 0;
    else if (event.key === "End") next = 100;
    else return;
    event.preventDefault();
    // O teclado anda em passos inteiros, de onde a divisa estiver.
    setValue(clampPosition(Math.round(next)));
  };

  return {
    dragging,
    pointerFocus,
    root: {
      onPointerDown,
      onMouseDown,
      onPointerMove,
      onPointerUp,
      onPointerCancel: (event) => {
        user.onPointerCancel?.(event);
        endGesture();
      },
      onLostPointerCapture: (event) => {
        user.onLostPointerCapture?.(event);
        endGesture();
      },
    },
    handle: { onKeyDown, onBlur: () => setPointerFocus(false) },
  };
}
