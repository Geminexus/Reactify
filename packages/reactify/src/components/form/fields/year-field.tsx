import { useRef, useState, type ReactElement, type Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { isYearValue } from "../../../lib/period";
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
import { YearPanel } from "./period-panels";
import { usePeriodTyping } from "./use-period-typing";

export type YearFieldConfig = Extract<FieldConfig, { type: "year" }>;

/** O ano guardado: o número, ou o texto de quatro algarismos que veio de fora. */
function readYear(stored: unknown): number | undefined {
  if (isYearValue(stored)) return stored;
  if (typeof stored === "string" && /^\d{4}$/.test(stored)) {
    const year = Number(stored);
    return isYearValue(year) ? year : undefined;
  }
  return undefined;
}

/**
 * Um ano, digitado (quatro algarismos) ou escolhido na grade de anos que o
 * botão do calendário abre, 12 por página. O valor é o número (`2026`).
 *
 * ↑ e ↓ somam e tiram um ano, sem sair de `min` e `max`; Alt+↓ abre a grade.
 * Na grade, as setas andam nas quatro direções e PageUp e PageDown trocam de
 * página. Ao sair, o campo mostra o motivo do texto que não serve. Texto que
 * não é um ano aceito vai ao formulário como o próprio texto, que o
 * `z.number()` do schema recusa.
 *
 * Partes: as da chave `Field` (`control` é o input do texto) e as próprias
 * (`yearFieldParts`, chave `YearField`): `popup` e `cell`.
 *
 * Interno: usado pelo `FormBuilder`.
 *
 * @internal
 */
export function YearFieldRenderer({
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
}: FieldRendererProps<YearFieldConfig>) {
  const { messages, icons } = useKit();
  // "aaaa", com a letra das mensagens.
  const pattern = messages.datePartLetters("year");
  const { min, max } = config;
  const stored = value === undefined || value === null || value === "" ? undefined : value;
  const year = readYear(stored);
  // O motivo de um ano que existe não ser aceito.
  const rejection = (picked: number): string | undefined => {
    if (min !== undefined && picked < min) return messages.dateMin(String(min));
    if (max !== undefined && picked > max) return messages.dateMax(String(max));
    return undefined;
  };
  const typing = usePeriodTyping<number>(
    {
      mask: "####",
      parse: (text) => readYear(text),
      rejection,
      invalid: messages.dateInvalid(pattern),
    },
    stored,
    onChange,
  );
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const inputProps = useFieldInputProps(config.slotProps);
  const own = useKitDefaults("YearField", { classNames: config.classNames }).classNames;
  // Texto que não é ano (digitado e deixado, ou vindo de fora): fica à vista, com erro.
  const invalidValue = stored !== undefined && year === undefined;
  const [open, setOpen] = useState(() => !!config.defaultOpen && !readonly && !disabled);
  const anchor = useRef<HTMLDivElement>(null);
  const focusCell = useRef<HTMLButtonElement>(null);

  const display =
    typing.draft ?? (year !== undefined ? String(year) : invalidValue ? String(stored) : "");
  // Valor guardado fora de `min` e `max` (vindo de fora): o motivo fica à vista.
  const outOfRange = year !== undefined && typing.draft === null ? rejection(year) : undefined;
  const ownError =
    typing.typedError ??
    (invalidValue && typing.draft === null ? messages.dateInvalid(pattern) : undefined);
  const shownError = ownError ? [ownError] : (error ?? (outOfRange ? [outOfRange] : undefined));
  const popupSlot = "year-field-popup";
  const pick = (picked: number) => {
    typing.reset();
    onChange(picked);
  };
  const thisYear = new Date().getFullYear();
  // A página que abre: a do valor, senão a de hoje, dentro de `min` e `max`.
  const startAt = Math.min(Math.max(year ?? thisYear, min ?? 1000), max ?? 9999);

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
                  // Sem valor, a primeira seta mostra o ano de partida, sem andar.
                  const delta = year === undefined ? 0 : event.key === "ArrowUp" ? 1 : -1;
                  pick(Math.min(Math.max(startAt + delta, min ?? 1000), max ?? 9999));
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
            <YearPanel
              slot="year-field"
              focusRef={focusCell}
              cellClassName={own?.cell}
              selected={year}
              startAt={startAt}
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

/** Props do `YearField`: a config do tipo `year` mais o contrato de valor (o número do ano). */
export type YearFieldProps = ConventionalProps<YearFieldConfig, number | null>;

/**
 * Um ano fora do `FormBuilder`, com a mesma digitação e a mesma grade do
 * campo `year` do formulário. Controlado com `value`, não controlado com
 * `defaultValue`; o `onChange` recebe o número (`2026`) e `undefined` ao
 * limpar. Para o intervalo de datas do ano, use o `yearRange` de `helpers`.
 * Serve direto no `Controller` do react-hook-form (`{...field}`).
 *
 * @example <YearField label="Ano fiscal" min={2020} />
 */
export function YearField(props: YearFieldProps): ReactElement {
  return (
    <YearFieldRenderer
      {...useConventionalField<YearFieldConfig, number | null>("year", props, null)}
    />
  );
}
