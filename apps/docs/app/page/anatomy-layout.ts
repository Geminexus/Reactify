// Onde vão os números da Anatomia: geometria pura, sem DOM (o `anatomy.tsx`
// mede as caixas e desenha).

/** Uma caixa relativa ao palco. */
export interface Box {
  left: number;
  top: number;
  right: number;
  bottom: number;
}

export interface PlacedMarker {
  part: string;
  /** O canto do número. */
  x: number;
  y: number;
  /** O fio do centro do número até a borda da parte (só nas partes). */
  line?: { x1: number; y1: number; x2: number; y2: number };
}

/** O diâmetro do número e a folga entre ele e o contorno. */
export const MARKER = 22;
export const GAP = 6;

/** O nome da raiz: ela recebe `className`, não uma chave de `classNames`. */
export const ROOT = "root";

/** A menor escala que `fitZoom` devolve. */
const MIN_ZOOM = 0.25;

/** O vão mínimo entre dois números vizinhos na mesma linha. */
const BETWEEN = 4;

/**
 * Os números da Anatomia, na ordem dada (a raiz primeiro), sem nenhum
 * sobrepor outro e sempre fora dos contornos:
 * - o da raiz encosta no canto de cima à esquerda dela (contorno 4px fora);
 * - as partes, da esquerda para a direita, se alternam abaixo e acima da
 *   raiz (vizinhas vão para lados opostos);
 * - em cada lado, o número fica sob o centro da parte e é empurrado para a
 *   direita quando ficaria a menos de um número do anterior (acima, a raiz
 *   conta como o primeiro); o fio sai do número e toca a borda da parte
 *   (contorno 2px fora), na diagonal quando o número foi empurrado.
 */
export function placeMarkers(
  root: Box,
  parts: readonly { part: string; box: Box }[],
): PlacedMarker[] {
  const rootTop = root.top - 5;
  const rootBottom = root.bottom + 5;
  const rootMarker: PlacedMarker = {
    part: ROOT,
    x: root.left - 5 - MARKER - 2,
    y: rootTop - MARKER - 2,
  };
  const centerOf = (box: Box) => box.left + (box.right - box.left) / 2;
  const byX = parts
    .map((item, index) => ({ ...item, index, center: centerOf(item.box) }))
    .sort((a, b) => a.center - b.center || a.index - b.index);
  // O fim do último número de cada lado; acima, a raiz já ocupa a linha.
  const lastEnd = { above: rootMarker.x + MARKER, below: -Infinity };
  const placed = new Map<number, PlacedMarker>();
  byX.forEach(({ part, box, index, center }, rank) => {
    const side = rank % 2 === 1 ? "above" : "below";
    const previous = lastEnd[side];
    const x = Math.max(center - MARKER / 2, previous + BETWEEN);
    lastEnd[side] = x + MARKER;
    const y = side === "above" ? rootTop - GAP - MARKER : rootBottom + GAP;
    const x1 = x + MARKER / 2;
    placed.set(index, {
      part,
      x,
      y,
      line:
        side === "above"
          ? { x1, y1: y + MARKER, x2: center, y2: box.top - 3 }
          : { x1, y1: y, x2: center, y2: box.bottom + 3 },
    });
  });
  return [rootMarker, ...parts.map((_, index) => placed.get(index) as PlacedMarker)];
}

/** A caixa na escala dada (a peça em `zoom` escala a partir da origem do palco). */
export function scaleBox(box: Box, zoom: number): Box {
  return {
    left: box.left * zoom,
    top: box.top * zoom,
    right: box.right * zoom,
    bottom: box.bottom * zoom,
  };
}

/**
 * A maior escala, até `max`, em que a raiz e os números (os empurrados para a
 * direita inclusive) cabem em `available`, a partir das caixas medidas na
 * escala 1. É uma conta fechada, sem medir de novo: escalar e medir em laço
 * oscilava quando os números empurrados passavam da raiz numa medida que não
 * acompanha a escala ("Maximum update depth exceeded").
 */
export function fitZoom(
  root: Box,
  parts: readonly { part: string; box: Box }[],
  available: number,
  max: number,
): number {
  if (root.right - root.left <= 0 || available <= 0) return 1;
  // A largura ocupada cresce com a escala (cada número fica sob a parte ou
  // depois do anterior, e os dois crescem), então a busca binária vale.
  const needed = (zoom: number) => {
    const markers = placeMarkers(
      scaleBox(root, zoom),
      parts.map((item) => ({ ...item, box: scaleBox(item.box, zoom) })),
    );
    const right = Math.max(root.right * zoom, ...markers.map((marker) => marker.x + MARKER));
    return right - root.left * zoom;
  };
  if (needed(max) <= available) return max;
  let low = 0;
  let high = max;
  for (let step = 0; step < 30; step += 1) {
    const middle = (low + high) / 2;
    if (needed(middle) <= available) low = middle;
    else high = middle;
  }
  // Abaixo disso a peça vira um borrão; melhor sobrar à direita que sumir.
  return Math.max(low, MIN_ZOOM);
}
