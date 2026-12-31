/**
 * Os períodos de calendário que relatório e filtro pedem ("Hoje", "Últimos 7
 * dias", "Este mês"), como função pura do dia de hoje. Sem `date-fns`: o
 * módulo sai por `helpers` e não pode levar a biblioteca ao pacote inicial.
 */

/** Um período de dias: as duas pontas à meia-noite local, incluídas. */
export interface DateRange {
  from: Date;
  to: Date;
}

/** Os períodos que o kit sabe calcular, na ordem em que o `DateField` os lista. */
export const dateRangePresetIds = [
  "today",
  "yesterday",
  "last7Days",
  "last30Days",
  "thisMonth",
  "lastMonth",
  "thisYear",
] as const;

export type DateRangePresetId = (typeof dateRangePresetIds)[number];

// O dia a `offset` dias de `date`, à meia-noite local. Pelo construtor, e não
// por soma de milissegundos: o dia da troca de horário tem 23 ou 25 horas.
function dayAt(date: Date, offset = 0): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate() + offset);
}

/**
 * As duas pontas do período `preset` contado a partir de `today`, à meia-noite
 * local e incluídas ("últimos 7 dias" vai de seis dias atrás até hoje). O
 * `today` é sempre um argumento: a função não lê o relógio, então o mesmo
 * cálculo serve no servidor, no teste e no filtro que o app monta fora do
 * campo.
 *
 * @example
 * dateRangePreset("last7Days", new Date(2026, 2, 15));
 * // { from: 9 de março de 2026, to: 15 de março de 2026 }
 * dateRangePreset("lastMonth", new Date(2026, 0, 10));
 * // { from: 1º de dezembro de 2025, to: 31 de dezembro de 2025 }
 */
export function dateRangePreset(preset: DateRangePresetId, today: Date): DateRange {
  const year = today.getFullYear();
  const month = today.getMonth();
  switch (preset) {
    case "today":
      return { from: dayAt(today), to: dayAt(today) };
    case "yesterday":
      return { from: dayAt(today, -1), to: dayAt(today, -1) };
    case "last7Days":
      return { from: dayAt(today, -6), to: dayAt(today) };
    case "last30Days":
      return { from: dayAt(today, -29), to: dayAt(today) };
    case "thisMonth":
      // Dia 0 do mês seguinte é o último deste.
      return { from: new Date(year, month, 1), to: new Date(year, month + 1, 0) };
    case "lastMonth":
      return { from: new Date(year, month - 1, 1), to: new Date(year, month, 0) };
    case "thisYear":
      return { from: new Date(year, 0, 1), to: new Date(year, 11, 31) };
    default:
      throw new Error(
        `dateRangePreset: o período "${String(preset)}" não existe. Use um de: ${dateRangePresetIds.join(", ")}.`,
      );
  }
}
