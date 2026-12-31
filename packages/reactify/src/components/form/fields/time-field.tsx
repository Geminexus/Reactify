import { useLayoutEffect, useMemo, useRef, useState, type ReactElement, type Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { caretAfterTyped, createMask, readTypedCaret, type TypedCaret } from "../../../lib/masks";
import { cn } from "../../../lib/utils";
import { Input } from "../../../primitives/input";
import { Popover, PopoverContent } from "../../../primitives/popover";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  labelId,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { useFieldInputProps } from "./field-input";
import { FieldPickerAnchor, FieldPickerTrigger } from "./field-picker-trigger";
import {
  clockOf,
  clockTimes,
  DAY_SECONDS,
  isComplete,
  parseShown,
  readStored,
  secondsOf,
  writeShown,
  writeStored,
  type Clock,
  type ClockFormat,
} from "./time-clock";
import { TimeOptions, useClockFormat } from "./time-options";

export type TimeFieldConfig = Extract<FieldConfig, { type: "time" }>;

/** As partes da hora no texto mostrado: onde cada uma começa e termina. */
type Segment = "hour" | "minute" | "second" | "period";

function segmentRanges(
  format: ClockFormat,
): Array<{ segment: Segment; start: number; end: number }> {
  const ranges: Array<{ segment: Segment; start: number; end: number }> = [
    { segment: "hour", start: 0, end: 2 },
    { segment: "minute", start: 3, end: 5 },
  ];
  if (format.seconds) ranges.push({ segment: "second", start: 6, end: 8 });
  if (format.hour12) {
    const start = format.seconds ? 9 : 6;
    ranges.push({ segment: "period", start, end: start + 2 });
  }
  return ranges;
}

/** A parte sob o cursor (a última, com o cursor depois dela). */
function segmentAt(position: number, format: ClockFormat) {
  const ranges = segmentRanges(format);
  return ranges.find((range) => position <= range.end) ?? ranges[ranges.length - 1]!;
}

/** Soma um passo à parte: a hora, o minuto e o segundo dão a volta sem mexer nas outras. */
function stepSegment(clock: Clock, segment: Segment, delta: number): Clock {
  const turn = (value: number, size: number) => (((value + delta) % size) + size) % size;
  if (segment === "hour") return { ...clock, hour: turn(clock.hour, 24) };
  if (segment === "minute") return { ...clock, minute: turn(clock.minute, 60) };
  if (segment === "second") return { ...clock, second: turn(clock.second, 60) };
  return { ...clock, hour: (clock.hour + 12) % 24 };
}

/**
 * A digitação da hora, no molde da data: máscara do relógio em vigor, cursor
 * preservado, o texto em edição (`draft`) e o motivo de ele não virar valor.
 * Texto de um horário aceito vai ao formulário como `"HH:mm"`; vazio, como
 * `undefined`; qualquer outro, como o próprio texto, que o schema recusa. O
 * motivo aparece ao sair (`leave`), que também completa o que falta por
 * óbvio ("14" vira 14:00).
 */
function useTimeTyping(
  config: TimeFieldConfig,
  format: ClockFormat,
  current: unknown,
  onChange: (value: string | undefined) => void,
) {
  const { messages } = useKit();
  const mask = useMemo(
    () => createMask(`##:##${format.seconds ? ":##" : ""}${format.hour12 ? " AA" : ""}`),
    [format],
  );
  // "hh:mm" (com ":ss" e " AM/PM" quando valem), com as letras das mensagens.
  const pattern = [
    messages.timePartLetters("hour"),
    messages.timePartLetters("minute"),
    ...(format.seconds ? [messages.timePartLetters("second")] : []),
  ]
    .join(":")
    .concat(format.hour12 ? " AM/PM" : "");
  const min = readStored(config.min);
  const max = readStored(config.max);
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
  const caret = useRef<{ input: HTMLInputElement; typed: TypedCaret } | null>(null);
  // A parte a selecionar depois de um passo das setas.
  const select = useRef<{ input: HTMLInputElement; start: number; end: number } | null>(null);

  useLayoutEffect(() => {
    const picked = select.current;
    select.current = null;
    if (picked && picked.input === document.activeElement) {
      picked.input.setSelectionRange(picked.start, picked.end);
      caret.current = null;
      return;
    }
    const pending = caret.current;
    caret.current = null;
    if (!pending || pending.input !== document.activeElement) return;
    const position = caretAfterTyped(mask, pending.input.value, pending.typed);
    pending.input.setSelectionRange(position, position);
  });

  const write = (clock: Clock) => writeShown(clock, format);

  // O motivo de um horário que existe não ser aceito.
  const rejection = (clock: Clock): string | undefined => {
    if (min && secondsOf(clock) < secondsOf(min)) return messages.timeMin(write(min));
    if (max && secondsOf(clock) > secondsOf(max)) return messages.timeMax(write(max));
    return undefined;
  };

  const emit = (next: string | undefined) => {
    if (next === current) return;
    setEmitted(next);
    onChange(next);
  };

  // `shown`: o texto que o campo mostrava antes desta digitação.
  const type = (input: HTMLInputElement, shown: string) => {
    caret.current = { input, typed: readTypedCaret(input, shown) };
    const masked = mask.masked(input.value).toUpperCase();
    setDraft(masked);
    setTypedError(undefined);
    // Só o texto completo vira hora enquanto se digita ("14" ainda pode ser 14:30).
    const clock = isComplete(masked, format) ? parseShown(masked, format) : undefined;
    if (masked === "") emit(undefined);
    else emit(clock && !rejection(clock) ? writeStored(clock, format.seconds) : masked);
  };

  const leave = () => {
    if (draft === "") setDraft(null);
    if (!draft) return;
    const clock = parseShown(draft, format);
    const problem = clock ? rejection(clock) : messages.timeInvalid(pattern);
    if (problem || !clock) {
      setTypedError(problem);
      return;
    }
    setDraft(null);
    emit(writeStored(clock, format.seconds));
  };

  const reset = () => {
    setDraft(null);
    setTypedError(undefined);
  };

  /** ↑ e ↓: um passo na parte sob o cursor, sem sair de `min` e `max`. */
  const step = (input: HTMLInputElement, delta: number) => {
    const shown = draft ?? "";
    const base = parseShown(shown, format) ?? readStored(current) ?? min ?? clockOf(0);
    const range = segmentAt(input.selectionStart ?? 0, format);
    // Sem valor, a primeira seta mostra o ponto de partida, sem andar.
    const started = parseShown(shown, format) !== undefined || readStored(current) !== undefined;
    let next = started ? stepSegment(base, range.segment, delta) : base;
    if (min && secondsOf(next) < secondsOf(min)) next = delta > 0 ? min : (max ?? min);
    if (max && secondsOf(next) > secondsOf(max)) next = delta > 0 ? (min ?? max) : max;
    reset();
    select.current = { input, start: range.start, end: range.end };
    emit(writeStored(next, format.seconds));
  };

  return { pattern, draft, typedError, write, type, leave, reset, step, rejection };
}

/** Os horários da lista: de `min` (ou 00:00) a `max` (ou o fim do dia), de `step` em `step` minutos. */
function listTimes(config: TimeFieldConfig): Clock[] {
  const max = readStored(config.max);
  return clockTimes(
    secondsOf(readStored(config.min) ?? clockOf(0)),
    max ? secondsOf(max) : DAY_SECONDS - 1,
    typeof config.step === "number" ? config.step : undefined,
  );
}

/**
 * Hora do dia, digitada com máscara ou escolhida na lista de horários que o
 * botão do relógio abre (de `step` em `step` minutos, dentro de `min` e
 * `max`). O valor é o texto `"HH:mm"` em 24 horas (`"HH:mm:ss"` com
 * `seconds`); o que a pessoa vê e digita segue o relógio do `locale` do
 * `KitProvider` ("14:30" em pt-BR, "02:30 PM" em en-US), ou o `hourCycle`.
 *
 * ↑ e ↓ somam e tiram um da parte sob o cursor (hora, minuto, segundo ou
 * período), sem sair de `min` e `max`; Alt+↓ abre a lista. Ao sair, o campo
 * completa o que falta por óbvio ("14" vira 14:00) e mostra o motivo do
 * texto que não serve. Texto que não é um horário aceito vai ao formulário
 * como o próprio texto, que o `z.iso.time()` do schema recusa.
 *
 * Partes: as da chave `Field` (`control` é o input do texto) e as próprias
 * (`timeFieldParts`, chave `TimeField`): `popup` e `option`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function TimeFieldRenderer({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
  disabled,
  readonly,
  required,
  className,
  rootProps,
}: FieldRendererProps<TimeFieldConfig>) {
  const { messages, icons } = useKit();
  const format = useClockFormat(config);
  const stored = value === undefined || value === null || value === "" ? undefined : value;
  const typing = useTimeTyping(config, format, stored, onChange);
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const inputProps = useFieldInputProps(config.slotProps);
  const own = useKitDefaults("TimeField", { classNames: config.classNames }).classNames;
  const clock = readStored(stored);
  // Texto que não é hora (digitado e deixado, ou vindo de fora): fica à vista, com erro.
  const invalidValue = stored !== undefined && clock === undefined;
  const hasList = config.step !== false;
  const [open, setOpen] = useState(() => !!config.defaultOpen && hasList && !readonly && !disabled);
  const anchor = useRef<HTMLDivElement>(null);
  const focusOption = useRef<HTMLButtonElement>(null);
  // A lista só existe aberta.
  const times = open ? listTimes(config) : [];

  const display =
    typing.draft ?? (clock ? typing.write(clock) : invalidValue ? String(stored) : "");
  // Valor guardado fora de `min` e `max` (vindo de fora): o motivo fica à vista.
  const outOfRange = clock && typing.draft === null ? typing.rejection(clock) : undefined;
  const ownError =
    typing.typedError ??
    (invalidValue && typing.draft === null ? messages.timeInvalid(typing.pattern) : undefined);
  const shownError = ownError ? [ownError] : (error ?? (outOfRange ? [outOfRange] : undefined));
  const popupSlot = "time-field-popup";

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={shownError}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <Popover
        open={open}
        onOpenChange={(next) => {
          // Só leitura ou desabilitado: a lista não abre.
          if (next && (readonly || disabled)) return;
          setOpen(next);
          if (!next) {
            typing.leave();
            onBlur();
          }
        }}
      >
        <FieldPickerAnchor anchor={anchor} open={open} popupSlot={popupSlot} onLeave={typing.leave}>
          <FieldBox
            {...fieldBoxStyle(config)}
            readonly={readonly}
            disabled={disabled}
            open={open}
            onClear={
              clearable && !readonly && display !== ""
                ? () => {
                    typing.reset();
                    onChange(undefined);
                  }
                : undefined
            }
            className={classNames?.box}
          >
            <FieldPickerTrigger
              icon={icons.clock}
              label={messages.openTimeOptions}
              inert={!hasList || !!readonly || !!disabled}
              iconClassName="pr-1.5 pl-2.5"
            />
            <Input
              {...fieldControlAttrs(config.loading)}
              id={id}
              ref={inputRef as Ref<HTMLInputElement>}
              name={config.name}
              // O relógio de 12 horas pede as letras do período: teclado de texto.
              inputMode={format.hour12 ? undefined : "numeric"}
              autoComplete="off"
              {...inputProps}
              value={display}
              onChange={(event) => typing.type(event.target, display)}
              onKeyDown={(event) => {
                if (readonly || disabled) return;
                if (event.key === "ArrowDown" && event.altKey && hasList) {
                  event.preventDefault();
                  setOpen(true);
                  return;
                }
                if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                  event.preventDefault();
                  typing.step(event.currentTarget, event.key === "ArrowUp" ? 1 : -1);
                  return;
                }
                // Enter envia o formulário sem sair do campo: o texto se julga antes.
                if (event.key === "Enter") typing.leave();
              }}
              onBlur={onBlur}
              readOnly={readonly}
              disabled={disabled}
              aria-required={required || undefined}
              placeholder={config.placeholder ?? typing.pattern}
              aria-invalid={!!shownError || undefined}
              aria-describedby={describedBy(id, { hint: config.hint, error: shownError })}
              className={cn(fieldControlClass, "pl-0.5 tabular-nums", classNames?.control)}
            />
          </FieldBox>
        </FieldPickerAnchor>
        {hasList && (
          <PopoverContent
            anchor={anchor}
            align="start"
            initialFocus={focusOption}
            data-slot={popupSlot}
            // O painel é um diálogo: o nome dele é o rótulo do campo.
            aria-labelledby={labelId(id)}
            className={cn("w-auto min-w-32 gap-0 p-0", own?.popup)}
          >
            <TimeOptions
              times={times}
              current={clock}
              format={format}
              labelledBy={labelId(id)}
              focusRef={focusOption}
              className={own?.option}
              onPick={(picked) => {
                typing.reset();
                onChange(writeStored(picked, format.seconds));
                setOpen(false);
              }}
            />
          </PopoverContent>
        )}
      </Popover>
    </FieldFrame>
  );
}

/** Props do `TimeField`: a config do tipo `time` mais o contrato de valor (o texto `"HH:mm"`). */
export type TimeFieldProps = ConventionalProps<TimeFieldConfig, string | null>;

/**
 * Hora do dia fora do `FormBuilder`, com a mesma máscara e a mesma lista de
 * horários do campo `time` do formulário. Controlado com `value`, não
 * controlado com `defaultValue`; o `onChange` recebe o texto `"HH:mm"` em 24
 * horas (`"HH:mm:ss"` com `seconds`) e `undefined` ao limpar. Serve direto
 * no `Controller` do react-hook-form (`{...field}`).
 *
 * @example <TimeField label="Horário da entrega" min="08:00" max="18:00" step={15} />
 */
export function TimeField(props: TimeFieldProps): ReactElement {
  return (
    <TimeFieldRenderer
      {...useConventionalField<TimeFieldConfig, string | null>("time", props, null)}
    />
  );
}
