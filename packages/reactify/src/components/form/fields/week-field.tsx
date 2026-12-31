import {
  useRef,
  useState,
  type ComponentProps,
  type KeyboardEvent,
  type ReactElement,
  type Ref,
} from "react";
import type { Matcher } from "react-day-picker";

import type { FieldConfig, FieldRendererProps, WeekFieldValue } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { parseWeekValue, toWeekValue, weekRange } from "../../../lib/period";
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

export type WeekFieldConfig = Extract<FieldConfig, { type: "week" }>;

/**
 * O número da semana na margem, numa coluna mais estreita que a de um dia:
 * com a coluna inteira, os oito lados não cabem num celular de 390px.
 */
function WeekNumberCell({
  // A semana que a biblioteca entrega junto: não é atributo do DOM.
  week: _week,
  children,
  ...props
}: ComponentProps<"th"> & { week?: unknown }) {
  return (
    // Cabeçalho da linha (`scope="row"`, vindo da biblioteca): pede um `th`.
    <th {...props}>
      <div className="flex h-(--cell-size) w-6 items-center justify-center text-center font-normal tabular-nums">
        {children}
      </div>
    </th>
  );
}

// Estável entre renderizações: um tipo novo a cada render remontaria as linhas.
const weekCalendarComponents = { WeekNumber: WeekNumberCell };

/** A tecla que abre o calendário: Enter, espaço e Alt+↓. */
function opensCalendar(event: KeyboardEvent): boolean {
  return event.key === "Enter" || event.key === " " || (event.key === "ArrowDown" && event.altKey);
}

/** A semana do valor guardado, com os dias em que começa e termina. */
function readWeek(stored: unknown): WeekFieldValue | undefined {
  const week = parseWeekValue(stored);
  const range = week && weekRange(String(stored));
  return week && range ? { ...week, ...range } : undefined;
}

/**
 * Uma semana do ano, escolhida no calendário que o campo abre. O valor é o
 * texto `"yyyy-Www"` (`"2026-W53"`), o formato do ISO 8601 e do `<input
 * type="week">`. A semana é a do ISO: de segunda a domingo, e a semana 1 é a
 * que tem a primeira quinta-feira do ano. O calendário mostra as semanas
 * assim em qualquer `locale` (cada linha é uma semana do valor), com o
 * número de cada uma na margem; clicar em qualquer dia escolhe a semana
 * dele, que fica marcada inteira.
 *
 * O campo não se digita: clique, Enter, espaço e Alt+↓ abrem o calendário.
 * O texto é "Semana 53 de 2026" (ou o do `formatValue`).
 *
 * Partes: as da chave `Field` (`control` é o input do texto) e as próprias
 * (`weekFieldParts`, chave `WeekField`): `popup` e `calendar`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function WeekFieldRenderer({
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
}: FieldRendererProps<WeekFieldConfig>) {
  const { messages, icons } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const own = useKitDefaults("WeekField", { classNames: config.classNames }).classNames;
  const stored = value === undefined || value === null || value === "" ? undefined : value;
  const week = readWeek(stored);
  // Texto que não é uma semana que existe (vindo de fora): fica à vista, com erro.
  const invalidValue = stored !== undefined && week === undefined;
  const min = readWeek(config.min);
  const max = readWeek(config.max);
  const [open, setOpen] = useState(() => !!config.defaultOpen && !readonly && !disabled);
  const anchor = useRef<HTMLDivElement>(null);
  const locked = !!readonly || !!disabled;

  const write = (shown: WeekFieldValue) =>
    config.formatValue?.(shown) ?? messages.weekOfYear(shown.week, shown.year);
  const display = week ? write(week) : invalidValue ? String(stored) : "";
  // Valor guardado fora de `min` e `max` (vindo de fora): o motivo fica à vista.
  const outOfRange =
    week && min && week.from < min.from
      ? messages.dateMin(write(min))
      : week && max && week.from > max.from
        ? messages.dateMax(write(max))
        : undefined;
  const shownError = invalidValue
    ? [messages.invalidDate]
    : (error ?? (outOfRange ? [outOfRange] : undefined));
  const blockedDays: Matcher[] = [];
  if (min) blockedDays.push({ before: min.from });
  if (max) blockedDays.push({ after: max.to });
  const popupSlot = "week-field-popup";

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
          // Só leitura ou desabilitado: o calendário não abre.
          if (next && locked) return;
          setOpen(next);
          if (!next) onBlur();
        }}
      >
        <FieldPickerAnchor anchor={anchor} open={open} popupSlot={popupSlot} onLeave={() => {}}>
          <FieldBox
            {...fieldBoxStyle(config)}
            readonly={readonly}
            disabled={disabled}
            open={open}
            onClear={
              clearable && !readonly && display !== "" ? () => onChange(undefined) : undefined
            }
            className={classNames?.box}
          >
            <FieldPickerTrigger
              icon={icons.calendar}
              label={messages.openCalendar}
              inert={locked}
              iconClassName="pl-2.5"
            />
            <Input
              {...fieldControlAttrs(config.loading)}
              id={id}
              ref={inputRef as Ref<HTMLInputElement>}
              name={config.name}
              value={display}
              // A semana se escolhe no calendário: o texto é só leitura, e a
              // tecla e o clique o abrem (Enter não envia o formulário).
              readOnly
              onKeyDown={(event) => {
                if (locked || !opensCalendar(event)) return;
                event.preventDefault();
                setOpen(true);
              }}
              onClick={() => {
                if (!locked) setOpen(true);
              }}
              onBlur={onBlur}
              disabled={disabled}
              aria-required={required || undefined}
              placeholder={config.placeholder}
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
          className={cn("w-auto gap-0 p-0", own?.popup)}
        >
          <Calendar
            mode="range"
            // As linhas são as semanas do valor: de segunda a domingo, com o
            // número do ISO na margem, qualquer que seja o início de semana
            // do `locale`.
            ISOWeek
            showWeekNumber={config.showWeekNumber ?? true}
            autoFocus
            selected={week ? { from: week.from, to: week.to } : undefined}
            defaultMonth={week?.from ?? (min && min.from > new Date() ? min.from : undefined)}
            startMonth={min?.from}
            endMonth={max?.to}
            disabled={blockedDays}
            onSelect={(_, day) => {
              onChange(toWeekValue(day));
              setOpen(false);
            }}
            classNames={{
              // A semana inteira acende sob o ponteiro: escolhe-se a linha, não o dia.
              week: "rdp-week mt-2 flex w-full rounded-(--cell-radius) transition-colors duration-(--duration-fast) ease-enter hover:bg-accent",
              week_number_header: "rdp-week_number_header w-6 select-none",
            }}
            components={weekCalendarComponents}
            // O fundo é o do popup (o primitivo o tirava por `popover-content`).
            className={cn("bg-transparent", own?.calendar)}
          />
        </PopoverContent>
      </Popover>
    </FieldFrame>
  );
}

/** Props do `WeekField`: a config do tipo `week` mais o contrato de valor (o texto `"yyyy-Www"`). */
export type WeekFieldProps = ConventionalProps<WeekFieldConfig, string | null>;

/**
 * Uma semana do ano fora do `FormBuilder`, com o mesmo calendário do campo
 * `week` do formulário. Controlado com `value`, não controlado com
 * `defaultValue`; o `onChange` recebe o texto `"yyyy-Www"` (`"2026-W53"`, a
 * semana do ISO, de segunda a domingo) e `undefined` ao limpar. Para os dias
 * da semana, use o `weekRange` de `helpers`. Serve direto no `Controller` do
 * react-hook-form (`{...field}`).
 *
 * @example <WeekField label="Semana do relatório" />
 */
export function WeekField(props: WeekFieldProps): ReactElement {
  return (
    <WeekFieldRenderer
      {...useConventionalField<WeekFieldConfig, string | null>("week", props, null)}
    />
  );
}
