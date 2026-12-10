import { useRef, useState, type ReactElement, type Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Input } from "../../../primitives/input";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { formatMoney, formatMoneyInput, parseMoney } from "../../../lib/format";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { useFieldInputProps } from "./field-input";

export type CurrencyFieldConfig = Extract<FieldConfig, { type: "currency" }>;

/**
 * Dinheiro no `locale` do `KitProvider` e na `currency` do campo (padrão
 * BRL). Fora do foco, o valor aparece formatado ("R$ 1.234,50"). Ao ganhar
 * foco, vira o número simples para editar ("1234,50"); enquanto a pessoa
 * digita, o input mostra o texto como ela escreveu (sem reformatar a cada
 * tecla, para o cursor não pular) e o formulário já recebe o número lido,
 * arredondado às casas da moeda; ao sair, volta a aparecer formatado. O
 * formulário guarda o número puro, sempre igual ao que aparece formatado;
 * vazio vai como `undefined`.
 *
 * Sem partes próprias: as `classNames` da config usam a chave `Field`
 * (`fieldParts`).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function CurrencyFieldRenderer({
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
}: FieldRendererProps<CurrencyFieldConfig>) {
  const kit = useKit();
  const { locale } = kit;
  const currency = config.currency ?? kit.currency;
  const amount = typeof value === "number" ? value : undefined;
  // O valor mais novo, já antes de o formulário redesenhar: limpar devolve o
  // foco ao input, e o foco consulta este, não o da renderização anterior.
  const latest = useRef(amount);
  latest.current = amount;
  // O texto em edição; `null` fora da edição, quando o input mostra o valor formatado.
  const [draft, setDraft] = useState<string | null>(null);
  const display = draft ?? (amount === undefined ? "" : formatMoney(amount, locale, currency));
  const classNames = useFieldClassNames(config.classNames);
  const inputProps = useFieldInputProps(config.slotProps);
  const clearable = useFieldClearable(config.clearable);

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <FieldBox
        {...fieldBoxStyle(config)}
        readonly={readonly}
        disabled={disabled}
        className={classNames?.box}
        onClear={
          clearable && !readonly && amount !== undefined
            ? () => {
                latest.current = undefined;
                onChange(undefined);
              }
            : undefined
        }
      >
        <Input
          {...fieldControlAttrs(config.loading)}
          id={id}
          ref={inputRef as Ref<HTMLInputElement>}
          name={config.name}
          inputMode="decimal"
          {...inputProps}
          value={display}
          onFocus={() => {
            if (readonly) return;
            const current = latest.current;
            setDraft(current === undefined ? "" : formatMoneyInput(current, locale, currency));
          }}
          onChange={(event) => {
            const next = parseMoney(event.target.value, locale, currency);
            latest.current = next;
            setDraft(event.target.value);
            onChange(next);
          }}
          onBlur={() => {
            setDraft(null);
            onBlur();
          }}
          readOnly={readonly}
          disabled={disabled}
          aria-required={required || undefined}
          placeholder={config.placeholder}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { hint: config.hint, error })}
          className={cn(fieldControlClass, "tabular-nums", classNames?.control)}
        />
      </FieldBox>
    </FieldFrame>
  );
}

/** Props do `CurrencyField`: a config do tipo `currency` mais o contrato de valor (number ou null). */
export type CurrencyFieldProps = ConventionalProps<CurrencyFieldConfig, number | null>;

/**
 * Valor em moeda fora do `FormBuilder`, no formato do `locale` e da `currency` do `KitProvider`. O valor é o `number` (`null` quando vazio); controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <CurrencyField label="Limite de crédito" defaultValue={1500} />
 */
export function CurrencyField(props: CurrencyFieldProps): ReactElement {
  return (
    <CurrencyFieldRenderer
      {...useConventionalField<CurrencyFieldConfig, number | null>("currency", props, null)}
    />
  );
}
