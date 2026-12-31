import { useMemo, useRef, useState, type ReactElement, type Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { parseMonthValue, writeMonthValue, type YearMonth } from "../../../lib/period";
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
import { PeriodPanel } from "./period-grid";
import { MonthPanel } from "./period-panels";
import {
  formatMonthInput,
  monthInputFormat,
  parseMonthInput,
  usePeriodTyping,
} from "./use-period-typing";

export type MonthFieldConfig = Extract<FieldConfig, { type: "month" }>;

const monthIndex = ({ year, month }: YearMonth) => year * 12 + (month - 1);

/** O mês `delta` meses depois (ou antes), sem sair de `min` e `max` nem de quatro algarismos de ano. */
function stepMonth(
  from: YearMonth,
  delta: number,
  min: YearMonth | undefined,
  max: YearMonth | undefined,
): YearMonth {
  const lowest = min ? monthIndex(min) : 1000 * 12;
  const highest = max ? monthIndex(max) : 9999 * 12 + 11;
  const index = Math.min(Math.max(monthIndex(from) + delta, lowest), highest);
  return { year: Math.floor(index / 12), month: (index % 12) + 1 };
}

/**
 * Um mês do calendário, digitado com máscara no formato do `locale` do
 * `KitProvider` ("mm/aaaa" em pt-BR, "mm/yyyy" em en-US) ou escolhido na
 * grade dos 12 meses que o botão do calendário abre. O valor é o texto
 * `"yyyy-MM"` (`"2026-12"`), o formato do ISO 8601 e do `<input
 * type="month">`.
 *
 * ↑ e ↓ somam e tiram um mês, sem sair de `min` e `max`; Alt+↓ abre a grade.
 * Na grade, as setas andam nas quatro direções, PageUp e PageDown trocam de
 * ano, e o ano no cabeçalho abre a grade de anos. Ao sair, o campo mostra o
 * motivo do texto que não serve. Texto que não é um mês aceito vai ao
 * formulário como o próprio texto, que o schema recusa.
 *
 * Partes: as da chave `Field` (`control` é o input do texto) e as próprias
 * (`monthFieldParts`, chave `MonthField`): `popup` e `cell`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function MonthFieldRenderer({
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
}: FieldRendererProps<MonthFieldConfig>) {
  const { messages, locale, icons } = useKit();
  const format = useMemo(() => monthInputFormat(locale), [locale]);
  // "mm/aaaa": o padrão do locale com as letras das mensagens.
  const pattern = format.parts
    .map((part) => (part.type === "literal" ? part.value : messages.datePartLetters(part.type)))
    .join("");
  const min = parseMonthValue(config.min);
  const max = parseMonthValue(config.max);
  const stored = value === undefined || value === null || value === "" ? undefined : value;
  const month = parseMonthValue(stored);
  const write = (shown: YearMonth) => formatMonthInput(shown, format);
  // O motivo de um mês que existe não ser aceito.
  const rejection = (text: string): string | undefined => {
    const picked = parseMonthValue(text);
    if (!picked) return undefined;
    if (min && monthIndex(picked) < monthIndex(min)) return messages.dateMin(write(min));
    if (max && monthIndex(picked) > monthIndex(max)) return messages.dateMax(write(max));
    return undefined;
  };
  const typing = usePeriodTyping<string>(
    {
      mask: format.mask,
      parse: (text) => {
        const typed = parseMonthInput(text, format);
        return typed && writeMonthValue(typed);
      },
      rejection,
      invalid: messages.dateInvalid(pattern),
    },
    stored,
    onChange,
  );
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const inputProps = useFieldInputProps(config.slotProps);
  const own = useKitDefaults("MonthField", { classNames: config.classNames }).classNames;
  // Texto que não é mês (digitado e deixado, ou vindo de fora): fica à vista, com erro.
  const invalidValue = stored !== undefined && month === undefined;
  const [open, setOpen] = useState(() => !!config.defaultOpen && !readonly && !disabled);
  const anchor = useRef<HTMLDivElement>(null);
  const focusCell = useRef<HTMLButtonElement>(null);

  const display = typing.draft ?? (month ? write(month) : invalidValue ? String(stored) : "");
  // Valor guardado fora de `min` e `max` (vindo de fora): o motivo fica à vista.
  const outOfRange = month && typing.draft === null ? rejection(String(stored)) : undefined;
  const ownError =
    typing.typedError ??
    (invalidValue && typing.draft === null ? messages.dateInvalid(pattern) : undefined);
  const shownError = ownError ? [ownError] : (error ?? (outOfRange ? [outOfRange] : undefined));
  const popupSlot = "month-field-popup";
  const pick = (picked: YearMonth) => {
    typing.reset();
    onChange(writeMonthValue(picked));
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
          // Só leitura ou desabilitado: a grade não abre.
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
              icon={icons.calendar}
              label={messages.openCalendar}
              inert={!!readonly || !!disabled}
              iconClassName="pl-2.5"
            />
            <Input
              {...fieldControlAttrs(config.loading)}
              id={id}
              ref={inputRef as Ref<HTMLInputElement>}
              name={config.name}
              inputMode="numeric"
              autoComplete="off"
              {...inputProps}
              value={display}
              onChange={(event) => typing.type(event.target, display)}
              onKeyDown={(event) => {
                if (readonly || disabled) return;
                if (event.key === "ArrowDown" && event.altKey) {
                  event.preventDefault();
                  setOpen(true);
                  return;
                }
                if (event.key === "ArrowUp" || event.key === "ArrowDown") {
                  event.preventDefault();
                  const today = new Date();
                  // Sem valor, a primeira seta mostra o mês de hoje, sem andar.
                  const base = month ?? { year: today.getFullYear(), month: today.getMonth() + 1 };
                  const delta = month ? (event.key === "ArrowUp" ? 1 : -1) : 0;
                  pick(stepMonth(base, delta, min, max));
                  return;
                }
                // Enter envia o formulário sem sair do campo: o texto se julga antes.
                if (event.key === "Enter") typing.leave();
              }}
              onBlur={onBlur}
              readOnly={readonly}
              disabled={disabled}
              aria-required={required || undefined}
              placeholder={config.placeholder ?? pattern}
              aria-invalid={!!shownError || undefined}
              aria-describedby={describedBy(id, { hint: config.hint, error: shownError })}
              className={cn(fieldControlClass, "pl-0.5 tabular-nums", classNames?.control)}
            />
          </FieldBox>
        </FieldPickerAnchor>
        <PopoverContent
          anchor={anchor}
          align="start"
          initialFocus={focusCell}
          data-slot={popupSlot}
          // O painel é um diálogo: o nome dele é o rótulo do campo.
          aria-labelledby={labelId(id)}
          className={cn("w-auto gap-0 p-0", own?.popup)}
        >
          <PeriodPanel>
            <MonthPanel
              slot="month-field"
              focusRef={focusCell}
              cellClassName={own?.cell}
              selected={month}
              min={min}
              max={max}
              onPick={(picked) => {
                pick(picked);
                setOpen(false);
              }}
            />
          </PeriodPanel>
        </PopoverContent>
      </Popover>
    </FieldFrame>
  );
}

/** Props do `MonthField`: a config do tipo `month` mais o contrato de valor (o texto `"yyyy-MM"`). */
export type MonthFieldProps = ConventionalProps<MonthFieldConfig, string | null>;

/**
 * Um mês do calendário fora do `FormBuilder`, com a mesma máscara e a mesma
 * grade do campo `month` do formulário. Controlado com `value`, não
 * controlado com `defaultValue`; o `onChange` recebe o texto `"yyyy-MM"`
 * (`"2026-12"`) e `undefined` ao limpar. Para o intervalo de datas do mês,
 * use o `monthRange` de `helpers`. Serve direto no `Controller` do
 * react-hook-form (`{...field}`).
 *
 * @example <MonthField label="Competência" max="2026-12" />
 */
export function MonthField(props: MonthFieldProps): ReactElement {
  return (
    <MonthFieldRenderer
      {...useConventionalField<MonthFieldConfig, string | null>("month", props, null)}
    />
  );
}
