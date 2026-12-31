/**
 * Mês, semana e ano como valor de campo: a leitura, a escrita e o intervalo
 * de datas de cada um. Sem `date-fns` (só o `Date` local), para os helpers
 * públicos não levarem a biblioteca ao pacote inicial de quem os importa.
 *
 * Os formatos são os do ISO 8601, os mesmos do `<input type="month">` e do
 * `<input type="week">`: mês `"2026-12"`, semana `"2026-W53"`. O ano é o
 * número (`2026`). Os dois textos ordenam certo como texto.
 */

/** O intervalo de dias de um período: do primeiro ao último, à meia-noite local. */
export interface PeriodRange {
  from: Date;
  to: Date;
}

/** Um mês do calendário: o ano e o mês, de 1 a 12. */
export interface YearMonth {
  year: number;
  month: number;
}

/** Uma semana ISO: o ano da semana (o da quinta-feira dela) e o número, de 1 a 53. */
export interface IsoWeek {
  year: number;
  week: number;
}

const MONTH_VALUE = /^(\d{4})-(0[1-9]|1[0-2])$/;
const WEEK_VALUE = /^(\d{4})-W(0[1-9]|[1-4]\d|5[0-3])$/;
const WEEK_MS = 7 * 24 * 60 * 60 * 1000;

const pad = (value: number, size: number) => String(value).padStart(size, "0");

/** O ano serve de valor? Inteiro de quatro algarismos (de 1000 a 9999). */
export function isYearValue(value: unknown): value is number {
  return typeof value === "number" && Number.isInteger(value) && value >= 1000 && value <= 9999;
}

/** Lê `"2026-12"`. Texto que não é um mês (`"2026-13"`, `"12/2026"`) dá `undefined`. */
export function parseMonthValue(value: unknown): YearMonth | undefined {
  const match = typeof value === "string" ? MONTH_VALUE.exec(value) : null;
  if (!match) return undefined;
  const year = Number(match[1]);
  return year >= 1000 ? { year, month: Number(match[2]) } : undefined;
}

/** Escreve o mês como `"2026-12"`. */
export function writeMonthValue({ year, month }: YearMonth): string {
  return `${pad(year, 4)}-${pad(month, 2)}`;
}

/**
 * O mês de uma data, como o valor do `MonthField`: `"2026-12"`. Usa o dia
 * local da data, sem passar por UTC.
 *
 * @example
 * toMonthValue(new Date(2026, 11, 31)); // "2026-12"
 */
export function toMonthValue(date: Date): string {
  return writeMonthValue({ year: date.getFullYear(), month: date.getMonth() + 1 });
}

/**
 * O primeiro e o último dia do mês `"2026-12"`, à meia-noite local: serve
 * direto de `{ from, to }` num filtro de período. Texto que não é um mês dá
 * `undefined`.
 *
 * @example
 * monthRange("2026-02"); // { from: 1 de fevereiro, to: 28 de fevereiro }
 */
export function monthRange(value: string): PeriodRange | undefined {
  const parsed = parseMonthValue(value);
  if (!parsed) return undefined;
  return {
    from: new Date(parsed.year, parsed.month - 1, 1),
    // O dia zero do mês seguinte é o último deste.
    to: new Date(parsed.year, parsed.month, 0),
  };
}

/** O primeiro e o último dia do ano, à meia-noite local. Valor que não é um ano dá `undefined`. */
export function yearRange(value: number): PeriodRange | undefined {
  if (!isYearValue(value)) return undefined;
  return { from: new Date(value, 0, 1), to: new Date(value, 11, 31) };
}

// A segunda-feira da semana da data (a semana ISO começa na segunda).
function mondayOf(date: Date): Date {
  const day = new Date(date.getFullYear(), date.getMonth(), date.getDate());
  day.setDate(day.getDate() - ((day.getDay() + 6) % 7));
  return day;
}

// A segunda-feira da semana 1 do ano: a semana que tem o dia 4 de janeiro
// (a que tem a primeira quinta-feira do ano).
function firstMonday(year: number): Date {
  return mondayOf(new Date(year, 0, 4));
}

/**
 * A semana ISO de uma data: o número e o ano da semana, que é o da
 * quinta-feira dela (31 de dezembro pode cair na semana 1 do ano seguinte, e
 * 1º de janeiro, na última do ano anterior).
 */
export function isoWeekOf(date: Date): IsoWeek {
  const monday = mondayOf(date);
  const thursday = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + 3);
  const year = thursday.getFullYear();
  // Meia-noite local dos dois lados: o arredondamento absorve a hora do horário de verão.
  const week = 1 + Math.round((monday.getTime() - firstMonday(year).getTime()) / WEEK_MS);
  return { year, week };
}

/** Lê `"2026-W53"`. Texto que não é uma semana que existe (`"2025-W53"`) dá `undefined`. */
export function parseWeekValue(value: unknown): IsoWeek | undefined {
  const match = typeof value === "string" ? WEEK_VALUE.exec(value) : null;
  if (!match) return undefined;
  const week = { year: Number(match[1]), week: Number(match[2]) };
  if (week.year < 1000) return undefined;
  // A semana 53 só existe em alguns anos: a volta confere.
  const back = isoWeekOf(weekMonday(week));
  return back.year === week.year && back.week === week.week ? week : undefined;
}

function weekMonday({ year, week }: IsoWeek): Date {
  const monday = firstMonday(year);
  monday.setDate(monday.getDate() + (week - 1) * 7);
  return monday;
}

/** Escreve a semana como `"2026-W53"`. */
export function writeWeekValue({ year, week }: IsoWeek): string {
  return `${pad(year, 4)}-W${pad(week, 2)}`;
}

/**
 * A semana ISO de uma data, como o valor do `WeekField`: `"2026-W53"`. A
 * semana vai de segunda a domingo e a semana 1 é a que tem a primeira
 * quinta-feira do ano.
 *
 * @example
 * toWeekValue(new Date(2027, 0, 3)); // "2026-W53" (domingo, ainda a última semana de 2026)
 */
export function toWeekValue(date: Date): string {
  return writeWeekValue(isoWeekOf(date));
}

/**
 * A segunda-feira e o domingo da semana `"2026-W53"`, à meia-noite local:
 * serve direto de `{ from, to }` num filtro de período. Texto que não é uma
 * semana que existe dá `undefined`.
 *
 * @example
 * weekRange("2026-W53"); // { from: 28 de dezembro de 2026, to: 3 de janeiro de 2027 }
 */
export function weekRange(value: string): PeriodRange | undefined {
  const parsed = parseWeekValue(value);
  if (!parsed) return undefined;
  const from = weekMonday(parsed);
  return { from, to: new Date(from.getFullYear(), from.getMonth(), from.getDate() + 6) };
}
