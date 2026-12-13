/**
 * A data digitada num locale: o formato (máscara e padrão), a escrita e a
 * leitura. Fica fora de `format.ts` porque usa o `date-fns`: o bundler divide
 * por módulo, e no mesmo arquivo do `useFormat` o `date-fns` ia para o pacote
 * inicial de todo app, mesmo sem campo de data na tela.
 */
import { format as formatWithPattern, isValid, parse } from "date-fns";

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
