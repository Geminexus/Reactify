/**
 * Formatação de números, datas e tamanhos do kit, em pt-BR. Fonte única:
 * tabela, filtros, campos, métricas e os componentes de domínio usam estas
 * funções, para custo, tokens, duração, data e tamanho de arquivo aparecerem
 * iguais em toda tela. Nenhum componente cria o próprio `Intl.*Format`.
 */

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
const dateFormats = {
  date: new Intl.DateTimeFormat("pt-BR", { dateStyle: "short" }),
  datetime: new Intl.DateTimeFormat("pt-BR", { dateStyle: "short", timeStyle: "short" }),
  time: new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" }),
} as const;

/** O que a data mostra: só o dia, dia e hora, ou só a hora. */
export type DateFormat = keyof typeof dateFormats;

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

// Data sem hora (`2026-03-09`, o valor do campo de data): o `Date` a leria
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
 * Data em pt-BR: `date` ("09/03/2026"), `datetime` ("09/03/2026, 14:05", o
 * padrão) ou `time` ("14:05"). Valor que não é data vira `undefined`.
 */
export function formatDate(value: unknown, format: DateFormat = "datetime"): string | undefined {
  const date = toDate(value);
  return date ? dateFormats[format].format(date) : undefined;
}

const sizeFormat = new Intl.NumberFormat("pt-BR", { maximumFractionDigits: 1 });
const sizeUnits = ["KB", "MB", "GB", "TB"] as const;

/** Tamanho de arquivo legível, em base 1024: "512 B", "820 KB", "1,2 MB". */
export function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${countFormat.format(Math.max(0, bytes))} B`;
  let value = bytes / 1024;
  let unit = 0;
  while (value >= 1024 && unit < sizeUnits.length - 1) {
    value /= 1024;
    unit += 1;
  }
  return `${sizeFormat.format(value)} ${sizeUnits[unit]}`;
}
