/**
 * Contas puras da região que rola (interno; o `useScrollRegion` as usa).
 *
 * Toda medida aqui é lógica: o início e o fim seguem o sentido da leitura
 * (em RTL, o início é a direita) e valem a partir do início da área visível
 * da região. O delta devolvido também é lógico (positivo: rola para o fim);
 * só o `scrollBy` o converte em físico.
 */

/** O eixo da rolagem: `inline` (horizontal) ou `block` (vertical). */
export type ScrollAxis = "inline" | "block";

/** Onde o item para ao entrar à vista: o mínimo (`nearest`) ou no meio. */
export type RevealAlign = "nearest" | "center";

/** O sentido do passo, na ordem da leitura. */
export type ScrollDirection = "previous" | "next";

/** O tamanho do passo: a página visível alinhada a um item, ou um item. */
export type ScrollStepSize = "page" | "item";

/** A faixa de um item no eixo, medida do início da área visível. */
export interface LogicalSpan {
  start: number;
  end: number;
}

/** A área visível: o tamanho e a folga de cada ponta (`scroll-padding`). */
export interface ScrollView {
  size: number;
  paddingStart: number;
  paddingEnd: number;
}

/** O retângulo físico, como o `getBoundingClientRect` o dá. */
export interface PhysicalRect {
  left: number;
  right: number;
  top: number;
  bottom: number;
}

/** A fração da largura visível que o passo rola sem item para alinhar. */
export const FALLBACK_STEP_RATIO = 0.8;

/** Folga de 1px: arredondamento de subpixel não conta como item cortado. */
const TOLERANCE_PX = 1;

/**
 * Converte o retângulo físico de um item na faixa lógica, medida do início
 * da vista. Em RTL (`inline`) o início é a borda direita; no eixo `block`, o
 * topo, com ou sem RTL.
 */
export function toLogicalSpan(
  rect: PhysicalRect,
  view: PhysicalRect,
  axis: ScrollAxis,
  rtl: boolean,
): LogicalSpan {
  if (axis === "block") return { start: rect.top - view.top, end: rect.bottom - view.top };
  if (rtl) return { start: view.right - rect.right, end: view.right - rect.left };
  return { start: rect.left - view.left, end: rect.right - view.left };
}

/** O início e o fim da área "à vista", descontada a folga das pontas. */
function visibleBounds(view: ScrollView) {
  return { from: view.paddingStart, to: view.size - view.paddingEnd };
}

/**
 * Quanto rolar para trazer o item à vista. `nearest` rola o mínimo para o
 * item ficar dentro da folga (0 se já está); o item maior que a vista alinha
 * pelo início. `center` leva o meio do item ao meio da área à vista.
 */
export function revealOffset(item: LogicalSpan, view: ScrollView, align: RevealAlign): number {
  const { from, to } = visibleBounds(view);
  if (align === "center") return (item.start + item.end) / 2 - (from + to) / 2;
  if (item.start < from - TOLERANCE_PX) return item.start - from;
  if (item.end > to + TOLERANCE_PX) return Math.min(item.end - to, item.start - from);
  return 0;
}

/**
 * Quanto rolar num passo. Acha o item cortado do lado do passo (o primeiro
 * que passa do fim, ou o último que passa do início):
 * - `page` leva esse item à ponta oposta, dentro da folga;
 * - `item` traz esse item inteiro à vista.
 *
 * Sem itens, sem item cortado do lado ou com o item mais largo que a área à
 * vista, o passo é 80% da largura visível.
 */
export function stepOffset(
  direction: ScrollDirection,
  items: readonly LogicalSpan[] | undefined,
  view: ScrollView,
  step: ScrollStepSize,
): number {
  const { from, to } = visibleBounds(view);
  const sign = direction === "next" ? 1 : -1;
  const fallback = sign * view.size * FALLBACK_STEP_RATIO;
  const cut =
    direction === "next"
      ? items?.find((item) => item.end > to + TOLERANCE_PX)
      : lastMatch(items, (item) => item.start < from - TOLERANCE_PX);
  if (!cut || cut.end - cut.start > to - from) return fallback;
  if (direction === "next") return step === "page" ? cut.start - from : cut.end - to;
  return step === "page" ? cut.end - to : cut.start - from;
}

function lastMatch<T>(list: readonly T[] | undefined, test: (item: T) => boolean): T | undefined {
  if (!list) return undefined;
  for (let index = list.length - 1; index >= 0; index -= 1) {
    const item = list[index];
    if (item !== undefined && test(item)) return item;
  }
  return undefined;
}

/**
 * Lê um `scroll-padding` computado: px como vem, porcentagem contra o
 * tamanho visível da região (o valor computado mantém o `%`); sem valor (ou
 * `auto`), a folga é 0.
 */
export function scrollPaddingPx(value: string, size: number): number {
  const parsed = Number.parseFloat(value);
  if (!Number.isFinite(parsed)) return 0;
  return value.trim().endsWith("%") ? (parsed / 100) * size : parsed;
}
