import type { ReactElement, Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Checkbox } from "../../../primitives/checkbox";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { describedBy, FieldFrame, FieldLabelText, useFieldClassNames } from "./field-frame";

export type CheckboxFieldConfig = Extract<FieldConfig, { type: "checkbox" }>;

/**
 * Sim ou não que vale ao salvar. O rótulo envolve a caixa: a linha toda (44px) é o alvo.
 *
 * Partes: da chave `Field`, `label` (a linha que envolve a caixa e o texto),
 * `hint` e `error`; própria (`checkboxFieldParts`, chave `CheckboxField`),
 * `control` (a caixa de marcar).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 */
export function CheckboxFieldRenderer({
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
}: FieldRendererProps<CheckboxFieldConfig>) {
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("CheckboxField", { classNames: config.classNames }).classNames;
  return (
    <FieldFrame
      id={id}
      label={config.label}
      hint={config.hint}
      error={error}
      disabled={disabled}
      className={className}
      labelMode="none"
      classNames={classNames}
    >
      <label
        className={cn(
          "flex min-h-11 w-fit cursor-pointer items-center gap-3 text-ui text-foreground md:min-h-8",
          // A caixa já esmaece pelo primitivo; só o texto esmaece aqui.
          disabled && "cursor-not-allowed",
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
          disabled={disabled}
          readOnly={readonly}
          aria-required={required || undefined}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { hint: config.hint, error })}
          className={own?.control}
        />
        <FieldLabelText label={config.label} required={required} dimmed={disabled} />
      </label>
    </FieldFrame>
  );
}

/** Props do `CheckboxField`: a config do tipo `checkbox` mais o contrato de valor (boolean). */
export type CheckboxFieldProps = ConventionalProps<CheckboxFieldConfig, boolean>;

/**
 * Sim ou não com caixa de seleção, fora do `FormBuilder`. O valor é `boolean`; controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <CheckboxField label="Com nota fiscal" defaultValue />
 */
export function CheckboxField(props: CheckboxFieldProps): ReactElement {
  return (
    <CheckboxFieldRenderer
      {...useConventionalField<CheckboxFieldConfig, boolean>("checkbox", props, false)}
    />
  );
}
