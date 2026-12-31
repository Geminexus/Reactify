// A conta do zoom do `Lightbox`, sem React nem DOM: o nível, o deslocamento
// e os limites. O deslocamento é medido do centro da caixa, em px, e vale
// para `transform: translate(x, y) scale(scale)` com a origem no centro.

/** O zoom de uma imagem: o nível e o quanto ela está deslocada do centro. */
export interface ZoomState {
  scale: number;
  x: number;
  y: number;
}

/** A imagem ajustada à tela, sem zoom. */
export const ZOOM_FIT: ZoomState = { scale: 1, x: 0, y: 0 };

/** O tamanho da caixa (o slide) e o da imagem ajustada a ela (nível 1). */
export interface ZoomBox {
  containerWidth: number;
  containerHeight: number;
  contentWidth: number;
  contentHeight: number;
}

// Abaixo disso, o nível conta como ajustado à tela (sobra de conta de pinça).
const FIT_EPSILON = 0.02;

/** O nível dentro de 1 (ajustado) e `max`. */
export function clampScale(scale: number, max: number): number {
  return Math.min(Math.max(1, scale), Math.max(1, max));
}

/** A imagem está ampliada (o nível passou do ajuste à tela). */
export function isZoomed(scale: number): boolean {
  return scale > 1 + FIT_EPSILON;
}

/**
 * O deslocamento dentro dos limites: a imagem ampliada não deixa vão na caixa
 * e, no eixo em que ainda cabe inteira, fica no centro.
 */
export function clampOffset(state: ZoomState, box: ZoomBox): ZoomState {
  const limitX = Math.max(0, (box.contentWidth * state.scale - box.containerWidth) / 2);
  const limitY = Math.max(0, (box.contentHeight * state.scale - box.containerHeight) / 2);
  return {
    scale: state.scale,
    x: Math.min(limitX, Math.max(-limitX, state.x)),
    y: Math.min(limitY, Math.max(-limitY, state.y)),
  };
}

/**
 * O zoom que leva ao nível `scale` mantendo sob o ponto o mesmo trecho da
 * imagem (o ponto entre os dedos, o cursor, o toque). `point` é medido do
 * centro da caixa. O nível é limitado a `max`, e o deslocamento, à caixa; no
 * ajuste à tela, volta ao centro.
 */
export function zoomAt(
  state: ZoomState,
  scale: number,
  point: { x: number; y: number },
  box: ZoomBox,
  max: number,
): ZoomState {
  const next = clampScale(scale, max);
  if (!isZoomed(next)) return ZOOM_FIT;
  const ratio = next / state.scale;
  return clampOffset(
    {
      scale: next,
      x: point.x - (point.x - state.x) * ratio,
      y: point.y - (point.y - state.y) * ratio,
    },
    box,
  );
}

/** A imagem deslocada de `dx` e `dy`, dentro dos limites. */
export function panBy(state: ZoomState, dx: number, dy: number, box: ZoomBox): ZoomState {
  if (!isZoomed(state.scale)) return ZOOM_FIT;
  return clampOffset({ scale: state.scale, x: state.x + dx, y: state.y + dy }, box);
}

/**
 * O próximo degrau dos botões e do teclado: os níveis dobram (1, 2, 4…) até
 * `max`, que é sempre o último. De um nível quebrado (deixado pela pinça),
 * vai ao degrau seguinte naquele sentido.
 */
export function stepScale(scale: number, direction: 1 | -1, max: number): number {
  const top = Math.max(1, max);
  const levels: number[] = [];
  for (let level = 1; level < top; level *= 2) levels.push(level);
  levels.push(top);
  if (direction === 1) {
    return levels.find((level) => level > scale + FIT_EPSILON) ?? top;
  }
  return [...levels].reverse().find((level) => level < scale - FIT_EPSILON) ?? 1;
}

/** O nível em porcentagem inteira (1 é 100). */
export function zoomPercent(scale: number): number {
  return Math.round(scale * 100);
}
