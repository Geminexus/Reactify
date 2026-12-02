/**
 * Formatação de números, datas e tamanhos do kit, em pt-BR. Fonte única:
 * tabela, filtros, campos, métricas e os componentes de domínio usam estas
 * funções, para custo, tokens, duração, data e tamanho de arquivo aparecerem
 * iguais em toda tela. Nenhum componente cria o próprio `Intl.*Format`. O
 * dinheiro do campo de moeda (`formatMoney`, `formatMoneyInput`, `parseMoney`) e
 * a data digitada do campo de data (`dateInputFormat`, `formatDateInput`,
 * `parseDateInput`) são a exceção ao pt-BR fixo: seguem o `locale` do `KitProvider`.
 * O `formatBytes` aceita o `locale`, para o campo de arquivo seguir o provider,
 * e o `formatDate` também, para as pílulas de filtro.
 */
import { format as formatWithPattern, isValid, parse } from "date-fns";

/** Como um número aparece: sempre com algarismos tabulares. */
export type NumberFormat = "integer" | "currency" | "duration" | "tokens";

const integerFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 0 });
// Custo de modelo vive na casa dos décimos de centavo: quatro casas fixas
// mantêm a coluna alinhada e não escondem execução barata como "US$ 0,00".
const currencyFormat = new Intl.NumberFormat("pt-BR", {
  style: "currency",
  currency: "USD",
  minimumFractionDigits: 4,
  maximumFractionDigits: 4,
});
const compactFormat = new Intl.NumberFormat("pt-BR", {
  notation: "compact",
  maximumFractionDigits: 1,
});
const decimalFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const countFormat = new Intl.NumberFormat("pt-BR");
const dateFormatOptions = {
  date: { dateStyle: "short" },
  datetime: { dateStyle: "short", timeStyle: "short" },
  time: { hour: "2-digit", minute: "2-digit" },
} as const satisfies Record<string, Intl.DateTimeFormatOptions>;

/** O que a data mostra: só o dia, dia e hora, ou só a hora. */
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
function formatDuration(ms: number): string {
  if (ms < 1000) return `${integerFormat.format(Math.max(0, Math.round(ms)))} ms`;
  const seconds = ms / 1000;
  if (seconds < 60) return `${decimalFormat.format(seconds)} s`;
  const totalSeconds = Math.round(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  if (minutes < 60) return `${minutes} min ${String(totalSeconds % 60).padStart(2, "0")} s`;
  return `${Math.floor(minutes / 60)} h ${String(minutes % 60).padStart(2, "0")} min`;
}

/** Número no formato pedido; valor que não é número finito vira `undefined`. */
export function formatNumber(format: NumberFormat, value: unknown): string | undefined {
  if (typeof value !== "number" || !Number.isFinite(value)) return undefined;
  switch (format) {
    case "integer":
      return integerFormat.format(value);
    case "currency":
      return currencyFormat.format(value);
    case "duration":
      return formatDuration(value);
    case "tokens":
      // Abaixo de 10 mil o número exato ainda se lê de relance.
      return value < 10_000 ? integerFormat.format(value) : compactFormat.format(value);
  }
}

/** Contagem (linhas, itens, execuções) com separador de milhar: "48.210". */
export function formatCount(value: number): string {
  return countFormat.format(value);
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

/**
 * Data no `locale` (pt-BR sem ele): `date` ("09/03/2026"), `datetime`
 * ("09/03/2026, 14:05", o padrão) ou `time` ("14:05"). As pílulas de filtro
 * passam o `locale` do `KitProvider` ("3/9/26" em en-US). Valor que não é
 * data vira `undefined`.
 */
export function formatDate(
  value: unknown,
  format: DateFormat = "datetime",
  locale = "pt-BR",
): string | undefined {
  const date = toDate(value);
  return date ? dateFormatter(format, locale).format(date) : undefined;
}

const sizeUnits = ["KB", "MB", "GB", "TB"] as const;

/**
 * Tamanho de arquivo legível, em base 1024: "512 B", "820 KB", "1,2 MB". O
 * campo de arquivo passa o `locale` do `KitProvider` ("1.2 MB" em en-US); sem
 * ele, pt-BR.
 */
export function formatBytes(bytes: number, locale = "pt-BR"): string {
  const { count, size } = sizeFormats(locale);
  if (bytes < 1024) return `${count.format(Math.max(0, bytes))} B`;
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < sizeUnits.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${size.format(value)} ${sizeUnits[unit]}`;
}

// Um par de formatos por locale, criado uma vez: o kit não cria `Intl.*Format` a cada chamada.
const sizeFormatCache = new Map<string, { count: Intl.NumberFormat; size: Intl.NumberFormat }>();

function sizeFormats(locale: string) {
  let formats = sizeFormatCache.get(locale);
  if (!formats) {
    formats = {
      count: new Intl.NumberFormat(locale),
      size: new Intl.NumberFormat(locale, { maximumFractionDigits: 1 }),
    };
    sizeFormatCache.set(locale, formats);
  }
  return formats;
}

/**
 * Valor de dinheiro digitado num campo, no `locale` e na `currency` dados:
 * "R$ 1.234,50" em pt-BR/BRL, "$1,234.50" em en-US/USD. Diferente do
 * `formatNumber("currency")`, que é o custo de modelo em pt-BR com quatro casas.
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

/** Uma parte da data digitada, na ordem em que o locale a escreve. */
export type DateInputPart = { type: "day" | "month" | "year" } | { type: "literal"; value: string };

/**
 * Como uma data se digita num locale: dia, mês e ano com dois, dois e quatro
 * algarismos, na ordem e com os separadores do `Intl` ("dd/mm/aaaa" em pt-BR,
 * "mm/dd/yyyy" em en-US, "dd.mm.yyyy" em de-DE).
 */
export interface DateInputFormat {
  parts: readonly DateInputPart[];
  /** Padrão da máscara do kit (`#` é algarismo): `"##/##/####"`. */
  mask: string;
  /** O mesmo padrão para ler e escrever a data: `"dd/MM/yyyy"`. */
  pattern: string;
}

const partTokens = {
  day: { mask: "##", pattern: "dd" },
  month: { mask: "##", pattern: "MM" },
  year: { mask: "####", pattern: "yyyy" },
} as const;

/**
 * O formato de digitação de data do `locale`, tirado do `Intl`. Separador com
 * `#`, `A` ou `X` (os tokens da máscara) falha: viraria um lugar de digitação.
 */
export function dateInputFormat(locale: string): DateInputFormat {
  const sample = new Intl.DateTimeFormat(locale, {
    day: "2-digit",
    month: "2-digit",
    year: "numeric",
  }).formatToParts(new Date(2026, 11, 31));
  const parts: DateInputPart[] = [];
  let mask = "";
  let pattern = "";
  for (const part of sample) {
    if (part.type === "day" || part.type === "month" || part.type === "year") {
      parts.push({ type: part.type });
      mask += partTokens[part.type].mask;
      pattern += partTokens[part.type].pattern;
    } else if (part.type === "literal") {
      if (/[#AX]/.test(part.value)) {
        throw new Error(`O separador de data "${part.value}" do locale ${locale} vira máscara.`);
      }
      parts.push({ type: "literal", value: part.value });
      mask += part.value;
      // Letra no separador é texto, não campo do padrão: vai entre aspas.
      pattern += /[a-z]/i.test(part.value) ? `'${part.value.replaceAll("'", "''")}'` : part.value;
    } else {
      throw new Error(`Parte de data inesperada no locale ${locale}: ${part.type}.`);
    }
  }
  return { parts, mask, pattern };
}

/** A data como se digita no formato: "15/03/2026". */
export function formatDateInput(date: Date, format: DateInputFormat): string {
  return formatWithPattern(date, format.pattern);
}

/**
 * Lê a data digitada no formato. Só texto completo e de uma data que existe
 * vira `Date` (meia-noite local); "31/02/2026", "15/03/20" e "" viram
 * `undefined`.
 */
export function parseDateInput(text: string, format: DateInputFormat): Date | undefined {
  if (text.length !== format.mask.length) return undefined;
  const date = parse(text, format.pattern, new Date(2000, 0, 1));
  // A volta confere que nada foi ajustado na leitura (dia 31 num mês de 30).
  return isValid(date) && formatDateInput(date, format) === text ? date : undefined;
}
