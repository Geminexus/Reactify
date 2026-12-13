/** Onde uma seção do `ScrollIndex` começa: a posição do primeiro item dela. */
export interface ScrollIndexSection {
  /** O rótulo na faixa e no chip ("A", "2024", "Pendentes"). */
  label: string;
  /** A posição do primeiro item da seção (o `data-index-pos` dele). */
  offset: number;
}

/** O atributo que marca a posição de cada item da lista indexada. */
export const INDEX_POSITION_ATTR = "data-index-pos";

/** Os rótulos de uma lista A–Z: `#` (números e símbolos) e de A a Z. */
export const AZ_INDEX_LABELS: readonly string[] = [
  "#",
  ...Array.from({ length: 26 }, (_, at) => String.fromCharCode(65 + at)),
];

/** A seção do item na posição `position` (seções em ordem de `offset`). */
export function sectionAt(
  sections: readonly ScrollIndexSection[],
  position: number | undefined,
): string | undefined {
  if (position === undefined) return undefined;
  let current: string | undefined;
  for (const section of sections) {
    if (section.offset > position) break;
    current = section.label;
  }
  return current;
}

/** O rótulo sob `y` numa faixa que começa em `top`, com `height`, de `labels` espalhados por igual. */
export function labelAt(
  labels: readonly string[],
  y: number,
  top: number,
  height: number,
): string | undefined {
  if (labels.length === 0 || height <= 0) return undefined;
  const at = Math.floor(((y - top) / height) * labels.length);
  return labels[Math.min(labels.length - 1, Math.max(0, at))];
}

/**
 * A seção para onde um salto vai: a pedida, quando tem itens; senão a próxima
 * com itens; senão a última com itens. `undefined` sem seções.
 */
export function jumpTarget(
  labels: readonly string[],
  sections: readonly ScrollIndexSection[],
  label: string,
): ScrollIndexSection | undefined {
  const byLabel = new Map(sections.map((section) => [section.label, section]));
  const from = labels.indexOf(label);
  for (const next of labels.slice(Math.max(0, from))) {
    const section = byLabel.get(next);
    if (section) return section;
  }
  return sections.at(-1);
}

/**
 * A posição (`data-index-pos`) da primeira marca em `root` cujo fundo passa
 * da linha `line` (y da viewport): o item no topo da área visível. As marcas
 * estão em ordem no DOM, então a busca binária acha.
 */
export function topPosition(root: Element, line: number): number | undefined {
  const marks = root.querySelectorAll<HTMLElement>(`[${INDEX_POSITION_ATTR}]`);
  let low = 0;
  let high = marks.length - 1;
  let found: HTMLElement | undefined;
  while (low <= high) {
    const middle = (low + high) >> 1;
    const mark = marks[middle];
    if (mark.getBoundingClientRect().bottom > line + 1) {
      found = mark;
      high = middle - 1;
    } else low = middle + 1;
  }
  const value = (found ?? marks[marks.length - 1])?.getAttribute(INDEX_POSITION_ATTR);
  return value == null ? undefined : Number(value);
}

/**
 * Os atributos que marcam a posição de um item da lista indexada: espalhe no
 * `itemProps` da `List` ou no `rowProps` da `DataTable`.
 *
 * @example
 * <List itemProps={(item, { index }) => indexPosition(first + index)} … />
 */
export function indexPosition(position: number): { "data-index-pos": string } {
  return { [INDEX_POSITION_ATTR]: String(position) } as { "data-index-pos": string };
}
