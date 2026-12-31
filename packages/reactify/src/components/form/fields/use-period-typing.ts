import { useLayoutEffect, useMemo, useRef, useState } from "react";

import { dateInputFormat, type DateInputPart } from "../../../lib/date-input";
import { caretAfterTyped, createMask, readTypedCaret, type TypedCaret } from "../../../lib/masks";
import type { YearMonth } from "../../../lib/period";

// A digitação do mês e do ano, no molde da data e da hora. Interno.

/** Como o mês se digita num locale: o formato da data sem o dia. */
export interface MonthInputFormat {
  /** O mês e o ano na ordem do locale, com o separador entre eles. */
  parts: readonly DateInputPart[];
  /** Padrão da máscara do kit: `"##/####"`. */
  mask: string;
}

/**
 * O formato de digitação do mês no `locale`: o da data, sem o dia e sem o
 * separador que o acompanha ("mm/aaaa" em pt-BR e en-US, "mm.yyyy" em de-DE,
 * "yyyy/mm" em ja-JP).
 */
export function monthInputFormat(locale: string): MonthInputFormat {
  const full = dateInputFormat(locale).parts;
  const dayAt = full.findIndex((part) => part.type === "day");
  // O separador do dia: o de depois dele, ou o de antes quando o dia fecha a data.
  const separatorAt = dayAt === full.length - 1 ? dayAt - 1 : dayAt + 1;
  const parts = full.filter((_, index) => index !== dayAt && index !== separatorAt);
  const mask = parts
    .map((part) => (part.type === "literal" ? part.value : part.type === "year" ? "####" : "##"))
    .join("");
  return { parts, mask };
}

/** O mês como se digita no formato: "12/2026". */
export function formatMonthInput({ year, month }: YearMonth, format: MonthInputFormat): string {
  return format.parts
    .map((part) =>
      part.type === "literal"
        ? part.value
        : part.type === "year"
          ? String(year).padStart(4, "0")
          : String(month).padStart(2, "0"),
    )
    .join("");
}

/** Lê o mês digitado no formato. Só texto completo, de um mês que existe, vira valor. */
export function parseMonthInput(text: string, format: MonthInputFormat): YearMonth | undefined {
  if (text.length !== format.mask.length) return undefined;
  let at = 0;
  let year: number | undefined;
  let month: number | undefined;
  for (const part of format.parts) {
    if (part.type === "literal") {
      if (!text.startsWith(part.value, at)) return undefined;
      at += part.value.length;
      continue;
    }
    const size = part.type === "year" ? 4 : 2;
    const digits = text.slice(at, at + size);
    if (!/^\d+$/.test(digits)) return undefined;
    if (part.type === "year") year = Number(digits);
    else month = Number(digits);
    at += size;
  }
  if (year === undefined || month === undefined) return undefined;
  return year >= 1000 && month >= 1 && month <= 12 ? { year, month } : undefined;
}

/** O que a digitação de um período precisa saber do campo. */
export interface PeriodTypingOptions<T extends string | number> {
  /** Padrão da máscara do kit (`#` é algarismo). */
  mask: string;
  /** O texto completo vira o valor guardado; o resto, `undefined`. */
  parse: (text: string) => T | undefined;
  /** O motivo de um valor que existe não ser aceito (`min`, `max`). */
  rejection: (value: T) => string | undefined;
  /** O erro do texto que não vira valor. */
  invalid: string;
}

/**
 * A digitação com máscara de um período: cursor preservado, o texto em edição
 * (`draft`) e o motivo de ele não virar valor. Texto completo de um período
 * aceito vai ao formulário como o valor; vazio, como `undefined`; qualquer
 * outro, como o próprio texto, que o schema recusa. O motivo aparece ao sair
 * (`leave`).
 */
export function usePeriodTyping<T extends string | number>(
  options: PeriodTypingOptions<T>,
  current: unknown,
  onChange: (value: T | string | undefined) => void,
) {
  const mask = useMemo(() => createMask(options.mask), [options.mask]);
  const [draft, setDraft] = useState<string | null>(null);
  const [typedError, setTypedError] = useState<string>();
  // O valor que este campo pôs no formulário por último. Valor que muda sem
  // ter vindo daqui (`form.reset`, nova sessão do diálogo) tira o texto em
  // edição e o erro dele.
  const [emitted, setEmitted] = useState(current);
  const [seen, setSeen] = useState(current);
  if (seen !== current) {
    setSeen(current);
    if (current !== emitted) {
      setDraft(null);
      setTypedError(undefined);
    }
  }
  // Cursor em caracteres digitados: a máscara remontada leva o cursor ao fim,
  // e ele volta ao mesmo algarismo.
  const caret = useRef<{ input: HTMLInputElement; typed: TypedCaret } | null>(null);

  useLayoutEffect(() => {
    const pending = caret.current;
    caret.current = null;
    if (!pending || pending.input !== document.activeElement) return;
    const position = caretAfterTyped(mask, pending.input.value, pending.typed);
    pending.input.setSelectionRange(position, position);
  });

  const emit = (next: T | string | undefined) => {
    if (next === current) return;
    setEmitted(next);
    onChange(next);
  };

  // `shown`: o texto que o campo mostrava antes desta digitação.
  const type = (input: HTMLInputElement, shown: string) => {
    caret.current = { input, typed: readTypedCaret(input, shown) };
    const masked = mask.masked(input.value);
    setDraft(masked);
    setTypedError(undefined);
    if (masked === "") {
      emit(undefined);
      return;
    }
    const value = options.parse(masked);
    emit(value !== undefined && !options.rejection(value) ? value : masked);
  };

  const leave = () => {
    if (draft === "") setDraft(null);
    if (!draft) return;
    const value = options.parse(draft);
    const problem = value === undefined ? options.invalid : options.rejection(value);
    if (problem) setTypedError(problem);
    else setDraft(null);
  };

  const reset = () => {
    setDraft(null);
    setTypedError(undefined);
  };

  return { draft, typedError, type, leave, reset };
}
