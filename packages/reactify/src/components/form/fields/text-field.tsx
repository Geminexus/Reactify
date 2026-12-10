import { useLayoutEffect, useMemo, useRef, type ReactElement, type Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { Input } from "../../../primitives/input";
import {
  counterText,
  describedBy,
  FieldAffix,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  prefixId,
  suffixId,
  useFieldClassNames,
  useFieldClearable,
  counterOver,
} from "./field-frame";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { useKit } from "../../../lib/kit-provider";
import { caretAfterTokens, countTokens, createMask, maskInputMode } from "../../../lib/masks";
import { cn } from "../../../lib/utils";
import { useFieldInputProps } from "./field-input";

export type TextFieldConfig = Extract<FieldConfig, { type: "text" }>;

/**
 * Texto de uma linha, sobre o `Input` dos primitivos. Com `mask`, o motor de
 * máscara formata a cada digitação: o input mostra o valor mascarado e o
 * formulário recebe o valor cru (ou o mascarado, com `preserveMask`).
 *
 * Sem partes próprias: as `classNames` da config usam a chave `Field`
 * (`fieldParts`: `label`, `hint`, `box`, `control`, `prefix`, `suffix`,
 * `counter`, `error`).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function TextFieldRenderer({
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
}: FieldRendererProps<TextFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const clearable = useFieldClearable(config.clearable);
  const inputProps = useFieldInputProps(config.slotProps);
  const text = typeof value === "string" ? value : "";
  const mask = useMemo(() => (config.mask ? createMask(config.mask) : undefined), [config.mask]);
  const display = mask ? mask.masked(text) : text;
  // Onde o cursor estava, em caracteres digitados, na última digitação. A
  // máscara remontada muda o texto e o React leva o cursor para o fim; depois
  // de desenhar, ele volta para depois do mesmo caractere digitado.
  const caret = useRef<{ input: HTMLInputElement; tokens: number } | null>(null);

  useLayoutEffect(() => {
    const pending = caret.current;
    caret.current = null;
    if (!pending || !mask || pending.input !== document.activeElement) return;
    const position = caretAfterTokens(mask, pending.input.value, pending.tokens);
    pending.input.setSelectionRange(position, position);
  });

  const change = (input: HTMLInputElement) => {
    const typed = input.value;
    if (!mask) {
      onChange(typed);
      return;
    }
    caret.current = {
      input,
      tokens: countTokens(mask, typed.slice(0, input.selectionStart ?? typed.length)),
    };
    const masked = mask.masked(typed);
    onChange(config.preserveMask ? masked : mask.unmasked(masked));
  };
  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      counter={counterText(messages, config.counter, text)}
      counterOver={counterOver(config.counter, text)}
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
        onClear={clearable && !readonly && text !== "" ? () => onChange("") : undefined}
        className={classNames?.box}
      >
        {config.prefix && (
          <FieldAffix id={prefixId(id)} side="prefix" className={classNames?.prefix}>
            {config.prefix}
          </FieldAffix>
        )}
        <Input
          {...fieldControlAttrs(config.loading)}
          id={id}
          ref={inputRef as Ref<HTMLInputElement>}
          name={config.name}
          type={config.inputType}
          inputMode={maskInputMode(config.mask)}
          autoComplete={config.autoComplete}
          {...inputProps}
          value={display}
          onChange={(event) => change(event.target)}
          onBlur={onBlur}
          readOnly={readonly}
          disabled={disabled}
          aria-required={required || undefined}
          placeholder={config.placeholder}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { ...config, error })}
          // Com prefixo ou sufixo, o texto encosta neles em vez de abrir o
          // padding inteiro de novo.
          className={cn(
            fieldControlClass,
            config.prefix && "pl-1.5",
            config.suffix && "pr-1.5",
            classNames?.control,
          )}
        />
        {config.suffix && (
          <FieldAffix id={suffixId(id)} side="suffix" className={classNames?.suffix}>
            {config.suffix}
          </FieldAffix>
        )}
      </FieldBox>
    </FieldFrame>
  );
}

/** Props do `TextField`: a config do tipo `text` mais o contrato de valor (string). */
export type TextFieldProps = ConventionalProps<TextFieldConfig, string>;

/**
 * Texto de uma linha fora do `FormBuilder`, com o mesmo desenho e a mesma
 * máscara do campo `text` do formulário. Controlado com `value` (a presença
 * da prop decide), não controlado com `defaultValue`; o `onChange` recebe a
 * string. Serve direto no `Controller` do react-hook-form (`{...field}`).
 *
 * @example <TextField label="Nome" defaultValue="Ana" />
 */
export function TextField(props: TextFieldProps): ReactElement {
  return (
    <TextFieldRenderer {...useConventionalField<TextFieldConfig, string>("text", props, "")} />
  );
}
