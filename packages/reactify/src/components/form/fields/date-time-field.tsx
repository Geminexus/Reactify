import { useRef, useState, type ReactElement, type Ref } from "react";
import { isSameDay, startOfDay } from "date-fns";
import type { Matcher } from "react-day-picker";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { Calendar } from "../../../primitives/calendar";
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
import { FieldPickerAnchor, FieldPickerTrigger } from "./field-picker-trigger";
import { clockTimes, DAY_SECONDS, secondsOf, type Clock, type ClockFormat } from "./time-clock";
import { TimeOptions, useClockFormat } from "./time-options";
import {
  clockOfDate,
  isInvalidDate,
  readIsoDateTime,
  useDateTimeTyping,
  withClock,
  writeIsoDateTime,
} from "./use-date-time-typing";

export type DateTimeFieldConfig = Extract<FieldConfig, { type: "datetime" }>;

/** Os dias que não se escolhem: antes do dia de `min`, depois do de `max` e os de `isDateDisabled`. */
function disabledDays(config: DateTimeFieldConfig): Matcher[] {
  const disabled: Matcher[] = [];
  if (config.min) disabled.push({ before: startOfDay(config.min) });
  if (config.max) disabled.push({ after: startOfDay(config.max) });
  if (config.isDateDisabled) disabled.push(config.isDateDisabled);
  return disabled;
}

/** Os horários do dia: no dia de `min` começam na hora dele, e no de `max` param na dele. */
function dayTimes(config: DateTimeFieldConfig, day: Date): Clock[] {
  const from = config.min && isSameDay(day, config.min) ? secondsOf(clockOfDate(config.min)) : 0;
  const to =
    config.max && isSameDay(day, config.max) ? secondsOf(clockOfDate(config.max)) : DAY_SECONDS - 1;
  return clockTimes(from, to, config.step);
}

const MIDNIGHT: Clock = { hour: 0, minute: 0, second: 0 };

/** O instante dentro de `min` e `max`: o dia escolhido é sempre aceito, a hora pode não ser. */
function clampInstant(config: DateTimeFieldConfig, date: Date): Date {
  if (config.min && date < config.min) return config.min;
  if (config.max && date > config.max) return config.max;
  return date;
}

/** O dia em que um horário escolhido sem dia cai: hoje, dentro de `min` e `max`. */
function fallbackDay(config: DateTimeFieldConfig): Date {
  const today = startOfDay(new Date());
  if (config.min && today < startOfDay(config.min)) return startOfDay(config.min);
  if (config.max && today > startOfDay(config.max)) return startOfDay(config.max);
  return today;
}

/**
 * O painel do campo: o calendário e, ao lado (abaixo, em tela estreita), os
 * horários do dia em foco. Escolher o dia mantém o painel aberto, com o
 * horário que já havia (ou o primeiro do dia); escolher o horário fecha.
 */
function DateTimePanel({
  config,
  format,
  value,
  labelledBy,
  onPickDay,
  onPickTime,
  classNames,
}: {
  config: DateTimeFieldConfig;
  format: ClockFormat;
  value: Date | undefined;
  labelledBy: string;
  onPickDay: (value: Date) => void;
  onPickTime: (value: Date) => void;
  classNames: { calendar?: string | undefined; option?: string | undefined } | undefined;
}) {
  const focusOption = useRef<HTMLButtonElement>(null);
  const day = value ? startOfDay(value) : undefined;
  const times = dayTimes(config, day ?? fallbackDay(config));
  return (
    <>
      <Calendar
        mode="single"
        required
        selected={day}
        defaultMonth={day}
        onSelect={(picked: Date) => {
          // O horário segue o que havia; sem ele, o primeiro que o dia aceita.
          const clock = value ? clockOfDate(value) : (dayTimes(config, picked)[0] ?? MIDNIGHT);
          onPickDay(clampInstant(config, withClock(picked, clock)));
        }}
        // O fundo é o do popup (o primitivo o tirava por `popover-content`).
        className={cn("bg-transparent", classNames?.calendar)}
        startMonth={config.min}
        endMonth={config.max}
        disabled={disabledDays(config)}
        holidays={config.holidays}
      />
      {/* A lista tem a altura do calendário ao lado dele; abaixo dele, altura própria. */}
      <div className="relative h-44 border-t border-border sm:h-auto sm:w-32 sm:border-s sm:border-t-0">
        <TimeOptions
          slot="date-time-field"
          times={times}
          current={value ? clockOfDate(value) : undefined}
          format={format}
          labelledBy={labelledBy}
          focusRef={focusOption}
          className={classNames?.option}
          listClassName="absolute inset-0 max-h-none"
          onPick={(clock) => onPickTime(withClock(day ?? fallbackDay(config), clock))}
        />
      </div>
    </>
  );
}

/**
 * Data e hora num campo só, digitadas com máscara no formato do `locale` do
 * `KitProvider` ("dd/mm/aaaa hh:mm" em pt-BR, "mm/dd/yyyy hh:mm AM" em en-US)
 * ou escolhidas no painel que o botão de ícone abre: o calendário e, ao lado,
 * a lista de horários do dia (de `step` em `step` minutos). O valor é um
 * `Date` (o instante local).
 *
 * `min` e `max` valem com a hora: o dia fora deles fica desabilitado, o
 * horário fora deles some da lista e o digitado mostra o limite. Só texto
 * completo, de data e hora que existem e são aceitas, vira valor; qualquer
 * outro vai ao formulário como `Date` inválido, que o `z.date()` do schema
 * recusa. Ao sair, o campo completa o óbvio ("15/03/2026 14" vira 14:00) e
 * mostra o motivo do texto que não serve. Alt+↓ abre o painel.
 *
 * Com `valueFormat: "iso"` o valor é o texto local `"yyyy-MM-ddTHH:mm"`, sem
 * fuso, e o texto digitado que não vira data e hora vai ao valor como o
 * próprio texto, que o schema recusa.
 *
 * Partes: as da chave `Field` (`control` é o input do texto) e as próprias
 * (`dateTimeFieldParts`, chave `DateTimeField`): `popup`, `calendar` e
 * `option`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function DateTimeFieldRenderer({
  config,
  id,
  value: storedValue,
  onChange: storeValue,
  onBlur,
  inputRef,
  error,
  disabled,
  readonly,
  required,
  className,
  rootProps,
}: FieldRendererProps<DateTimeFieldConfig>) {
  const { messages, icons } = useKit();
  const format = useClockFormat(config);
  // Por dentro o campo só fala `Date`; o `iso` traduz na entrada e na saída.
  const iso = config.valueFormat === "iso";
  const value = iso ? readIsoDateTime(storedValue, config.name) : (storedValue ?? undefined);
  const onChange = (next: Date | undefined, text?: string) =>
    storeValue(iso ? writeIsoDateTime(next, text) : next);
  const typing = useDateTimeTyping(config, format, value, onChange);
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const own = useKitDefaults("DateTimeField", { classNames: config.classNames }).classNames;
  if (value !== undefined && !(value instanceof Date)) {
    throw new Error(
      `O campo de data e hora "${config.name}" recebeu um valor que não é um Date: ${String(value)}.`,
    );
  }
  // Texto digitado que não serve vai ao formulário como `Date` inválido (o
  // schema o recusa); o campo pode remontar com ele já sem o texto.
  const invalidValue = isInvalidDate(value);
  const current = value && !invalidValue ? value : undefined;
  const [open, setOpen] = useState(() => !!config.defaultOpen && !readonly && !disabled);
  const anchor = useRef<HTMLDivElement>(null);
  const popupSlot = "date-time-field-popup";

  const display = typing.draft ?? (current ? typing.write(current) : "");
  // Valor guardado fora dos limites (vindo de fora): o motivo fica à vista.
  const outOfRange = current && typing.draft === null ? typing.rejection(current) : undefined;
  const ownError =
    typing.typedError ??
    (invalidValue && typing.draft === null ? messages.dateTimeInvalid(typing.pattern) : undefined);
  const shownError = ownError ? [ownError] : (error ?? (outOfRange ? [outOfRange] : undefined));
  const pick = (picked: Date, close: boolean) => {
    typing.reset();
    onChange(picked);
    if (close) setOpen(false);
  };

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
          // Só leitura ou desabilitado: o painel não abre.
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
              clearable && !readonly && (display !== "" || invalidValue)
                ? () => {
                    typing.reset();
                    onChange(undefined);
                  }
                : undefined
            }
            className={classNames?.box}
          >
            <FieldPickerTrigger
              icon={icons.calendar}
              label={messages.openDateTimePicker}
              inert={!!readonly || !!disabled}
              iconClassName="pl-2.5"
            />
            <Input
              {...fieldControlAttrs(config.loading)}
              id={id}
              ref={inputRef as Ref<HTMLInputElement>}
              name={config.name}
              // O relógio de 12 horas pede as letras do período: teclado de texto.
              inputMode={format.hour12 ? undefined : "numeric"}
              autoComplete="off"
              value={display}
              onChange={(event) => typing.type(event.target, display)}
              onKeyDown={(event) => {
                if (readonly || disabled) return;
                if (event.key === "ArrowDown" && event.altKey) {
                  event.preventDefault();
                  setOpen(true);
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
        <PopoverContent
          anchor={anchor}
          align="start"
          data-slot={popupSlot}
          // O painel é um diálogo: o nome dele é o rótulo do campo.
          aria-labelledby={labelId(id)}
          // O calendário em cima e os horários embaixo; a partir de `sm`, lado a lado.
          className={cn("w-auto gap-0 p-0 sm:flex-row", own?.popup)}
        >
          <DateTimePanel
            config={config}
            format={format}
            value={current}
            labelledBy={labelId(id)}
            classNames={own}
            onPickDay={(picked) => pick(picked, false)}
            onPickTime={(picked) => pick(picked, true)}
          />
        </PopoverContent>
      </Popover>
    </FieldFrame>
  );
}

/**
 * Props do `DateTimeField`: a config do tipo `datetime` mais o contrato de
 * valor. O valor é um `Date` (ou `null` sem data); com `valueFormat="iso"`, o
 * texto local `"yyyy-MM-ddTHH:mm"`.
 */
export type DateTimeFieldProps =
  | (ConventionalProps<DateTimeFieldConfig, Date | null> & { valueFormat?: "date" })
  | (ConventionalProps<DateTimeFieldConfig, string | null> & { valueFormat: "iso" });

/**
 * Data e hora fora do `FormBuilder`, com a mesma máscara do `locale` do
 * `KitProvider`, o mesmo calendário do `DateField` e a mesma lista de
 * horários do `TimeField`, num painel só. Controlado com `value`, não
 * controlado com `defaultValue`; o `onChange` recebe o `Date` e `undefined`
 * ao limpar. Texto digitado que não é data e hora aceitas chega como `Date`
 * inválido, que o `z.date()` do schema recusa. Com `valueFormat="iso"`, o
 * valor é o texto local `"yyyy-MM-ddTHH:mm"`. Serve direto no `Controller` do
 * react-hook-form (`{...field}`).
 *
 * @example <DateTimeField label="Retirada" min={abertura} step={15} />
 */
export function DateTimeField(props: DateTimeFieldProps): ReactElement {
  return (
    <DateTimeFieldRenderer
      {...useConventionalField<DateTimeFieldConfig, Date | string | null>(
        "datetime",
        props as ConventionalProps<DateTimeFieldConfig, Date | string | null>,
        null,
      )}
    />
  );
}
