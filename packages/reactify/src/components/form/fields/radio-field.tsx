import type { Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { RadioGroup, RadioGroupItem } from "../../../primitives/radio-group";
import { describedBy, FieldFrame, labelId } from "./field-frame";

type RadioConfig = Extract<FieldConfig, { type: "radio" }>;

/** Escolha única com as opções à vista (até ~5), cada uma com descrição opcional. */
export function RadioField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<RadioConfig>) {
  return (
    <FieldFrame id={id} label={config.label} hint={config.hint} error={error} labelMode="group">
      <RadioGroup
        id={id}
        name={config.name}
        value={typeof value === "string" ? value : null}
        onValueChange={(next) => onChange(typeof next === "string" ? next : undefined)}
        inputRef={inputRef as Ref<HTMLInputElement>}
        aria-labelledby={labelId(id)}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(id, { hint: config.hint, error })}
        className="gap-1"
      >
        {config.options.map((option) => (
          <label
            key={option.value}
            className="flex min-h-11 cursor-pointer items-start gap-3 py-2 text-ui text-foreground md:min-h-8 md:py-1"
          >
            <RadioGroupItem value={option.value} onBlur={onBlur} className="mt-0.5" />
            <span className="flex min-w-0 flex-col gap-0.5">
              <span>{option.label}</span>
              {option.description && (
                <span className="text-meta text-muted-foreground">{option.description}</span>
              )}
            </span>
          </label>
        ))}
      </RadioGroup>
    </FieldFrame>
  );
}
