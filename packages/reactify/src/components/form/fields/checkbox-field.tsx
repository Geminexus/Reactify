import type { Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { Checkbox } from "../../../primitives/checkbox";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { describedBy, FieldFrame, useFieldClassNames } from "./field-frame";

type CheckboxConfig = Extract<FieldConfig, { type: "checkbox" }>;

/**
 * Sim ou não que vale ao salvar. O rótulo envolve a caixa: a linha toda (44px) é o alvo.
 *
 * Partes: da chave `Field`, `label` (a linha que envolve a caixa e o texto),
 * `hint` e `error`; própria (`checkboxFieldParts`, chave `CheckboxField`),
 * `control` (a caixa de marcar).
 */
export function CheckboxField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<CheckboxConfig>) {
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("CheckboxField", { classNames: config.classNames }).classNames;
  return (
    <FieldFrame
      id={id}
      label={config.label}
      hint={config.hint}
      error={error}
      labelMode="none"
      classNames={classNames}
    >
      <label
        className={cn(
          "flex min-h-11 w-fit cursor-pointer items-center gap-3 text-ui text-foreground md:min-h-8",
          classNames?.label,
        )}
      >
        <Checkbox
          id={id}
          name={config.name}
          checked={value === true}
          onCheckedChange={(checked) => onChange(checked)}
          onBlur={onBlur}
          inputRef={inputRef as Ref<HTMLInputElement>}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { hint: config.hint, error })}
          className={own?.control}
        />
        {config.label}
      </label>
    </FieldFrame>
  );
}
