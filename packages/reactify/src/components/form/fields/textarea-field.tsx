import type { Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { Textarea } from "../../../primitives/textarea";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttr,
  fieldControlClass,
  FieldFrame,
} from "./field-frame";
import { cn } from "../../../lib/utils";

type TextareaConfig = Extract<FieldConfig, { type: "textarea" }>;

/** Texto longo; cresce com o conteúdo (`field-sizing`) a partir de `rows`. */
export function TextareaField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<TextareaConfig>) {
  return (
    <FieldFrame id={id} label={config.label} help={config.help} error={error}>
      <FieldBox {...fieldBoxStyle(config)}>
        <Textarea
          {...fieldControlAttr}
          id={id}
          ref={inputRef as Ref<HTMLTextAreaElement>}
          name={config.name}
          rows={config.rows ?? 4}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={config.placeholder}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, config.help, error)}
          // 94px + o fio da moldura = os 96px de sempre.
          className={cn(fieldControlClass, "min-h-23.5")}
        />
      </FieldBox>
    </FieldFrame>
  );
}
