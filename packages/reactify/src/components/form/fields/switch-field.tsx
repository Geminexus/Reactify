import type { ReactElement, Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Switch } from "../../../primitives/switch";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import {
  describedBy,
  FieldFrame,
  FieldLabelText,
  useFieldClassNames,
  useFieldLabelPlacement,
} from "./field-frame";

export type SwitchFieldConfig = Extract<FieldConfig, { type: "switch" }>;

/**
 * Liga ou desliga um comportamento. O rótulo vem antes e a linha toda (44px) é o alvo.
 *
 * Partes: da chave `Field`, `label` (a linha com o texto e o interruptor),
 * `hint` e `error`; própria (`switchFieldParts`, chave `SwitchField`),
 * `control` (o interruptor).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function SwitchFieldRenderer({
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
  rootProps,
}: FieldRendererProps<SwitchFieldConfig>) {
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("SwitchField", { classNames: config.classNames }).classNames;
  const labelPlacement = useFieldLabelPlacement(config.labelPlacement);
  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={error}
      disabled={disabled}
      className={className}
      labelMode="none"
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <label
        className={cn(
          "flex min-h-(--density-option-height) w-full cursor-pointer items-center justify-between gap-4 text-ui text-foreground",
          // O interruptor já esmaece pelo primitivo; só o texto esmaece aqui.
          disabled && "cursor-not-allowed",
          classNames?.label,
        )}
      >
        <FieldLabelText
          label={config.label}
          required={required}
          dimmed={disabled}
          className={labelPlacement.label}
        />
        <Switch
          disabled={disabled}
          readOnly={readonly}
          aria-required={required || undefined}
          id={id}
          name={config.name}
          checked={value === true}
          onCheckedChange={(checked) => onChange(checked)}
          onBlur={onBlur}
          inputRef={inputRef as Ref<HTMLInputElement>}
          aria-invalid={!!error || undefined}
          aria-describedby={describedBy(id, { hint: config.hint, error })}
          // A linha inteira é o rótulo, e já é o alvo de toque: a área extra
          // do interruptor (`after`) sobra e vazaria da célula do formulário.
          className={cn("after:hidden", own?.control)}
        />
      </label>
    </FieldFrame>
  );
}

/** Props do `SwitchField`: a config do tipo `switch` mais o contrato de valor (boolean). */
export type SwitchFieldProps = ConventionalProps<SwitchFieldConfig, boolean>;

/**
 * Ligar e desligar fora do `FormBuilder`. O valor é `boolean`; controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <SwitchField label="Só urgentes" />
 */
export function SwitchField(props: SwitchFieldProps): ReactElement {
  return (
    <SwitchFieldRenderer
      {...useConventionalField<SwitchFieldConfig, boolean>("switch", props, false)}
    />
  );
}
