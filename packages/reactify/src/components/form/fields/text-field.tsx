import type { Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { Input } from "../../../primitives/input";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttr,
  fieldControlClass,
  FieldFrame,
} from "./field-frame";

type TextConfig = Extract<FieldConfig, { type: "text" }>;

/** Texto de uma linha, sobre o `Input` dos primitivos. */
export function TextField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<TextConfig>) {
  return (
    <FieldFrame id={id} label={config.label} help={config.help} error={error}>
      <FieldBox {...fieldBoxStyle(config)}>
        <Input
          {...fieldControlAttr}
          id={id}
          ref={inputRef as Ref<HTMLInputElement>}
          name={config.name}
          value={typeof value === "string" ? value : ""}
          onChange={(event) => onChange(event.target.value)}
          onBlur={onBlur}
          placeholder={config.placeholder}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, config.help, error)}
          className={fieldControlClass}
        />
      </FieldBox>
    </FieldFrame>
  );
}
