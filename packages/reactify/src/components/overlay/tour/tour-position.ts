/** Um retângulo na tela, em px (as medidas do `getBoundingClientRect`). */
export interface TourRect {
  top: number;
  left: number;
  width: number;
  height: number;
}

/** O lado do alvo em que o cartão fica; `center` é o meio da tela, sem alvo. */
export type TourPlacement = "top" | "bottom" | "start" | "end";

/** O lado em que o cartão ficou de fato (o pedido pode não caber). */
export type TourResolvedPlacement = TourPlacement | "center" | "sheet";

/** Onde o cartão fica: o canto superior esquerdo, em px, e o lado resolvido. */
export interface TourPosition {
  top: number;
  left: number;
  placement: TourResolvedPlacement;
}

interface PositionInput {
  /** O alvo, já com a folga do destaque; `null` centra o cartão. */
  target: TourRect | null;
  card: { width: number; height: number };
  viewport: { width: number; height: number };
  /** O lado pedido. Padrão: `bottom`. */
  placement?: TourPlacement;
  /** A distância entre o alvo e o cartão. */
  gap: number;
  /** A folga das bordas da tela (soma o que a casca cobre em cada borda). */
  inset: { top: number; right: number; bottom: number; left: number };
  /** Abaixo desta largura de tela, o cartão vira folha presa à borda. */
  sheetBelow: number;
}

const clamp = (value: number, min: number, max: number) =>
  Math.min(Math.max(value, min), Math.max(min, max));

/**
 * A posição do cartão do passeio. Tenta o lado pedido; sem espaço, o lado
 * oposto e depois os outros dois, ficando com o que cabe (ou o de maior
 * sobra). Sempre dentro da tela, descontadas as folgas. Em tela estreita, o
 * cartão vira folha: embaixo, ou em cima quando o alvo está na metade de
 * baixo, para nunca cobrir o que mostra. Função pura.
 */
export function tourPosition(input: PositionInput): TourPosition {
  const { target, card, viewport, placement = "bottom", gap, inset, sheetBelow } = input;
  const minLeft = inset.left;
  const maxLeft = viewport.width - inset.right - card.width;
  const minTop = inset.top;
  const maxTop = viewport.height - inset.bottom - card.height;

  if (viewport.width < sheetBelow) {
    const targetMiddle = target ? target.top + target.height / 2 : 0;
    const onTop = target !== null && targetMiddle > viewport.height / 2;
    return { top: onTop ? minTop : maxTop, left: minLeft, placement: "sheet" };
  }
  if (!target) {
    return {
      top: clamp((viewport.height - card.height) / 2, minTop, maxTop),
      left: clamp((viewport.width - card.width) / 2, minLeft, maxLeft),
      placement: "center",
    };
  }

  const space: Record<TourPlacement, number> = {
    top: target.top - inset.top - gap - card.height,
    bottom: viewport.height - inset.bottom - (target.top + target.height) - gap - card.height,
    start: target.left - inset.left - gap - card.width,
    end: viewport.width - inset.right - (target.left + target.width) - gap - card.width,
  };
  const opposite: Record<TourPlacement, TourPlacement> = {
    top: "bottom",
    bottom: "top",
    start: "end",
    end: "start",
  };
  const cross: TourPlacement[] =
    placement === "top" || placement === "bottom" ? ["end", "start"] : ["bottom", "top"];
  const order = [placement, opposite[placement], ...cross];
  const side =
    order.find((candidate) => space[candidate] >= 0) ??
    order.reduce((best, candidate) => (space[candidate] > space[best] ? candidate : best));

  const centeredLeft = target.left + target.width / 2 - card.width / 2;
  const centeredTop = target.top + target.height / 2 - card.height / 2;
  const raw =
    side === "top"
      ? { top: target.top - gap - card.height, left: centeredLeft }
      : side === "bottom"
        ? { top: target.top + target.height + gap, left: centeredLeft }
        : side === "start"
          ? { top: centeredTop, left: target.left - gap - card.width }
          : { top: centeredTop, left: target.left + target.width + gap };
  return {
    top: clamp(raw.top, minTop, maxTop),
    left: clamp(raw.left, minLeft, maxLeft),
    placement: side,
  };
}

/**
 * O recorte do fundo escurecido: a tela inteira menos o alvo, com os cantos
 * arredondados, no formato do `clip-path: path(evenodd, …)`. Sem alvo, a
 * tela inteira. O recorte vale também para o clique: o buraco deixa passar.
 */
export function tourCutout(
  viewport: { width: number; height: number },
  target: TourRect | null,
  radius: number,
): string {
  const screen = `M0 0H${viewport.width}V${viewport.height}H0Z`;
  if (!target) return screen;
  const r = Math.max(0, Math.min(radius, target.width / 2, target.height / 2));
  const { left: x, top: y, width: w, height: h } = target;
  return (
    `${screen}M${x + r} ${y}H${x + w - r}A${r} ${r} 0 0 1 ${x + w} ${y + r}` +
    `V${y + h - r}A${r} ${r} 0 0 1 ${x + w - r} ${y + h}H${x + r}` +
    `A${r} ${r} 0 0 1 ${x} ${y + h - r}V${y + r}A${r} ${r} 0 0 1 ${x + r} ${y}Z`
  );
}
