import { useLayoutEffect, useMemo, useRef, useState } from "react";
import { format as formatWithPattern, isValid, parse, startOfDay } from "date-fns";

import type { FieldConfig } from "../field-types";
import { dateInputFormat, formatDateInput, parseDateInput } from "../../../lib/date-input";
import { useKit } from "../../../lib/kit-provider";
import { caretAfterTyped, createMask, readTypedCaret, type TypedCaret } from "../../../lib/masks";
import { isComplete, parseShown, writeShown, type Clock, type ClockFormat } from "./time-clock";

type DateTimeFieldConfig = Extract<FieldConfig, { type: "datetime" }>;

// A leitura, a escrita e a digitação do campo de data e hora. Interno.

export const isInvalidDate = (value: unknown): value is Date =>
  value instanceof Date && Number.isNaN(value.getTime());

/** A hora do dia de um instante. */
export function clockOfDate(date: Date): Clock {
  return { hour: date.getHours(), minute: date.getMinutes(), second: 0 };
}

/** O dia de `date` com a hora de `clock`, pelo construtor (o dia da troca de horário tem 23 ou 25 horas). */
export function withClock(date: Date, clock: Clock): Date {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate(), clock.hour, clock.minute);
}

const isoPattern = "yyyy-MM-dd'T'HH:mm";

/**
 * Lê o valor do `valueFormat: "iso"`: o texto local `"yyyy-MM-ddTHH:mm"` (os
 * segundos, se vierem, são aceitos e descartados), nunca pelo `new Date(texto)`,
 * que lê de outro jeito conforme o motor. Texto que não é data e hora que
 * existem vira `Date` inválido; outro tipo é erro de quem passou.
 */
export function readIsoDateTime(value: unknown, name: string): Date | undefined {
  if (value === undefined || value === null || value === "") return undefined;
  if (typeof value !== "string") {
    throw new Error(
      `O campo de data e hora "${name}" recebeu um valor que não é um texto yyyy-MM-ddTHH:mm: ${String(value)}.`,
    );
  }
  const match = /^(\d{4}-\d{2}-\d{2}T\d{2}:\d{2})(?::\d{2}(?:\.\d+)?)?$/.exec(value);
  if (!match) return new Date(Number.NaN);
  const text = match[1]!;
  const date = parse(text, isoPattern, new Date(2000, 0, 1));
  // A volta confere que nada foi ajustado na leitura ("2026-02-31T10:00").
  return isValid(date) && formatWithPattern(date, isoPattern) === text
    ? date
    : new Date(Number.NaN);
}

/** O valor escolhido, escrito como o `valueFormat: "iso"` guarda. */
export function writeIsoDateTime(picked: Date | undefined, text?: string): string | undefined {
  if (picked === undefined) return undefined;
  // Texto digitado que não virou data e hora segue como o próprio texto.
  return isInvalidDate(picked) ? (text ?? "") : formatWithPattern(picked, isoPattern);
}

/** Chave de comparação do valor: o mesmo instante dá a mesma chave em instâncias diferentes de `Date`. */
function valueKey(value: unknown): string {
  if (value instanceof Date) return `date:${value.getTime()}`;
  if (value === undefined || value === null) return "empty";
  return "other";
}

/**
 * A digitação de data e hora, no molde da data e da hora: máscara do formato
 * do locale mais o relógio em vigor, cursor preservado, o texto em edição
 * (`draft`) e o motivo de ele não virar valor. Texto completo de data e hora
 * aceitas vai ao formulário como o `Date`; vazio, como `undefined`; qualquer
 * outro, como um `Date` inválido (com o texto ao lado, para o `iso`). O motivo
 * aparece ao sair (`leave`), que também completa a hora que falta por óbvio.
 */
export function useDateTimeTyping(
  config: DateTimeFieldConfig,
  format: ClockFormat,
  current: unknown,
  onChange: (value: Date | undefined, text?: string) => void,
) {
  const { messages, locale } = useKit();
  const inputFormat = useMemo(() => dateInputFormat(locale), [locale]);
  const mask = useMemo(
    () => createMask(`${inputFormat.mask} ##:##${format.hour12 ? " AA" : ""}`),
    [inputFormat, format.hour12],
  );
  // "dd/mm/aaaa hh:mm" (com " AM/PM" quando vale), com as letras das mensagens.
  const pattern = [
    inputFormat.parts
      .map((part) => (part.type === "literal" ? part.value : messages.datePartLetters(part.type)))
      .join(""),
    `${messages.timePartLetters("hour")}:${messages.timePartLetters("minute")}`,
    ...(format.hour12 ? ["AM/PM"] : []),
  ].join(" ");
  const [draft, setDraft] = useState<string | null>(null);
  const [typedError, setTypedError] = useState<string>();
  // O valor que este campo pôs no formulário por último. Valor que muda sem
  // ter vindo daqui (`form.reset`, nova sessão do diálogo) tira o texto em
  // edição e o erro dele.
  const currentKey = valueKey(current);
  const [emittedKey, setEmittedKey] = useState(currentKey);
  const [seenKey, setSeenKey] = useState(currentKey);
  if (seenKey !== currentKey) {
    setSeenKey(currentKey);
    if (currentKey !== emittedKey) {
      setDraft(null);
      setTypedError(undefined);
    }
  }
  const caret = useRef<{ input: HTMLInputElement; typed: TypedCaret } | null>(null);

  useLayoutEffect(() => {
    const pending = caret.current;
    caret.current = null;
    if (!pending || pending.input !== document.activeElement) return;
    const position = caretAfterTyped(mask, pending.input.value, pending.typed);
    pending.input.setSelectionRange(position, position);
  });

  const write = (date: Date) =>
    `${formatDateInput(date, inputFormat)} ${writeShown(clockOfDate(date), format)}`;

  /** Lê o texto: a data inteira e a hora (`complete` exige as duas partes do relógio). */
  const read = (text: string, complete: boolean): Date | undefined => {
    const dateLength = inputFormat.mask.length;
    const date = parseDateInput(text.slice(0, dateLength), inputFormat);
    const timeText = text.slice(dateLength).trim();
    if (!date || (complete && !isComplete(timeText, format))) return undefined;
    const clock = parseShown(timeText, format);
    return clock ? withClock(date, clock) : undefined;
  };

  // O motivo de data e hora que existem não serem aceitas, na ordem min, max, bloqueio.
  const rejection = (date: Date): string | undefined => {
    if (config.min && date < config.min) return messages.dateTimeMin(write(config.min));
    if (config.max && date > config.max) return messages.dateTimeMax(write(config.max));
    if (config.isDateDisabled?.(startOfDay(date))) return messages.dateUnavailable;
    return undefined;
  };

  const emit = (next: Date | undefined, text?: string) => {
    // No `iso`, o valor inválido é o próprio texto: cada texto novo é um valor novo.
    const textValue = config.valueFormat === "iso" && isInvalidDate(next);
    const same =
      !textValue &&
      (next === current ||
        (next instanceof Date &&
          current instanceof Date &&
          Object.is(next.getTime(), current.getTime())));
    if (same) return;
    setEmittedKey(valueKey(next));
    onChange(next, text);
  };

  // `shown`: o texto que o campo mostrava antes desta digitação.
  const type = (input: HTMLInputElement, shown: string) => {
    caret.current = { input, typed: readTypedCaret(input, shown) };
    const masked = mask.masked(input.value).toUpperCase();
    setDraft(masked);
    setTypedError(undefined);
    // Só o texto completo vira valor enquanto se digita ("… 14" ainda pode ser 14:30).
    const date = read(masked, true);
    const accepted = date && !rejection(date) ? date : undefined;
    emit(masked === "" ? undefined : (accepted ?? new Date(Number.NaN)), masked);
  };

  const leave = () => {
    if (draft === "") setDraft(null);
    if (!draft) return;
    const date = read(draft, false);
    const problem = date ? rejection(date) : messages.dateTimeInvalid(pattern);
    if (problem || !date) {
      setTypedError(problem);
      return;
    }
    setDraft(null);
    emit(date);
  };

  const reset = () => {
    setDraft(null);
    setTypedError(undefined);
  };

  return { pattern, draft, typedError, write, type, leave, reset, rejection };
}
