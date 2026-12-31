/**
 * Formatação de números, moeda, datas e tamanhos do kit, e a ordem de texto,
 * no `locale` pedido. Fonte única: tabela, filtros, campos e métricas usam
 * estas funções, para o mesmo valor aparecer igual em toda tela. Nenhum
 * componente cria o próprio `Intl.*`. Toda função recebe o `locale` (e a
 * moeda, quando formata dinheiro); nos componentes, `useFormat()` as entrega
 * ligadas ao `locale` e à `currency` do `KitProvider`.
 */
import { warnOnce } from "./dev-warning";

/**
 * Como um número aparece: inteiro com milhar, decimal (até 2 casas), porcentagem
 * (recebe a fração: `0.125` vira "12,5%"), dinheiro na moeda dada, duração em
 * milissegundos ou contagem compacta ("48,2 mil"). Sempre com algarismos
 * tabulares.
 */
export type NumberFormat = "integer" | "decimal" | "percent" | "currency" | "duration" | "compact";

/**
 * O locale do número, para `currency` a moeda (código ISO 4217, como `"BRL"`)
 * e, para `decimal` e `percent`, `fractionDigits`: as casas fixas (mínimo e
 * máximo), um inteiro de 0 a 20 (fora disso, avisa em dev e limita). Sem ele,
 * `decimal` mostra até 2 casas e `percent` até 1.
 */
export interface NumberFormatOptions {
  locale: string;
  currency?: string;
  fractionDigits?: number;
}

const numberOptions = {
  integer: { maximumFractionDigits: 0 },
  // Uma casa: tamanhos e durações ("1,2 MB", "4,2 s").
  oneDecimal: { maximumFractionDigits: 1 },
  decimal: { maximumFractionDigits: 2 },
  percent: { style: "percent", maximumFractionDigits: 1 },
  compact: { notation: "compact", maximumFractionDigits: 1 },
  count: {},
} as const satisfies Record<string, Intl.NumberFormatOptions>;

// Um formato por locale + formato + casas, criado uma vez: o kit não cria
// `Intl.*Format` a cada chamada.
const numberFormatCache = new Map<string, Intl.NumberFormat>();

const MAX_FRACTION_DIGITS = 20;

/**
 * As casas dentro de 0–20, inteiras: fora da faixa, o `Intl` lança
 * `RangeError` (ou aceita, conforme o motor). Avisa em dev e limita; valor que
 * não é número vira o padrão do formato.
 */
function clampFractionDigits(fractionDigits: number | undefined): number | undefined {
  if (fractionDigits === undefined) return undefined;
  const valid = Number.isFinite(fractionDigits);
  const clamped = valid
    ? Math.min(MAX_FRACTION_DIGITS, Math.max(0, Math.trunc(fractionDigits)))
    : undefined;
  if (clamped !== fractionDigits) {
    warnOnce(
      `formatNumber: \`fractionDigits\` ${fractionDigits} fora de 0 a ${MAX_FRACTION_DIGITS} (inteiro); vale ${clamped ?? "o padrão do formato"}. Passe um inteiro de 0 a ${MAX_FRACTION_DIGITS}.`,
    );
  }
  return clamped;
}

function numberFormatter(
  kind: keyof typeof numberOptions,
  locale: string,
  rawFractionDigits?: number,
): Intl.NumberFormat {
  const fractionDigits = clampFractionDigits(rawFractionDigits);
  const key = `${locale}\u0000${kind}\u0000${fractionDigits ?? ""}`;
  let formatter = numberFormatCache.get(key);
  if (!formatter) {
    formatter = new Intl.NumberFormat(locale, {
      ...numberOptions[kind],
      ...(fractionDigits === undefined
        ? {}
        : { minimumFractionDigits: fractionDigits, maximumFractionDigits: fractionDigits }),
    });
    numberFormatCache.set(key, formatter);
  }
  return formatter;
}

const dateFormatOptions = {
  date: { dateStyle: "short" },
  datetime: { dateStyle: "short", timeStyle: "short" },
  time: { hour: "2-digit", minute: "2-digit" },
  month: { month: "long", year: "numeric" },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

/** O que a data mostra: só o dia, dia e hora, só a hora, ou o mês com o ano. */
export type DateFormat = keyof typeof dateFormatOptions;

// Um formato por par locale + formato, criado uma vez: o kit não cria
// `Intl.*Format` a cada chamada.
const dateFormatCache = new Map<string, Intl.DateTimeFormat>();

function dateFormatter(format: DateFormat, locale: string): Intl.DateTimeFormat {
  const key = `${locale}\u0000${format}`;
  let formatter = dateFormatCache.get(key);
  if (!formatter) {
    formatter = new Intl.DateTimeFormat(locale, dateFormatOptions[format]);
    dateFormatCache.set(key, formatter);
  }
  return formatter;
}

/** Duração em milissegundos, legível: "850 ms", "4,2 s", "3 min 05 s", "1 h 02 min". */
function formatDuration(ms: number, locale: string): string {
  if (ms < 1000) {
    return `${numberFormatter("integer", locale).format(Math.max(0, Math.round(ms)))} ms`;
  }
  const seconds = ms / 1000;
  if (seconds < 60) return `${numberFormatter("oneDecimal", locale).format(seconds)} s`;
  const totalSeconds = Math.round(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  if (minutes < 60) return `${minutes} min ${String(totalSeconds % 60).padStart(2, "0")} s`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;
}

/**
 * Número no formato pedido, no `locale` das opções; valor que não é número
 * finito vira `undefined`. `currency` usa a moeda das opções com as casas
 * dela ("R$ 1.234,50" em pt-BR/BRL, "¥1,235" em en-US/JPY) e falha sem ela.
 */
export function formatNumber(
  format: NumberFormat,
  value: unknown,
  { locale, currency, fractionDigits }: NumberFormatOptions,
): string | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  if (fractionDigits !== undefined && format !== "decimal" && format !== "percent") {
    warnOnce(
      `formatNumber: \`fractionDigits\` é ignorado no formato \`${format}\`; só vale em \`decimal\` e \`percent\`. Use um desses formatos ou tire \`fractionDigits\`.`,
    );
  }
  switch (format) {
    case "integer":
      return numberFormatter("integer", locale).format(value);
    case "decimal":
      return numberFormatter("decimal", locale, fractionDigits).format(value);
    case "percent":
      return numberFormatter("percent", locale, fractionDigits).format(value);
    case "currency":
      if (!currency) throw new Error('formatNumber("currency") precisa da moeda (`currency`).');
      return formatMoney(value, locale, currency);
    case "duration":
      return formatDuration(value, locale);
    case "compact":
      // Abaixo de 10 mil o número exato ainda se lê de relance.
      return numberFormatter(value < 10_000 ? "integer" : "compact", locale).format(value);
  }
}

/**
 * Interno: o valor formatado em pedaços que terminam num espaço (o comum, o
 * fixo e o estreito que o `Intl` põe entre moeda e número): "R$ 182.430,00"
 * vira "R$ " e "182.430,00". Quem mostra põe um ponto de quebra (`<wbr>`)
 * entre os pedaços: o valor longo desce a moeda ou a unidade para outra
 * linha, e o número nunca quebra no meio ("182.430," e "00" não se lê).
 */
export function splitAtSpaces(text: string): string[] {
  return text.match(/[^\s]*\s+|[^\s]+$/g) ?? [text];
}

/** Contagem (linhas, itens, pedidos) com separador de milhar: "48.210" em pt-BR. */
export function formatCount(value: number, locale: string): string {
  return numberFormatter("count", locale).format(value);
}

// Um `Intl.PluralRules` por locale, criado uma vez.
const pluralRulesCache = new Map<string, Intl.PluralRules>();

/**
 * As formas de uma mensagem com contagem. `#` vira a contagem formatada no
 * locale (`formatCount`). A chave numérica (`0`, `1`) casa a contagem exata
 * e vence a categoria do idioma; sem ela, vale a categoria do
 * `Intl.PluralRules`, e `other` é o fallback.
 * Todo `#` vira a contagem; não há `#` literal.
 */
export type PluralForms = {
  other: string;
  zero?: string;
  one?: string;
  two?: string;
  few?: string;
  many?: string;
  [count: number]: string;
};

/**
 * A forma de `forms` para `count` (inteiro: uma contagem) no `locale`, com `#`
 * trocado pela contagem.
 * Atenção: em português o `Intl` põe o 0 em `one` ("0 pedido"); passe a chave
 * `0` quando a contagem pode ser zero.
 *
 * @example
 * formatPlural(3, { one: "# pedido", other: "# pedidos" }, "pt-BR"); // "3 pedidos"
 * formatPlural(0, { 0: "Nenhum pedido", one: "# pedido", other: "# pedidos" }, "pt-BR");
 * // "Nenhum pedido"
 */
export function formatPlural(count: number, forms: PluralForms, locale: string): string {
  let rules = pluralRulesCache.get(locale);
  if (!rules) {
    rules = new Intl.PluralRules(locale);
    pluralRulesCache.set(locale, rules);
  }
  const template = forms[count] ?? forms[rules.select(count)] ?? forms.other;
  return template.replaceAll("#", formatCount(count, locale));
}

// Um comparador por locale, criado uma vez.
const collatorCache = new Map<string, Intl.Collator>();

/**
 * Compara dois textos na ordem alfabética do `locale`, sem diferenciar caixa
 * nem acento e com os números na ordem natural ("item 2" antes de "item 10").
 * Serve ao `Array.prototype.sort` e à ordenação da `DataTable`.
 */
export function compareText(a: string, b: string, locale: string): number {
  let collator = collatorCache.get(locale);
  if (!collator) {
    collator = new Intl.Collator(locale, { sensitivity: "base", numeric: true });
    collatorCache.set(locale, collator);
  }
  return collator.compare(a, b);
}

// Data sem hora em texto (`2026-03-09`, como chega de uma API): o `Date` a leria
// como meia-noite UTC e, no Brasil, ela viraria o dia anterior.
const DATE_ONLY = /^(\d{4})-(\d{2})-(\d{2})$/;

function toDate(value: unknown): Date | undefined {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value;
  if (typeof value === "string") {
    const dateOnly = DATE_ONLY.exec(value);
    const date = dateOnly
      ? new Date(Number(dateOnly[1]), Number(dateOnly[2]) - 1, Number(dateOnly[3]))
      : new Date(value);
    return Number.isNaN(date.getTime()) ? undefined : date;
  }
  if (typeof value === "number") return toDate(new Date(value));
  return undefined;
}

// ISO 8601 com hora: `yyyy-MM-ddTHH:mm`, com segundos, fração e fuso opcionais.
const DATE_TIME = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}(:\d{2}(\.\d+)?)?(Z|[+-]\d{2}:?\d{2})?$/;

/**
 * Lê uma data: `Date`, timestamp (milissegundos) ou texto ISO 8601
 * (`yyyy-MM-dd`, `yyyy-MM-ddTHH:mm…`). `yyyy-MM-dd` vira a meia-noite local
 * (não UTC: "2026-03-09" continua dia 9 no Brasil); a hora sem fuso também é
 * local. Outro texto, como "09/03/2026" ou "ontem", e data inválida
 * ("2026-02-31") dão `undefined`.
 *
 * @example
 * toLocalDate("2026-03-09"); // 9 de março, 00:00 no fuso do navegador
 */
export function toLocalDate(value: unknown): Date | undefined {
  if (value instanceof Date) return Number.isNaN(value.getTime()) ? undefined : value;
  if (typeof value === "number") {
    return Number.isFinite(value) ? toLocalDate(new Date(value)) : undefined;
  }
  if (typeof value !== "string") return undefined;
  const dateOnly = DATE_ONLY.exec(value);
  const isDateTime = !dateOnly && DATE_TIME.test(value);
  if (!dateOnly && !isDateTime) return undefined;
  // O `Date` rola "31 de fevereiro" para março, com ou sem hora: o dia que
  // não existe no calendário é inválido (o fuso não muda isso).
  const [year, month, day] = value.slice(0, 10).split("-").map(Number);
  const calendar = new Date(year, month - 1, day);
  if (calendar.getMonth() !== month - 1 || calendar.getDate() !== day) return undefined;
  if (dateOnly) return calendar;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

/**
 * Data no `locale`: `date` ("09/03/2026" em pt-BR, "3/9/26" em en-US),
 * `datetime` ("09/03/2026, 14:05"), `time` ("14:05") ou `month` ("março de
 * 2026", o mês por extenso com o ano). Valor que não é data
 * vira `undefined`.
 */
export function formatDate(value: unknown, format: DateFormat, locale: string): string | undefined {
  const date = toDate(value);
  return date ? dateFormatter(format, locale).format(date) : undefined;
}

const monthNamesCache = new Map<string, readonly string[]>();

/**
 * Os doze nomes curtos de mês do `locale`, de janeiro a dezembro, sem o ponto
 * da abreviação ("jan", "fev"…): o texto das células de uma grade de meses.
 * Interno (o mês por extenso com o ano sai do `formatDate` com `"month"`).
 */
export function shortMonthNames(locale: string): readonly string[] {
  let names = monthNamesCache.get(locale);
  if (!names) {
    const formatter = new Intl.DateTimeFormat(locale, { month: "short" });
    names = Array.from({ length: 12 }, (_, month) =>
      formatter.format(new Date(2026, month, 1)).replace(/\.$/, ""),
    );
    monthNamesCache.set(locale, names);
  }
  return names;
}

/** Como o tempo relativo é escrito: por extenso ("há 5 minutos") ou curto ("há 5 min."). */
export type RelativeTimeStyle = "long" | "short" | "narrow";

/** Opções do `formatRelative`. */
export interface RelativeTimeOptions {
  /** O instante de comparação. Padrão: agora (`Date.now()`). */
  now?: Date | number | undefined;
  /** Por extenso ou abreviado. Padrão: `"long"`. */
  style?: RelativeTimeStyle | undefined;
}

const relativeFormatCache = new Map<string, Intl.RelativeTimeFormat>();

// Do menor para o maior: até quantas unidades vale a unidade e quantos
// milissegundos ela tem. Abaixo de 45 s é "agora".
const relativeSteps = [
  { unit: "minute", ms: 60_000, upTo: 60 },
  { unit: "hour", ms: 3_600_000, upTo: 24 },
  { unit: "day", ms: 86_400_000, upTo: 7 },
  { unit: "week", ms: 604_800_000, upTo: 4.35 },
  { unit: "month", ms: 2_629_800_000, upTo: 12 },
  { unit: "year", ms: 31_557_600_000, upTo: Infinity },
] as const;

/**
 * Quanto tempo faz (ou falta) desde `value`, no `locale`: "agora", "há 5
 * minutos", "ontem", "em 3 dias", "há 2 meses". A unidade sobe sozinha
 * (minuto, hora, dia, semana, mês, ano). O passado arredonda para baixo,
 * como as pessoas contam ("há 1 hora" até completar 2); o futuro, para o
 * mais próximo (um prazo de 5 horas segue "em 5 horas" até faltar 4 e meia).
 * Valor que não é data vira `undefined`.
 *
 * @example
 * formatRelative(order.createdAt, "pt-BR"); // "há 5 minutos"
 * formatRelative(invoice.dueAt, "pt-BR", { style: "short" }); // "em 3 dias"
 */
export function formatRelative(
  value: unknown,
  locale: string,
  options: RelativeTimeOptions = {},
): string | undefined {
  const date = toDate(value);
  if (!date) return undefined;
  const style = options.style ?? "long";
  const key = `${locale}\u0000${style}`;
  let formatter = relativeFormatCache.get(key);
  if (!formatter) {
    formatter = new Intl.RelativeTimeFormat(locale, { numeric: "auto", style });
    relativeFormatCache.set(key, formatter);
  }
  const now = toDate(options.now)?.getTime() ?? Date.now();
  const diff = date.getTime() - now;
  const distance = Math.abs(diff);
  if (distance < 45_000) return formatter.format(0, "second");
  for (const step of relativeSteps) {
    // O passado arredonda para baixo; o futuro, para o mais próximo.
    const amount = Math.max(1, (diff < 0 ? Math.floor : Math.round)(distance / step.ms));
    if (amount < step.upTo) return formatter.format(diff < 0 ? -amount : amount, step.unit);
  }
  return undefined;
}

const sizeUnits = ["KB", "MB", "GB", "TB"] as const;

/**
 * Tamanho de arquivo legível no `locale`, em base 1024: "512 B", "820 KB",
 * "1,2 MB" em pt-BR ("1.2 MB" em en-US).
 */
export function formatBytes(bytes: number, locale: string): string {
  if (bytes < 1024) return `${formatCount(Math.max(0, bytes), locale)} B`;
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < sizeUnits.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${numberFormatter("oneDecimal", locale).format(value)} ${sizeUnits[unit]}`;
}

/**
 * Dinheiro no `locale` e na `currency` dados, com as casas da moeda:
 * "R$ 1.234,50" em pt-BR/BRL, "$1,234.50" em en-US/USD. É o que o
 * `formatNumber("currency")` e o campo de moeda mostram.
 */
export function formatMoney(value: number, locale: string, currency: string): string {
  return moneyFormats(locale, currency).display.format(value);
}

interface MoneyFormats {
  /** Com símbolo e milhar: "R$ 1.234,50". */
  display: Intl.NumberFormat;
  /** Para edição, sem símbolo nem milhar: "1234,50". */
  input: Intl.NumberFormat;
  /** Casas decimais da moeda no locale (2 no real e no dólar, 0 no iene). */
  digits: number;
  /** Separador decimal do locale. */
  decimal: string;
}

// Os formatos de cada par locale + moeda, criados uma vez: o kit não cria
// `Intl.*Format` a cada chamada (o campo de moeda formata a cada tecla).
const moneyFormatCache = new Map<string, MoneyFormats>();

function moneyFormats(locale: string, currency: string): MoneyFormats {
  const key = `${locale}\u0000${currency}`;
  let formats = moneyFormatCache.get(key);
  if (!formats) {
    const display = new Intl.NumberFormat(locale, { style: "currency", currency });
    const digits = display.resolvedOptions().maximumFractionDigits ?? 2;
    formats = {
      display,
      input: new Intl.NumberFormat(locale, {
        minimumFractionDigits: digits,
        maximumFractionDigits: digits,
        useGrouping: false,
      }),
      digits,
      decimal:
        new Intl.NumberFormat(locale).formatToParts(1.5).find((part) => part.type === "decimal")
          ?.value ?? ".",
    };
    moneyFormatCache.set(key, formats);
  }
  return formats;
}

/**
 * O valor de dinheiro para edição, sem símbolo nem milhar e com as casas da
 * moeda: "1234,50" em pt-BR/BRL. É o que o campo de moeda mostra ao ganhar foco.
 */
export function formatMoneyInput(value: number, locale: string, currency: string): string {
  return moneyFormats(locale, currency).input.format(value);
}

/**
 * Lê um valor de dinheiro digitado no `locale`: fica só com os algarismos, o
 * sinal e o separador decimal do locale ("1.234,5" em pt-BR e "1,234.5" em
 * en-US dão 1234.5); símbolo de moeda e separador de milhar caem. Arredonda
 * às casas da moeda ("1,999" em BRL dá 2), para o valor guardado ser o que
 * aparece formatado. Texto sem algarismo vira `undefined`.
 */
export function parseMoney(text: string, locale: string, currency: string): number | undefined {
  const { decimal, digits } = moneyFormats(locale, currency);
  let normalized = "";
  for (const char of text) {
    if (char >= "0" && char <= "9") normalized += char;
    else if (char === decimal) normalized += ".";
    else if (char === "-" && normalized === "") normalized = "-";
  }
  if (!/\d/.test(normalized)) return undefined;
  // O arredondamento desloca a vírgula pela notação exponencial, sobre o texto
  // decimal: `1.005 * 100` em ponto flutuante daria 100.49999.
  const value = Number(`${Math.round(Number(`${normalized}e${digits}`))}e-${digits}`);
  return Number.isFinite(value) ? value : undefined;
}
