import type { ReactElement, Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Textarea } from "../../../primitives/textarea";
import {
  counterText,
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
  useFieldClassNames,
} from "./field-frame";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

export type TextareaFieldConfig = Extract<FieldConfig, { type: "textarea" }>;

/**
 * Texto longo; cresce com o conteúdo (`field-sizing`) a partir de `rows`.
 *
 * Sem partes próprias: as `classNames` da config usam a chave `Field`
 * (`fieldParts`).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 */
export function TextareaFieldRenderer({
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
}: FieldRendererProps<TextareaFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const text = typeof value === "string" ? value : "";
  return (
    <FieldFrame
      id={id}
      label={config.label}
      hint={config.hint}
      counter={counterText(messages, config.counter, text)}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
    >
      <FieldBox
        {...fieldBoxStyle(config)}
        readonly={readonly}
        disabled={disabled}
        onClear={config.clearable && !readonly && text !== "" ? () => onChange("") : undefined}
        className={classNames?.box}
      >
        <Textarea
          {...fieldControlAttrs(config.loading)}
          id={id}
          ref={inputRef as Ref<HTMLTextAreaElement>}
          name={config.name}
          rows={config.rows ?? 4}
          value={text}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          readOnly={readonly}
          disabled={disabled}
          aria-required={required || undefined}
          placeholder={config.placeholder}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { ...config, error })}
          // 94px + o fio da moldura = os 96px de sempre.
          className={cn(fieldControlClass, "min-h-23.5", classNames?.control)}
        />
      </FieldBox>
    </FieldFrame>
  );
}

/** Props do `TextareaField`: a config do tipo `textarea` mais o contrato de valor (string). */
export type TextareaFieldProps = ConventionalProps<TextareaFieldConfig, string>;

/**
 * Texto de várias linhas fora do `FormBuilder`, com o desenho do campo `textarea` do formulário. Controlado com `value`, não controlado com `defaultValue`; o `onChange` recebe a string.
 *
 * @example <TextareaField label="Observações" rows={4} defaultValue="Entregar após as 14h." />
 */
export function TextareaField(props: TextareaFieldProps): ReactElement {
  return (
    <TextareaFieldRenderer
      {...useConventionalField<TextareaFieldConfig, string>("textarea", props, "")}
    />
  );
}
