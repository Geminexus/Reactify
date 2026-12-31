import { useCallback, useEffect, useRef, useState } from "react";

import { capturePointer } from "../../../lib/pointer-capture";
import {
  isZoomed,
  panBy,
  stepScale,
  ZOOM_FIT,
  zoomAt,
  type ZoomBox,
  type ZoomState,
} from "./lightbox-zoom";

// Dois toques contam como toque duplo dentro deste tempo e desta distância.
const DOUBLE_TAP_MS = 300;
const DOUBLE_TAP_PX = 30;
// Acima disto, o toque virou arrasto e não conta como toque.
const TAP_SLOP_PX = 10;
// O nível a que o toque duplo e o duplo clique levam.
const DOUBLE_TAP_SCALE = 2;
// Quanto cada giro da roda aproxima: o `deltaY` é cortado (a roda do mouse
// manda 100 de uma vez; a pinça do trackpad, poucos px por evento).
const WHEEL_LIMIT = 30;
const WHEEL_RATE = 0.0125;

interface Point {
  x: number;
  y: number;
}

const distance = (a: Point, b: Point) => Math.hypot(a.x - b.x, a.y - b.y);
const middle = (a: Point, b: Point): Point => ({ x: (a.x + b.x) / 2, y: (a.y + b.y) / 2 });

// A caixa é o slide (o pai da imagem); a imagem, no tamanho ajustado a ele.
function boxOf(image: HTMLImageElement): ZoomBox {
  const slide = image.parentElement;
  return {
    containerWidth: slide?.clientWidth ?? 0,
    containerHeight: slide?.clientHeight ?? 0,
    contentWidth: image.offsetWidth,
    contentHeight: image.offsetHeight,
  };
}

// O ponto da tela medido do centro do slide.
function fromCenter(image: HTMLImageElement, point: Point): Point {
  const rect = (image.parentElement ?? image).getBoundingClientRect();
  return { x: point.x - (rect.left + rect.width / 2), y: point.y - (rect.top + rect.height / 2) };
}

export interface LightboxZoomOptions {
  /** Liga os gestos na imagem. Desligado, o hook não escuta nada. */
  enabled: boolean;
  /** O maior nível de zoom. */
  max: number;
}

export interface LightboxZoom {
  /** O nível em vigor (1 é o ajuste à tela), depois de cada gesto terminado. */
  scale: number;
  zoomed: boolean;
  canZoomIn: boolean;
  canZoomOut: boolean;
  /** A `ref` da imagem à vista: só ela recebe os gestos. */
  imageRef: (element: HTMLImageElement | null) => void;
  zoomIn: () => void;
  zoomOut: () => void;
  reset: () => void;
  /** Desloca a imagem ampliada (as setas do teclado). */
  pan: (dx: number, dy: number) => void;
}

/**
 * O zoom da imagem à vista no `Lightbox`: pinça com dois dedos, toque duplo e
 * duplo clique, roda com Ctrl (a pinça do trackpad) e arrasto para deslocar a
 * imagem ampliada, dentro dos limites do slide. O gesto escreve o `transform`
 * direto no elemento, sem render por quadro; o nível só vira estado do React
 * quando o gesto termina. Trocar de imagem (outra `ref`) desfaz o zoom.
 *
 * As escutas são nativas, na própria imagem: param a propagação quando o
 * gesto é do zoom, para o arrasto do `Carousel` de fora (também nativo, na
 * caixa que rola) não andar junto.
 *
 * @internal
 */
export function useLightboxZoom({ enabled, max }: LightboxZoomOptions): LightboxZoom {
  const [image, setImage] = useState<HTMLImageElement | null>(null);
  const [scale, setScale] = useState(1);
  const state = useRef<ZoomState>(ZOOM_FIT);
  const limit = useRef(max);
  limit.current = max;

  const write = useCallback((target: HTMLImageElement, next: ZoomState, animate: boolean) => {
    state.current = next;
    // Seguir o dedo é direto; o salto (botão, tecla, toque duplo) desliza.
    target.style.transition = animate
      ? "transform var(--duration-base) var(--ease-enter)"
      : next === ZOOM_FIT
        ? ""
        : "none";
    target.style.transform =
      next === ZOOM_FIT ? "" : `translate3d(${next.x}px, ${next.y}px, 0) scale(${next.scale})`;
  }, []);

  // O salto pelos botões e pelo teclado: escreve e já vale como estado.
  const jump = useCallback(
    (next: (current: ZoomState, box: ZoomBox) => ZoomState) => {
      if (!image) return;
      write(image, next(state.current, boxOf(image)), true);
      setScale(state.current.scale);
    },
    [image, write],
  );

  useEffect(() => {
    if (!image || !enabled) return;
    const pointers = new Map<number, Point>();
    let gesture: "none" | "pan" | "pinch" = "none";
    let pinch = { distance: 0, scale: 1, center: { x: 0, y: 0 } };
    let down: (Point & { time: number; moved: boolean }) | null = null;
    let lastTap: (Point & { time: number }) | null = null;
    let lastPointerType = "mouse";

    const commit = () => setScale(state.current.scale);

    const toggleAt = (point: Point) => {
      const next = isZoomed(state.current.scale)
        ? ZOOM_FIT
        : zoomAt(
            state.current,
            Math.min(DOUBLE_TAP_SCALE, limit.current),
            fromCenter(image, point),
            boxOf(image),
            limit.current,
          );
      write(image, next, true);
      commit();
    };

    const onPointerDown = (event: PointerEvent) => {
      lastPointerType = event.pointerType;
      if (event.pointerType === "mouse" && event.button !== 0) return;
      // O primeiro ponteiro de um gesto novo: o que tenha sobrado de um gesto
      // que terminou fora da imagem (o mouse solto longe) não conta como dedo.
      if (event.isPrimary) pointers.clear();
      pointers.set(event.pointerId, { x: event.clientX, y: event.clientY });
      if (pointers.size === 2) {
        const [first, second] = [...pointers.values()] as [Point, Point];
        gesture = "pinch";
        pinch = {
          distance: distance(first, second),
          scale: state.current.scale,
          center: middle(first, second),
        };
        for (const id of pointers.keys()) capturePointer(image, id);
        event.stopPropagation();
        down = null;
        return;
      }
      if (pointers.size > 2) return;
      down = { x: event.clientX, y: event.clientY, time: event.timeStamp, moved: false };
      if (isZoomed(state.current.scale)) {
        gesture = "pan";
        capturePointer(image, event.pointerId);
        image.setAttribute("data-panning", "");
        // Ampliada, o arrasto desloca a imagem: o carrossel de fora não rola.
        event.stopPropagation();
      }
    };

    const onPointerMove = (event: PointerEvent) => {
      const previous = pointers.get(event.pointerId);
      if (!previous) return;
      const point = { x: event.clientX, y: event.clientY };
      pointers.set(event.pointerId, point);
      if (down && distance(point, down) > TAP_SLOP_PX) down.moved = true;
      if (gesture === "pinch" && pointers.size >= 2) {
        const [first, second] = [...pointers.values()] as [Point, Point];
        const center = middle(first, second);
        if (pinch.distance > 0) {
          const box = boxOf(image);
          // O nível sai do começo da pinça; o ponto entre os dedos fica no
          // lugar, e os dois dedos juntos também arrastam a imagem.
          const zoomed = zoomAt(
            state.current,
            pinch.scale * (distance(first, second) / pinch.distance),
            fromCenter(image, center),
            box,
            limit.current,
          );
          write(
            image,
            panBy(zoomed, center.x - pinch.center.x, center.y - pinch.center.y, box),
            false,
          );
        }
        pinch.center = center;
      } else if (gesture === "pan") {
        write(
          image,
          panBy(state.current, point.x - previous.x, point.y - previous.y, boxOf(image)),
          false,
        );
      }
    };

    const onPointerEnd = (event: PointerEvent) => {
      if (!pointers.delete(event.pointerId)) return;
      if (gesture === "pinch") {
        if (pointers.size < 2) {
          // O dedo que ficou segue arrastando a imagem ampliada.
          gesture = pointers.size === 1 && isZoomed(state.current.scale) ? "pan" : "none";
          image.toggleAttribute("data-panning", gesture === "pan");
          commit();
        }
        down = null;
        return;
      }
      if (gesture === "pan") {
        gesture = "none";
        image.removeAttribute("data-panning");
      }
      // O toque duplo do dedo e da caneta; o do mouse é o `dblclick`.
      const tapped =
        event.type === "pointerup" &&
        event.pointerType !== "mouse" &&
        down !== null &&
        !down.moved &&
        event.timeStamp - down.time < DOUBLE_TAP_MS;
      down = null;
      if (!tapped) return;
      const point = { x: event.clientX, y: event.clientY };
      if (
        lastTap &&
        event.timeStamp - lastTap.time < DOUBLE_TAP_MS &&
        distance(point, lastTap) < DOUBLE_TAP_PX
      ) {
        lastTap = null;
        toggleAt(point);
      } else {
        lastTap = { ...point, time: event.timeStamp };
      }
    };

    const onDoubleClick = (event: MouseEvent) => {
      if (lastPointerType !== "mouse") return;
      event.preventDefault();
      toggleAt({ x: event.clientX, y: event.clientY });
    };

    // A pinça que começa com a imagem ajustada, e todo gesto na imagem
    // ampliada, são do zoom: sem isto, o navegador rolaria o carrossel ou
    // ampliaria a página junto.
    const onTouchMove = (event: TouchEvent) => {
      const ours = event.touches.length >= 2 || isZoomed(state.current.scale);
      if (ours && event.cancelable) event.preventDefault();
    };

    const onWheel = (event: WheelEvent) => {
      const box = boxOf(image);
      if (event.ctrlKey) {
        // Ctrl com a roda, e a pinça do trackpad (que chega como roda com Ctrl).
        event.preventDefault();
        const delta = Math.max(-WHEEL_LIMIT, Math.min(WHEEL_LIMIT, event.deltaY));
        const next = zoomAt(
          state.current,
          state.current.scale * Math.exp(-delta * WHEEL_RATE),
          fromCenter(image, { x: event.clientX, y: event.clientY }),
          box,
          limit.current,
        );
        write(image, next, false);
        commit();
      } else if (isZoomed(state.current.scale)) {
        // Ampliada, a roda (e os dois dedos no trackpad) deslocam a imagem.
        event.preventDefault();
        write(image, panBy(state.current, -event.deltaX, -event.deltaY, box), false);
      }
    };

    image.addEventListener("pointerdown", onPointerDown);
    image.addEventListener("pointermove", onPointerMove);
    image.addEventListener("pointerup", onPointerEnd);
    image.addEventListener("pointercancel", onPointerEnd);
    image.addEventListener("dblclick", onDoubleClick);
    image.addEventListener("touchmove", onTouchMove, { passive: false });
    image.addEventListener("wheel", onWheel, { passive: false });
    return () => {
      image.removeEventListener("pointerdown", onPointerDown);
      image.removeEventListener("pointermove", onPointerMove);
      image.removeEventListener("pointerup", onPointerEnd);
      image.removeEventListener("pointercancel", onPointerEnd);
      image.removeEventListener("dblclick", onDoubleClick);
      image.removeEventListener("touchmove", onTouchMove);
      image.removeEventListener("wheel", onWheel);
      // A imagem que sai de cena (outra foto, galeria fechada) volta ao ajuste.
      image.removeAttribute("data-panning");
      write(image, ZOOM_FIT, false);
      setScale(1);
    };
  }, [image, enabled, write]);

  const zoomed = isZoomed(scale);
  return {
    scale,
    zoomed,
    canZoomIn: enabled && scale < max - 0.01,
    canZoomOut: enabled && zoomed,
    imageRef: setImage,
    zoomIn: () =>
      jump((current, box) =>
        zoomAt(current, stepScale(current.scale, 1, max), { x: 0, y: 0 }, box, max),
      ),
    zoomOut: () =>
      jump((current, box) =>
        zoomAt(current, stepScale(current.scale, -1, max), { x: 0, y: 0 }, box, max),
      ),
    reset: () => jump(() => ZOOM_FIT),
    pan: (dx, dy) => jump((current, box) => panBy(current, dx, dy, box)),
  };
}
