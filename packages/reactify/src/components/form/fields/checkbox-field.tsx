import type { Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { Checkbox } from "../../../primitives/checkbox";
import { describedBy, FieldFrame } from "./field-frame";

type CheckboxConfig = Extract<FieldConfig, { type: "checkbox" }>;

/** Sim ou não que vale ao salvar. O rótulo envolve a caixa: a linha toda (44px) é o alvo. */
export function CheckboxField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<CheckboxConfig>) {
  return (
    <FieldFrame id={id} label={config.label} hint={config.hint} error={error} labelMode="none">
      <label className="flex min-h-11 w-fit cursor-pointer items-center gap-3 text-ui text-foreground md:min-h-8">
        <Checkbox
          id={id}
          name={config.name}
          checked={value === true}
          onCheckedChange={(checked) => onChange(checked)}
          onBlur={onBlur}
          inputRef={inputRef as Ref<HTMLInputElement>}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { hint: config.hint, error })}
        />
        {config.label}
      </label>
    </FieldFrame>
  );
}
