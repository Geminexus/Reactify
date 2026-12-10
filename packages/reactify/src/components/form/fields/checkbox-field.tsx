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
  optionKey,
  optionNameProps,
  optionSupport,
  sameOptionValue,
  warnUnknownValue,
} from "../field-options";
import { useConventionalField, type ConventionalProps } from "./conventional";
import { Checkbox } from "../../../primitives/checkbox";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { warnOnce } from "../../../lib/dev-warning";
import { cn } from "../../../lib/utils";
import {
  ChoiceOptionText,
  choiceListClass,
  choiceRowClass,
  choiceRowDimClass,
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
 * opção `disabled` não se marca (com motivo, o motivo aparece legível sob o
 * rótulo). O `renderItem` desenha o texto ao lado da caixa de cada opção. O
 * grupo usa o layout do radio: coluna e, com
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
  rootProps,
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
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <label
        className={cn(
          "flex min-h-(--density-option-height) w-fit cursor-pointer items-center gap-3 text-ui text-foreground",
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
  rootProps,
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
  const baseId = useId();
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
      slotProps={config.slotProps}
      rootProps={rootProps}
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
          const off = disabled || !!option.disabled;
          const on = checked.some((item) => sameOptionValue(item, option.value));
          const supportId = `${baseId}-${index}-support`;
          return (
            <label
              key={optionKey(option.value)}
              data-slot="checkbox-field-option"
              className={cn(
                choiceRowClass,
                off && "cursor-not-allowed",
                choiceRowDimClass(option, disabled),
                own?.option,
              )}
            >
              <Checkbox
                name={name}
                // O envio nativo do `<form>` leva o valor da opção, não a chave.
                value={String(option.value)}
                checked={on}
                onCheckedChange={(next) => toggle(option.value, next)}
                onBlur={onBlur}
                // O foco de erro vai à primeira caixa.
                inputRef={index === 0 ? (inputRef as Ref<HTMLInputElement>) : undefined}
                disabled={off}
                readOnly={readonly}
                aria-invalid={!!error || undefined}
                {...optionNameProps(
                  option,
                  !config.renderItem && optionSupport(option) !== undefined ? supportId : undefined,
                )}
                className={cn("mt-0.5", own?.control)}
              />
              <ChoiceOptionText
                option={option}
                supportId={supportId}
                renderItem={config.renderItem}
                selected={on}
                disabled={off}
                groupDisabled={disabled}
                classNames={own}
              />
            </label>
          );
        })}
      </div>
    </FieldFrame>
  );
}

type CheckboxBaseProps<V> = Omit<
  ConventionalProps<CheckboxFieldConfig, V>,
  "options" | "optionLabel" | "optionValue" | "renderItem"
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
      renderItem?: never;
    })
  | (CheckboxBaseProps<V[]> &
      FieldOptionAccessors<T> & {
        options: FieldOptions<T>;
        /** Desenha o texto ao lado da caixa de cada opção; `option.item` é o objeto da API. */
        renderItem?: FieldOptionRender<T>;
      });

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
