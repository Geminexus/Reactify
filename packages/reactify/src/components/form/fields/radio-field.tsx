import { useEffect, useId, useMemo, type ReactElement, type Ref } from "react";

import type {
  FieldConfig,
  FieldOptionAccessors,
  FieldOptionRender,
  FieldOptionValue,
  FieldOptions,
  FieldRendererProps,
} from "../field-types";
import {
  configOptions,
  findOption,
  optionKey,
  optionNameProps,
  optionSupport,
  warnUnknownValue,
} from "../field-options";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { RadioGroup, RadioGroupItem } from "../../../primitives/radio-group";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { cn } from "../../../lib/utils";
import {
  ChoiceOptionText,
  choiceListClass,
  choiceRowClass,
  choiceRowDimClass,
  reasonDimClass,
  describedBy,
  FieldFrame,
  labelId,
  useFieldClassNames,
} from "./field-frame";

export type RadioFieldConfig = Extract<FieldConfig, { type: "radio" }>;

/**
 * Escolha única com as opções à vista (até ~5), cada uma com descrição opcional.
 *
 * As `options` aceitam `FieldOption`, textos ou objetos da API (com
 * `optionLabel` e `optionValue`); o formulário guarda o `value` original (o
 * número continua número). Opção `disabled` não se escolhe; com motivo (texto),
 * o motivo aparece legível sob o rótulo. O `renderItem` desenha o texto ao
 * lado do botão (o botão, o `<label>` e o teclado seguem do campo). Valor guardado
 * que não está nas opções avisa em desenvolvimento e o grupo fica sem
 * escolha. O radio não agrupa: `group` vale só no `select`. Com `inline`, as
 * opções ficam em linha a partir de `md` (no celular seguem em coluna).
 *
 * Partes: da chave `Field`, `label`, `hint` e `error`; própria
 * (`radioFieldParts`, chave `RadioField`), `option` (a linha de cada opção,
 * com o botão e o texto). A linha tem 44px de altura mínima abaixo de 768px
 * (`md`) e 32px a partir dele: para trocar a de cima, use `md:`.
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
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
  rootProps,
}: FieldRendererProps<RadioFieldConfig>) {
  const classNames = useFieldClassNames(config.classNames);
  const own = useKitDefaults("RadioField", { classNames: config.classNames }).classNames;
  const { options: list, optionLabel, optionValue, name } = config;
  // Normaliza só quando a lista ou a leitura mudam.
  const options = useMemo(
    () => configOptions({ options: list, optionLabel, optionValue }, "RadioField", name),
    [list, optionLabel, optionValue, name],
  );
  const chosen = findOption(options, value);
  const baseId = useId();
  const unknown = value !== undefined && value !== null && value !== "" && !chosen;

  useEffect(() => {
    if (unknown) warnUnknownValue("RadioField", config.name, value);
  }, [unknown, value, config.name]);

  return (
    <FieldFrame
      id={id}
      label={config.label}
      labelPlacement={config.labelPlacement}
      hint={config.hint}
      error={error}
      required={required}
      disabled={disabled}
      className={className}
      labelMode="group"
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <RadioGroup
        id={id}
        name={config.name}
        disabled={disabled}
        readOnly={readonly}
        aria-required={required || undefined}
        // O Base UI recebe o `value` original e compara por `===`: as opções
        // `42` e `"42"` são duas, e o envio nativo do `<form>` leva o valor.
        value={chosen ? chosen.value : null}
        onValueChange={(next) => onChange(findOption(options, next)?.value)}
        inputRef={inputRef as Ref<HTMLInputElement>}
        aria-labelledby={labelId(id)}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(id, { hint: config.hint, error })}
        className={cn(choiceListClass(config.inline), disabled && "opacity-50")}
      >
        {options.map((option, index) => {
          const off = disabled || !!option.disabled;
          const supportId = `${baseId}-${index}-support`;
          return (
            <label
              key={optionKey(option.value)}
              data-slot="radio-field-option"
              className={cn(
                choiceRowClass,
                off && "cursor-not-allowed",
                choiceRowDimClass(option, disabled),
                own?.option,
              )}
            >
              <RadioGroupItem
                value={option.value}
                disabled={!!option.disabled}
                onBlur={onBlur}
                {...optionNameProps(
                  option,
                  !config.renderItem && optionSupport(option) !== undefined ? supportId : undefined,
                )}
                // Com motivo, a linha não esmaece: o botão esmaece sozinho.
                className={cn("mt-0.5", reasonDimClass(option, disabled))}
              />
              <ChoiceOptionText
                option={option}
                supportId={supportId}
                renderItem={config.renderItem}
                selected={chosen === option}
                disabled={off}
                groupDisabled={disabled}
                classNames={own}
              />
            </label>
          );
        })}
      </RadioGroup>
    </FieldFrame>
  );
}

/**
 * Props do `RadioField`: a config do tipo `radio` mais o contrato de valor (o
 * `value` da opção ou `null`). `T` é o item de `options` quando são objetos
 * da API: `optionLabel` e `optionValue` conferem as chaves dele. `V` é o
 * tipo do valor, inferido do `value`, do `defaultValue` ou do `onChange`.
 */
export type RadioFieldProps<T = unknown, V extends FieldOptionValue = FieldOptionValue> = Omit<
  ConventionalProps<RadioFieldConfig, V | null>,
  "options" | "optionLabel" | "optionValue" | "renderItem"
> &
  FieldOptionAccessors<T> & {
    options: FieldOptions<T>;
    /** Desenha o texto ao lado do botão de cada opção; `option.item` é o objeto da API. */
    renderItem?: FieldOptionRender<T>;
  };

/**
 * Uma opção com todas à vista, fora do `FormBuilder`. O valor é o `value` da opção, com o tipo original (`null` sem escolha); controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <RadioField label="Canal" options={["Loja virtual", "Balcão"]} />
 */
export function RadioField<T = unknown, V extends FieldOptionValue = FieldOptionValue>(
  props: RadioFieldProps<T, V>,
): ReactElement {
  return (
    <RadioFieldRenderer
      {...useConventionalField<RadioFieldConfig, FieldOptionValue | null>(
        "radio",
        props as unknown as ConventionalProps<RadioFieldConfig, FieldOptionValue | null>,
        null,
      )}
    />
  );
}
