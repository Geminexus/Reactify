// O modelo do quadro: os cartões de cada coluna, em ordem, e as mudanças de
// lugar. Puro, sem React. Interno da peça.

/** Os ids dos cartões de cada coluna, na ordem em que aparecem. */
export type KanbanLayout = ReadonlyMap<string, readonly string[]>;

/** Um lugar no quadro: a coluna e a posição nela, de 0. */
export interface KanbanPlace {
  column: string;
  index: number;
}

/** Como ler o lugar de cada item dos dados do app. */
export interface LayoutAccessors<T> {
  id: (item: T) => string;
  column: (item: T) => string;
}

/**
 * Os cartões de cada coluna, na ordem dos dados. Coluna sem cartão sai vazia;
 * item de coluna desconhecida fica de fora e vem em `unknown`.
 */
export function buildLayout<T>(
  columnIds: readonly string[],
  items: readonly T[],
  read: LayoutAccessors<T>,
): { layout: KanbanLayout; unknown: string[] } {
  const layout = new Map<string, string[]>(columnIds.map((id) => [id, []]));
  const unknown: string[] = [];
  for (const item of items) {
    const list = layout.get(read.column(item));
    if (list) list.push(read.id(item));
    else unknown.push(read.id(item));
  }
  return { layout, unknown };
}

/** A assinatura dos dados: muda quando um cartão entra, sai, troca de coluna ou de ordem. */
export function layoutSignature<T>(
  columnIds: readonly string[],
  items: readonly T[],
  read: LayoutAccessors<T>,
): string {
  return `${columnIds.join("\u0001")}\u0002${items
    .map((item) => `${read.id(item)}\u0001${read.column(item)}`)
    .join("\u0002")}`;
}

/** Onde o cartão está, ou `undefined` quando não está no quadro. */
export function placeOf(layout: KanbanLayout, id: string): KanbanPlace | undefined {
  for (const [column, ids] of layout) {
    const index = ids.indexOf(id);
    if (index !== -1) return { column, index };
  }
  return undefined;
}

/**
 * O quadro com o cartão no lugar novo. `index` conta sem o cartão na lista
 * (a posição final dele) e é preso ao tamanho da coluna. Coluna desconhecida
 * ou cartão fora do quadro devolvem o mesmo quadro.
 */
export function moveCard(layout: KanbanLayout, id: string, to: KanbanPlace): KanbanLayout {
  const from = placeOf(layout, id);
  const target = layout.get(to.column);
  if (!from || !target) return layout;
  const rest = target.filter((each) => each !== id);
  const index = Math.max(0, Math.min(to.index, rest.length));
  if (from.column === to.column && from.index === index) return layout;
  const next = new Map(layout);
  if (from.column !== to.column) {
    next.set(
      from.column,
      (layout.get(from.column) ?? []).filter((each) => each !== id),
    );
  }
  next.set(to.column, [...rest.slice(0, index), id, ...rest.slice(index)]);
  return next;
}

/**
 * A coluna vizinha que aceita o cartão, andando `step` (+1 ou -1) a partir de
 * `column` e pulando as que não aceitam. `undefined` quando não há.
 */
export function neighborColumn(
  columnIds: readonly string[],
  column: string,
  step: 1 | -1,
  accepts: (columnId: string) => boolean,
): string | undefined {
  for (let at = columnIds.indexOf(column) + step; at >= 0 && at < columnIds.length; at += step) {
    const candidate = columnIds[at];
    if (candidate !== undefined && accepts(candidate)) return candidate;
  }
  return undefined;
}
