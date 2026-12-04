import type { ReactElement, Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { RadioGroup, RadioGroupItem } from "../../../primitives/radio-group";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import { describedBy, FieldFrame, labelId, useFieldClassNames } from "./field-frame";

export type RadioFieldConfig = Extract<FieldConfig, { type: "radio" }>;

/**
 * Escolha única com as opções à vista (até ~5), cada uma com descrição opcional.
 *
 * Partes: da chave `Field`, `label`, `hint` e `error`; própria
 * (`radioFieldParts`, chave `RadioField`), `option` (a linha de cada opção,
 * com o botão e o texto). A linha tem 44px de altura mínima abaixo de 768px
 * (`md`) e 32px a partir dele: para trocar a de cima, use `md:`.
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 */
export function RadioFieldRenderer({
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
}: FieldRendererProps<RadioFieldConfig>) {
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("RadioField", { classNames: config.classNames }).classNames;
  return (
    <FieldFrame
      id={id}
      label={config.label}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      labelMode="group"
      classNames={classNames}
    >
      <RadioGroup
        id={id}
        name={config.name}
        disabled={disabled}
        readOnly={readonly}
        aria-required={required || undefined}
        value={typeof value === "string" ? value : null}
        onValueChange={(next) => onChange(typeof next === "string" ? next : undefined)}
        inputRef={inputRef as Ref<HTMLInputElement>}
        aria-labelledby={labelId(id)}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(id, { hint: config.hint, error })}
        className={cn("gap-1", disabled && "opacity-50")}
      >
        {config.options.map((option) => (
          <label
            key={option.value}
            className={cn(
              "flex min-h-11 cursor-pointer items-start gap-3 py-2 text-ui text-foreground md:min-h-8 md:py-1",
              disabled && "cursor-not-allowed",
              own?.option,
            )}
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

/** Props do `RadioField`: a config do tipo `radio` mais o contrato de valor (string ou null). */
export type RadioFieldProps = ConventionalProps<RadioFieldConfig, string | null>;

/**
 * Uma opção com todas à vista, fora do `FormBuilder`. O valor é o `value` da opção (`null` sem escolha); controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <RadioField label="Canal" options={[{ value: "web", label: "Loja virtual" }, { value: "store", label: "Balcão" }]} />
 */
export function RadioField(props: RadioFieldProps): ReactElement {
  return (
    <RadioFieldRenderer
      {...useConventionalField<RadioFieldConfig, string | null>("radio", props, null)}
    />
  );
}
