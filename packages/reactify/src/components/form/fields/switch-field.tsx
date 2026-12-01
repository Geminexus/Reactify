import type { Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { Switch } from "../../../primitives/switch";
import { describedBy, FieldFrame } from "./field-frame";

type SwitchConfig = Extract<FieldConfig, { type: "switch" }>;

/** Liga ou desliga um comportamento. O rótulo vem antes e a linha toda (44px) é o alvo. */
export function SwitchField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<SwitchConfig>) {
  return (
    <FieldFrame id={id} label={config.label} hint={config.hint} error={error} labelMode="none">
      <label className="flex min-h-11 w-full cursor-pointer items-center justify-between gap-4 text-ui text-foreground md:min-h-8">
        {config.label}
        <Switch
          id={id}
          name={config.name}
          checked={value === true}
          onCheckedChange={(checked) => onChange(checked)}
          onBlur={onBlur}
          inputRef={inputRef as Ref<HTMLInputElement>}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { hint: config.hint, error })}
        />
      </label>
    </FieldFrame>
  );
}
