import { useEffect, useMemo, type ReactElement, type Ref } from "react";

import type {
  FieldConfig,
  FieldOptionAccessors,
  FieldOptionValue,
  FieldOptions,
  FieldRendererProps,
} from "../field-types";
import { configOptions, optionKey, sameOptionValue, warnUnknownValue } from "../field-options";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Checkbox } from "../../../primitives/checkbox";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { warnOnce } from "../../../lib/dev-warning";
import { cn } from "../../../lib/utils";
import {
  choiceListClass,
  choiceRowClass,
  describedBy,
  FieldFrame,
  FieldLabelText,
  labelId,
  useFieldClassNames,
} from "./field-frame";

export type CheckboxFieldConfig = Extract<FieldConfig, { type: "checkbox" }>;

/** Valor guardado do grupo como lista de `value`; o que não é lista vale como vazio. */
function toValues(value: unknown): FieldOptionValue[] {
  return Array.isArray(value)
    ? value.filter(
        (item): item is FieldOptionValue => typeof item === "string" || typeof item === "number",
      )
    : [];
}

/**
 * Sim ou não que vale ao salvar. O rótulo envolve a caixa: a linha toda (44px) é o alvo.
 *
 * Com `options`, vira um grupo (`role="group"` com o rótulo do campo): cada
 * opção é uma caixa e o valor é a lista dos `value` marcados, na ordem das
 * opções (`[]` sem marca). Valor guardado que não está nas opções avisa em
 * desenvolvimento e fica na lista, na frente, ao marcar ou desmarcar outra
 * opção. As `options` aceitam as mesmas formas do `radio`
 * (`FieldOption`, textos, objetos da API com `optionLabel` e `optionValue`);
 * opção `disabled` não se marca. O grupo usa o layout do radio: coluna e, com
 * `inline`, linha a partir de `md`.
 *
 * Partes: da chave `Field`, `label` (a linha que envolve a caixa e o texto),
 * `hint` e `error`; própria (`checkboxFieldParts`, chave `CheckboxField`),
 * `control` (a caixa de marcar) e `option` (a linha de cada opção do grupo).
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function CheckboxFieldRenderer(props: FieldRendererProps<CheckboxFieldConfig>) {
  return props.config.options ? (
    <CheckboxGroupRenderer {...props} />
  ) : (
    <SingleCheckboxRenderer {...props} />
  );
}

function SingleCheckboxRenderer({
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
  const { inline, name } = config;
  useEffect(() => {
    if (inline) {
      warnOnce(
        `CheckboxField "${name}": \`inline\` só vale com \`options\` (grupo de caixas); passe \`options\` ou remova \`inline\`.`,
      );
    }
  }, [inline, name]);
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

function CheckboxGroupRenderer({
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
  const { options: list, optionLabel, optionValue, name } = config;
  // Normaliza só quando a lista ou a leitura mudam.
  const options = useMemo(
    () => configOptions({ options: list ?? [], optionLabel, optionValue }, "CheckboxField", name),
    [list, optionLabel, optionValue, name],
  );
  const checked = toValues(value);
  const unknown = checked.filter(
    (item) => !options.some((option) => sameOptionValue(option.value, item)),
  );
  // Em JSON, para o efeito rodar só quando a lista de valores soltos muda.
  const unknownKey = JSON.stringify(unknown);

  useEffect(() => {
    for (const item of JSON.parse(unknownKey) as FieldOptionValue[]) {
      warnUnknownValue("CheckboxField", name, item);
    }
  }, [unknownKey, name]);

  // O valor fora das opções (de uma lista antiga, arquivado) não tem caixa,
  // mas marcar ou desmarcar outra opção não o apaga: ele fica na frente.
  const toggle = (target: FieldOptionValue, on: boolean) =>
    onChange([
      ...unknown,
      ...options
        .filter((option) =>
          sameOptionValue(option.value, target)
            ? on
            : checked.some((item) => sameOptionValue(item, option.value)),
        )
        .map((option) => option.value),
    ]);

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
      <div
        id={id}
        role="group"
        aria-labelledby={labelId(id)}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(id, { hint: config.hint, error })}
        className={cn("grid w-full", choiceListClass(config.inline), disabled && "opacity-50")}
      >
        {options.map((option, index) => {
          const off = disabled || option.disabled;
          return (
            <label
              key={optionKey(option.value)}
              className={cn(
                choiceRowClass,
                off && "cursor-not-allowed",
                // O grupo desabilitado já esmaece inteiro; a opção sozinha esmaece a linha.
                option.disabled && !disabled && "opacity-50",
                own?.option,
              )}
            >
              <Checkbox
                name={name}
                // O envio nativo do `<form>` leva o valor da opção, não a chave.
                value={String(option.value)}
                checked={checked.some((item) => sameOptionValue(item, option.value))}
                onCheckedChange={(on) => toggle(option.value, on)}
                onBlur={onBlur}
                // O foco de erro vai à primeira caixa.
                inputRef={index === 0 ? (inputRef as Ref<HTMLInputElement>) : undefined}
                disabled={off}
                readOnly={readonly}
                aria-invalid={!!error || undefined}
                className={cn("mt-0.5", own?.control)}
              />
              <span className="flex min-w-0 flex-col gap-0.5">
                <span>{option.label}</span>
                {option.description && (
                  <span className="text-meta text-muted-foreground">{option.description}</span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </FieldFrame>
  );
}

type CheckboxBaseProps<V> = Omit<
  ConventionalProps<CheckboxFieldConfig, V>,
  "options" | "optionLabel" | "optionValue"
>;

/**
 * Props do `CheckboxField`: a config do tipo `checkbox` mais o contrato de
 * valor. Sem `options`, o valor é `boolean`; com `options`, a lista dos
 * `value` marcados (`[]` sem marca). `T` é o item de `options` quando são
 * objetos da API: `optionLabel` e `optionValue` conferem as chaves dele. `V`
 * é o tipo dos valores, inferido do `value`, do `defaultValue` ou do
 * `onChange`.
 */
export type CheckboxFieldProps<T = unknown, V extends FieldOptionValue = FieldOptionValue> =
  | (CheckboxBaseProps<boolean> & {
      options?: never;
      optionLabel?: never;
      optionValue?: never;
    })
  | (CheckboxBaseProps<V[]> & FieldOptionAccessors<T> & { options: FieldOptions<T> });

// Vazio estável do modo em grupo: o mesmo array a cada render.
const noItems: FieldOptionValue[] = [];

/**
 * Sim ou não com caixa de seleção, fora do `FormBuilder`. O valor é `boolean`; controlado com `value`, não controlado com `defaultValue`. Com `options`, vira um grupo de caixas e o valor é a lista dos `value` marcados (`[]` sem marca).
 *
 * @example <CheckboxField label="Com nota fiscal" defaultValue />
 */
export function CheckboxField<T = unknown, V extends FieldOptionValue = FieldOptionValue>(
  props: CheckboxFieldProps<T, V>,
): ReactElement {
  type Value = boolean | FieldOptionValue[];
  // As duas formas do valor dividem o mesmo renderizador; o cast só junta a
  // união, e `options` decide o vazio. A segurança de tipos vem da união
  // pública (`CheckboxFieldProps`), não deste cast interno.
  return (
    <CheckboxFieldRenderer
      {...useConventionalField<CheckboxFieldConfig, Value>(
        "checkbox",
        props as unknown as ConventionalProps<CheckboxFieldConfig, Value>,
        props.options ? noItems : false,
      )}
    />
  );
}
