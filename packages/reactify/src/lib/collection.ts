import { compareText, toLocalDate } from "./format";

/**
 * O estado de uma coleção (lista ou tabela): página, tamanho, ordem, filtros e
 * busca. É o que o app liga à URL, se quiser.
 */
export interface CollectionState {
  /** Página atual, a partir de 1. */
  page: number;
  pageSize: number;
  sort?: { id: string; desc: boolean };
  /** Os valores dos filtros pela chave (o `id` do campo, ou a propriedade do item). */
  filters: Record<string, unknown>;
  /** Texto da busca. */
  search?: string;
}

/**
 * Um campo da coleção: de onde vem o valor e como ele filtra, ordena e entra
 * na busca. A `ColumnConfig` da `DataTable` cabe aqui.
 */
export interface DataField<R> {
  /** A chave do campo: a de `state.filters` e a de `state.sort.id`. */
  id: string;
  /** O valor do campo; sem ele, `item[id]`. */
  accessor?: (item: R) => unknown;
  /**
   * A regra do tipo (padrão `"text"`): texto filtra por trecho e ordena pelo
   * locale; número e data ordenam pelo valor; data filtra pelo dia local;
   * `status` ordena pela ordem do mapa. No motor: `actions` não ordena, não
   * filtra nem busca; `custom` compara por igualdade.
   */
  type?: "text" | "number" | "date" | "status" | "actions" | "custom";
  /**
   * Ordem das chaves = ordem de ordenação. Chave que parece inteira ("2", "10")
   * sai em ordem numérica no JS, não na escrita.
   */
  statuses?: Readonly<Record<string, unknown>>;
  /** Ordena. Padrão `false` em `actions` e em `custom` sem `accessor` nem `sort`; `true` no resto. */
  sortable?: boolean;
  /** Comparador próprio dos itens; vence a regra do tipo. O `desc` o inverte. */
  sort?: (a: R, b: R) => number;
  /** Filtro próprio (o item e o valor do filtro); vence a regra do tipo. */
  filter?: (item: R, value: unknown) => boolean;
  /** Entra na busca. Padrão: `true` nos de texto. */
  searchable?: boolean;
}

/** Onde e como a coleção filtra, ordena e busca. */
export interface CollectionOptions<R> {
  /**
   * Os campos. Declare a lista fora do render (ou num `useMemo`): função nova
   * a cada render refaz a ordem e o filtro. Chave sem campo lê `item[chave]`
   * e tira a regra do valor (número, data ou texto).
   */
  fields?: readonly DataField<R>[];
  /** Filtro por chave, por chamada; vence o `filter` do campo. */
  filterBy?: Readonly<Record<string, (item: R, value: unknown) => boolean>>;
  /** Comparador por chave, por chamada; vence o `sort` do campo. */
  sortBy?: Readonly<Record<string, (a: R, b: R) => number>>;
  /**
   * Onde a busca procura (`keys`; padrão: os campos de texto ou, sem
   * `fields`, as propriedades de texto do item) e como casa. `match` recebe
   * texto e busca crus; o padrão dobra caixa e acento e casa por trecho.
   */
  search?: { keys?: readonly string[]; match?: (text: string, query: string) => boolean };
}

/** As opções com o `locale` da ordem de texto e da busca (sem padrão, como os formatadores). */
export interface QueryContext<R> extends CollectionOptions<R> {
  locale: string;
}

/** Uma página da coleção e o que a cerca. */
export interface CollectionPage<R> {
  /** Os itens da página. */
  items: R[];
  /** Todos os itens depois da ordem, do filtro e da busca, sem paginar. */
  filtered: readonly R[];
  /** Quantos itens passaram no filtro e na busca. */
  total: number;
  /** A página mostrada: a do estado, ou a última quando ela passou do fim. */
  page: number;
  pageCount: number;
}

/** Valor de filtro que não filtra: vazio, `null`, `false` ou lista vazia. */
export function isEmptyFilter(value: unknown): boolean {
  return (
    value === undefined ||
    value === null ||
    value === "" ||
    value === false ||
    (Array.isArray(value) && value.length === 0)
  );
}

/**
 * Assinatura dos filtros com as chaves em ordem: os mesmos filtros em outra
 * ordem (URL remontada, objeto refeito) não contam como troca. Uso interno.
 */
export function filtersSignature(filters: Record<string, unknown>): string {
  const keys = Object.keys(filters).sort();
  return JSON.stringify(keys.map((key) => [key, filters[key]]));
}

/**
 * Só os filtros cuja chave é o `id` de um campo ou tem filtro próprio em
 * `filterBy` (a mesma lista, se todos são). A `DataTable` ignora o filtro sem
 * coluna nem `filter`. Uso interno.
 */
export function knownFilters<R>(
  filters: Record<string, unknown>,
  fields: readonly DataField<R>[] | undefined,
  filterBy?: CollectionOptions<R>["filterBy"],
): Record<string, unknown> {
  const ids = new Set([
    ...(fields?.map((field) => field.id) ?? []),
    ...Object.keys(filterBy ?? {}),
  ]);
  const keys = Object.keys(filters);
  if (keys.every((key) => ids.has(key))) return filters;
  return Object.fromEntries(keys.filter((key) => ids.has(key)).map((key) => [key, filters[key]]));
}

/** Dois estados iguais campo a campo (os filtros pela assinatura). Uso interno. */
export function sameCollectionState(a: CollectionState, b: CollectionState): boolean {
  return (
    a.page === b.page &&
    a.pageSize === b.pageSize &&
    a.sort?.id === b.sort?.id &&
    a.sort?.desc === b.sort?.desc &&
    a.search === b.search &&
    filtersSignature(a.filters) === filtersSignature(b.filters)
  );
}

function findField<R>(fields: readonly DataField<R>[] | undefined, id: string) {
  return fields?.find((field) => field.id === id);
}

/** O leitor do valor de uma chave: o `accessor` do campo ou `item[chave]`. */
function readerOf<R>(field: DataField<R> | undefined, key: string): (item: R) => unknown {
  if (field?.accessor) return field.accessor;
  return (item) => (item as Record<string, unknown> | null | undefined)?.[key];
}

/** Texto sem caixa nem acento, para "revisao" achar "Revisão". */
function fold(text: string, locale: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLocaleLowerCase(locale);
}

const DATE_ONLY = /^\d{4}-\d{2}-\d{2}$/;

/** O dia local como número (`20260309`): a hora não conta. */
function dayKey(date: Date): number {
  return date.getFullYear() * 10000 + (date.getMonth() + 1) * 100 + date.getDate();
}

function isRange(value: unknown): value is { from?: unknown; to?: unknown } {
  return (
    typeof value === "object" &&
    value !== null &&
    !(value instanceof Date) &&
    !Array.isArray(value) &&
    ("from" in value || "to" in value)
  );
}

function isDateCell(value: unknown): boolean {
  return value instanceof Date || (typeof value === "string" && toLocalDate(value) !== undefined);
}

/** O filtro de data como intervalo de dias; ponta vazia ou que não é data fica aberta. */
function dayRange(filter: unknown): { from?: number; to?: number } | undefined {
  if (isRange(filter)) {
    const from = toLocalDate(filter.from);
    const to = toLocalDate(filter.to);
    return { from: from && dayKey(from), to: to && dayKey(to) };
  }
  const date = toLocalDate(filter);
  return date ? { from: dayKey(date), to: dayKey(date) } : undefined;
}

function matchesDay(value: unknown, filter: unknown): boolean {
  const date = toLocalDate(value);
  const range = dayRange(filter);
  if (!date || !range) return false;
  const day = dayKey(date);
  return (
    (range.from === undefined || day >= range.from) && (range.to === undefined || day <= range.to)
  );
}

/**
 * A regra do tipo para um valor e um filtro: lista casa com qualquer um dos
 * valores; data compara pelo dia local (intervalo inclusivo); texto procura
 * por trecho, sem caixa nem acento; o resto compara igual.
 */
function matchesValue<R>(
  value: unknown,
  filter: unknown,
  field: DataField<R> | undefined,
  locale: string,
): boolean {
  if (Array.isArray(filter)) {
    return Array.isArray(value)
      ? value.some((item) => filter.includes(item))
      : filter.includes(value);
  }
  const isDate =
    field?.type === "date" ||
    filter instanceof Date ||
    isRange(filter) ||
    (typeof filter === "string" && DATE_ONLY.test(filter) && isDateCell(value));
  if (isDate) return matchesDay(value, filter);
  if (typeof filter === "string") {
    if (Array.isArray(value)) return value.includes(filter);
    const isText = field ? (field.type ?? "text") === "text" : typeof value === "string";
    if (!isText) return String(value ?? "") === filter;
    return fold(String(value ?? ""), locale).includes(fold(filter, locale));
  }
  return Object.is(value, filter);
}

/**
 * Os itens que passam em todos os filtros com valor. Por chave: o `filterBy`
 * da chamada, o `filter` do campo ou a regra do tipo (data pelo dia local,
 * texto por trecho sem caixa nem acento, lista por qualquer um dos valores, o
 * resto por igualdade). Chave sem campo lê `item[chave]`. Sem filtro com
 * valor, devolve a mesma lista.
 *
 * @example
 * filterItems(orders, { status: ["open", "late"], createdAt: "2026-03-09" }, { fields, locale: "pt-BR" });
 */
export function filterItems<R>(
  items: readonly R[],
  filters: Record<string, unknown>,
  context: QueryContext<R>,
): readonly R[] {
  const { fields, filterBy, locale } = context;
  const tests: ((item: R) => boolean)[] = [];
  for (const [key, filter] of Object.entries(filters)) {
    if (isEmptyFilter(filter)) continue;
    const field = findField(fields, key);
    const own = filterBy?.[key] ?? field?.filter;
    if (own) {
      tests.push((item) => own(item, filter));
      continue;
    }
    if (field?.type === "actions") continue;
    const read = readerOf(field, key);
    tests.push((item) => matchesValue(read(item), filter, field, locale));
  }
  if (tests.length === 0) return items;
  return items.filter((item) => tests.every((test) => test(item)));
}

/** Os textos de um valor para a busca (lista vira os textos dos itens). */
function textsOf(value: unknown): string[] {
  if (value === undefined || value === null) return [];
  if (Array.isArray(value)) return value.flatMap(textsOf);
  if (typeof value === "string") return [value];
  if (typeof value === "number" || typeof value === "bigint") return [String(value)];
  return [];
}

/**
 * Os itens em que algum texto casa com a busca. Procura nas `search.keys`;
 * sem elas, nos campos de texto (ou com `searchable`) ou, sem `fields`, nas
 * propriedades de texto de primeiro nível do item. O `search.match` próprio
 * recebe o texto e a busca crus; o padrão dobra caixa e acento e casa quando
 * a busca inteira é trecho de algum texto ou quando cada palavra dela começa
 * uma palavra de algum texto, em qualquer ordem e campo ("excl ped" acha
 * "Excluir pedido"). Busca vazia devolve a mesma lista.
 *
 * @example
 * searchItems(customers, "joao", { locale: "pt-BR" }); // acha "João"
 */
export function searchItems<R>(
  items: readonly R[],
  query: string | undefined,
  context: QueryContext<R>,
): readonly R[] {
  if (query === undefined || query.trim() === "") return items;
  const { fields, search, locale } = context;
  const readers = search?.keys
    ? search.keys.map((key) => readerOf(findField(fields, key), key))
    : fields
      ? fields
          .filter(
            (field) =>
              field.type !== "actions" && (field.searchable ?? (field.type ?? "text") === "text"),
          )
          .map((field) => readerOf(field, field.id))
      : undefined;
  const texts = (item: R): string[] =>
    readers
      ? readers.flatMap((read) => textsOf(read(item)))
      : Object.values((item ?? {}) as object).filter(
          (value): value is string => typeof value === "string",
        );
  if (search?.match) {
    const match = search.match;
    return items.filter((item) => texts(item).some((text) => match(text, query)));
  }
  // Casa a busca inteira por trecho de um texto (como sempre) ou cada palavra
  // dela como começo de palavra de algum texto, em qualquer ordem e campo:
  // "excl ped" acha "Excluir pedido". Começo de palavra, e não trecho, para
  // "produto 1" não achar "Produto 21" só porque há um 1 no meio.
  const phrase = fold(query.trim(), locale);
  const terms = phrase.split(/\s+/);
  return items.filter((item) => {
    const folded = texts(item).map((text) => fold(text, locale));
    if (folded.some((text) => text.includes(phrase))) return true;
    const words = folded.flatMap((text) => text.split(/[^\p{L}\p{N}]+/u));
    return terms.every((term) => words.some((word) => word.startsWith(term)));
  });
}

/**
 * Se o campo ordena, pela mesma regra do `sortItems` (sem `sortBy` da
 * chamada): o cabeçalho da `DataTable` no cliente usa esta, para a ordem que
 * chega de fora (URL) valer só onde o cabeçalho deixa ordenar. Uso interno.
 */
export function isFieldSortable<R>(field: DataField<R>): boolean {
  return isSortable(field, false);
}

function isSortable<R>(field: DataField<R> | undefined, hasCallSort: boolean): boolean {
  if (!field) return true;
  if (field.sortable !== undefined) return field.sortable;
  if (field.type === "actions") return false;
  if (field.type === "custom") return !!(field.accessor || field.sort || hasCallSort);
  return true;
}

type SortKind = "number" | "date" | "status" | "text";

function isEmptyValue(value: unknown): boolean {
  return value === undefined || value === null || value === "";
}

/** A regra de ordem do campo; sem tipo que a diga, sai do primeiro valor não vazio. */
function sortKindOf<R>(field: DataField<R> | undefined, values: readonly unknown[]): SortKind {
  switch (field?.type) {
    case "number":
    case "date":
    case "status":
    case "text":
      return field.type;
    case undefined:
      if (field) return "text";
  }
  const sample = values.find((value) => !isEmptyValue(value));
  if (typeof sample === "number") return "number";
  if (sample instanceof Date || (typeof sample === "string" && toLocalDate(sample))) return "date";
  return "text";
}

/** A chave de ordem de um valor; `undefined` é o vazio, que vai por último. */
function sortKeyOf(
  kind: SortKind,
  value: unknown,
  statusOrder: ReadonlyMap<string, number>,
): number | string | undefined {
  if (isEmptyValue(value)) return undefined;
  switch (kind) {
    case "number": {
      const number = typeof value === "number" ? value : Number(value);
      return Number.isNaN(number) ? undefined : number;
    }
    case "date":
      return toLocalDate(value)?.getTime();
    case "status":
      return statusOrder.get(String(value));
    case "text":
      return String(value);
  }
}

/**
 * Os itens na ordem de `sort`, numa lista nova; sem ordem, ou por campo que
 * não ordena, devolve a mesma lista. O comparador sai do `sortBy` da
 * chamada, do `sort` do campo ou da regra do tipo: número, data pelo
 * instante, `status` pela ordem do mapa e texto pelo `compareText` do
 * locale. Na regra do tipo, o vazio (e o status fora do mapa) fica por último
 * nas duas direções; o `desc` inverte também o comparador próprio. A ordem é
 * estável, e a chave de cada item é lida uma vez só.
 *
 * @example
 * sortItems(products, { id: "price", desc: true }, { fields, locale: "pt-BR" });
 */
export function sortItems<R>(
  items: readonly R[],
  sort: CollectionState["sort"],
  context: QueryContext<R>,
): readonly R[] {
  if (!sort) return items;
  const { fields, sortBy, locale } = context;
  const field = findField(fields, sort.id);
  const own = sortBy?.[sort.id] ?? field?.sort;
  if (!isSortable(field, !!sortBy?.[sort.id])) return items;
  const direction = sort.desc ? -1 : 1;
  const order = items.map((item, index) => index);

  if (own) {
    order.sort((a, b) => direction * own(items[a], items[b]) || a - b);
    return order.map((index) => items[index]);
  }

  const read = readerOf(field, sort.id);
  const values = items.map(read);
  const kind = sortKindOf(field, values);
  const statusOrder = new Map(Object.keys(field?.statuses ?? {}).map((key, index) => [key, index]));
  const keys = values.map((value) => sortKeyOf(kind, value, statusOrder));
  order.sort((a, b) => {
    const left = keys[a];
    const right = keys[b];
    if (left === undefined || right === undefined) {
      if (left === right) return a - b;
      return left === undefined ? 1 : -1;
    }
    const base =
      typeof left === "string" || typeof right === "string"
        ? compareText(String(left), String(right), locale)
        : left - right;
    return direction * base || a - b;
  });
  return order.map((index) => items[index]);
}

/** O tamanho de página padrão do motor (o `KitDefaults.Collection` o troca no hook). */
export const DEFAULT_PAGE_SIZE = 10;

/**
 * A página `page` (a partir de 1) com `pageSize` itens. Página além do fim
 * volta à última; sem itens, a página fica como veio e `pageCount` é 0.
 * Página que não é número vira 1, e tamanho que não é número vira 10.
 *
 * @example
 * paginateItems(items, 9, 10); // 23 itens: { items: [21º–23º], page: 3, pageCount: 3 }
 */
export function paginateItems<R>(
  items: readonly R[],
  page: number,
  pageSize: number,
): { items: R[]; page: number; pageCount: number } {
  // Valor que não é número (`?page=abc` lido por `Number`) vira o padrão.
  const size = Number.isFinite(pageSize) ? Math.max(1, Math.floor(pageSize)) : DEFAULT_PAGE_SIZE;
  const asked = Number.isFinite(page) ? page : 1;
  const pageCount = Math.ceil(items.length / size);
  const current = pageCount === 0 ? asked : Math.min(Math.max(1, asked), pageCount);
  const start = (Math.max(1, current) - 1) * size;
  return { items: items.slice(start, start + size), page: current, pageCount };
}

/**
 * A coleção inteira de uma vez, sem React: ordena, filtra e busca, e pagina.
 * Serve ao servidor, a um worker ou a um teste; no componente, use o
 * `useCollection`, que guarda o estado e só refaz a etapa que mudou.
 *
 * @example
 * const { items, total, pageCount } = queryItems(orders, state, { fields, locale: "pt-BR" });
 */
export function queryItems<R>(
  items: readonly R[],
  state: CollectionState,
  context: QueryContext<R>,
): CollectionPage<R> {
  const sorted = sortItems(items, state.sort, context);
  const filtered = searchItems(filterItems(sorted, state.filters, context), state.search, context);
  const page = paginateItems(filtered, state.page, state.pageSize);
  return { ...page, filtered, total: filtered.length };
}
