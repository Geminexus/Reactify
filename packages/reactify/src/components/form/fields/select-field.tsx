import type { ReactElement, Ref } from "react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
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
  useFieldClassNames,
} from "./field-frame";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";

export type SelectFieldConfig = Extract<FieldConfig, { type: "select" }>;

/**
 * Escolha única numa lista curta e fixa, sobre o `Select` do Base UI.
 *
 * Partes: as da chave `Field` (`control` é o gatilho dentro da moldura) e as
 * próprias (`selectFieldParts`, chave `SelectField`): `popup` (a lista
 * aberta) e `option` (cada opção). A opção tem 44px de altura mínima abaixo
 * de 768px (`md`) e 32px a partir dele: para trocar a de cima, use `md:`.
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 */
export function SelectFieldRenderer({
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
}: FieldRendererProps<SelectFieldConfig>) {
  const { messages } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("SelectField", { classNames: config.classNames }).classNames;
  return (
    <FieldFrame
      id={id}
      label={config.label}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      classNames={classNames}
    >
      <FieldBox
        {...fieldBoxStyle(config)}
        readonly={readonly}
        disabled={disabled}
        className={classNames?.box}
      >
        <Select
          name={config.name}
          disabled={disabled}
          readOnly={readonly}
          items={config.options}
          value={typeof value === "string" ? value : null}
          onValueChange={(next) => onChange(next ?? undefined)}
          inputRef={inputRef as Ref<HTMLInputElement>}
        >
          <SelectTrigger
            {...fieldControlAttrs(config.loading)}
            id={id}
            onBlur={onBlur}
            aria-required={required || undefined}
            aria-invalid={!!error || undefined}
            aria-describedby={describedBy(id, { hint: config.hint, error })}
            // A altura do `data-size` do primitivo vence `h-auto` na
            // especificidade: anula na mesma variante para o gatilho preencher a
            // moldura. Sem o `py-2` do primitivo, a altura é a da densidade.
            className={cn(
              fieldControlClass,
              "py-0 data-[size=default]:h-auto",
              classNames?.control,
            )}
          >
            <SelectValue placeholder={config.placeholder ?? messages.selectPlaceholder} />
          </SelectTrigger>
          <SelectContent className={own?.popup}>
            {config.options.map((option) => (
              <SelectItem
                key={option.value}
                value={option.value}
                className={cn("min-h-11 md:min-h-8", own?.option)}
              >
                {option.label}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </FieldBox>
    </FieldFrame>
  );
}

/** Props do `SelectField`: a config do tipo `select` mais o contrato de valor (string ou null). */
export type SelectFieldProps = ConventionalProps<SelectFieldConfig, string | null>;

/**
 * Uma opção de uma lista curta fora do `FormBuilder`. O valor é o `value` da opção (`null` sem escolha); controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <SelectField label="Situação" options={[{ value: "open", label: "Aberto" }, { value: "paid", label: "Pago" }]} />
 */
export function SelectField(props: SelectFieldProps): ReactElement {
  return (
    <SelectFieldRenderer
      {...useConventionalField<SelectFieldConfig, string | null>("select", props, null)}
    />
  );
}
