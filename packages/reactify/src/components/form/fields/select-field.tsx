import type { Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../../../primitives/select";
import {
  describedBy,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  fieldControlClass,
  FieldFrame,
} from "./field-frame";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";

type SelectConfig = Extract<FieldConfig, { type: "select" }>;

/** Escolha única numa lista curta e fixa, sobre o `Select` do Base UI. */
export function SelectField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<SelectConfig>) {
  const { messages } = useKit();
  return (
    <FieldFrame id={id} label={config.label} hint={config.hint} error={error}>
      <FieldBox {...fieldBoxStyle(config)}>
        <Select
          name={config.name}
          items={config.options}
          value={typeof value === "string" ? value : null}
          onValueChange={(next) => onChange(next ?? undefined)}
          inputRef={inputRef as Ref<HTMLInputElement>}
        >
          <SelectTrigger
            {...fieldControlAttrs(config.loading)}
            id={id}
            onBlur={onBlur}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy(id, { hint: config.hint, error })}
            // A altura do `data-size` do primitivo vence `h-auto` na
            // especificidade: anula na mesma variante para o gatilho preencher a
            // moldura. Sem o `py-2` do primitivo, a altura é a da densidade.
            className={cn(fieldControlClass, "py-0 data-[size=default]:h-auto")}
          >
            <SelectValue placeholder={config.placeholder ?? messages.selectPlaceholder} />
          </SelectTrigger>
          <SelectContent>
            {config.options.map((option) => (
              <SelectItem key={option.value} value={option.value} className="min-h-11 md:min-h-8">
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldBox>
    </FieldFrame>
  );
}
