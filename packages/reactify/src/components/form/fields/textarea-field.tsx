import type { Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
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
