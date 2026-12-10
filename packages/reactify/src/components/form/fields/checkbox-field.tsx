import { useEffect, useId, useMemo, type ReactElement, type ReactNode, type Ref } from "react";

import type {
  FieldConfig,
  FieldOption,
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
import { checkboxShapeClass } from "../../../lib/checkbox-shape";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useFormat } from "../../../lib/use-format";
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
  useFieldLabelPlacement,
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
  const labelPlacement = useFieldLabelPlacement(config.labelPlacement);
  const { inline, selectAll, name } = config;
  useEffect(() => {
    if (inline) {
      warnOnce(
        `CheckboxField "${name}": \`inline\` só vale com \`options\` (grupo de caixas); passe \`options\` ou remova \`inline\`.`,
      );
    }
    if (selectAll !== undefined && selectAll !== false) {
      warnOnce(
        `CheckboxField "${name}": \`selectAll\` só vale com \`options\` (grupo de caixas); passe \`options\` ou remova \`selectAll\`.`,
      );
    }
  }, [inline, selectAll, name]);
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
          className={cn(checkboxShapeClass, own?.control)}
        />
        <FieldLabelText
          label={config.label}
          required={required}
          dimmed={disabled}
          className={labelPlacement.label}
        />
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

  // A caixa mestre sem texto fica sem nome acessível.
  const { selectAll } = config;
  useEffect(() => {
    if (selectAll === null || selectAll === "") {
      warnOnce(
        `CheckboxField "${name}": \`selectAll\` vazio deixa a caixa mestre sem nome; passe \`true\` (o texto do kit) ou um rótulo.`,
      );
    }
  }, [selectAll, name]);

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

  // A caixa mestre marca ou desmarca as opções que se escolhem; as
  // desabilitadas e os valores soltos ficam como estão.
  const isOn = (option: FieldOption) => checked.some((item) => sameOptionValue(item, option.value));
  const free = options.filter((option) => !option.disabled);
  const toggleAll = (on: boolean) =>
    onChange([
      ...unknown,
      ...options
        .filter((option) => (option.disabled ? isOn(option) : on))
        .map((option) => option.value),
    ]);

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
      <div
        id={id}
        role="group"
        aria-labelledby={labelId(id)}
        aria-invalid={!!error || undefined}
        aria-describedby={describedBy(id, { hint: config.hint, error })}
        className={cn("grid w-full", choiceListClass(config.inline), disabled && "opacity-50")}
      >
        {selectAll !== undefined && selectAll !== false && (
          <SelectAllRow
            label={selectAll}
            checkedCount={free.filter(isOn).length}
            total={free.length}
            all={free.length > 0 && free.every(isOn)}
            some={free.some(isOn)}
            onToggle={toggleAll}
            disabled={disabled || free.length === 0}
            readonly={readonly}
            invalid={!!error}
            className={own?.selectAll}
            controlClassName={own?.control}
          />
        )}
        {options.map((option, index) => {
          const off = disabled || !!option.disabled;
          const on = isOn(option);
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
                className={cn("mt-0.5", checkboxShapeClass, own?.control)}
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

/**
 * A linha da caixa mestre do grupo (`selectAll`): marca ou desmarca todas,
 * fica mista com parte marcada e mostra a contagem ("3/5"), que o leitor de
 * tela ouve por extenso na descrição da caixa.
 */
function SelectAllRow({
  label,
  checkedCount,
  total,
  all,
  some,
  onToggle,
  disabled,
  readonly,
  invalid,
  className,
  controlClassName,
}: {
  label: ReactNode;
  checkedCount: number;
  total: number;
  all: boolean;
  some: boolean;
  onToggle: (on: boolean) => void;
  disabled: boolean;
  readonly: boolean;
  invalid: boolean;
  /** A parte `selectAll`. */
  className?: string;
  /** A parte `control` (a caixa). */
  controlClassName?: string;
}) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const countId = useId();
  const checkedText = formatCount(checkedCount);
  const totalText = formatCount(total);
  // A descrição fica fora do `<label>`: dentro, entraria no nome da caixa.
  return (
    <>
      <label
        data-slot="checkbox-field-select-all"
        className={cn(
          choiceRowClass,
          // No `inline`, a caixa mestre fica sozinha na primeira linha.
          "basis-full items-center font-medium",
          disabled && "cursor-not-allowed",
          className,
        )}
      >
        <Checkbox
          checked={all}
          indeterminate={some && !all}
          onCheckedChange={(next) => onToggle(next)}
          disabled={disabled}
          readOnly={readonly}
          aria-invalid={invalid || undefined}
          aria-describedby={countId}
          className={cn(checkboxShapeClass, controlClassName)}
        />
        <span className="min-w-0">{label === true ? messages.selectAllOptions : label}</span>
        <span
          aria-hidden="true"
          className="ml-auto text-meta font-normal text-muted-foreground tabular-nums"
        >
          {`${checkedText}/${totalText}`}
        </span>
      </label>
      <span id={countId} className="sr-only">
        {messages.optionsChecked(checkedText, totalText, checkedCount)}
      </span>
    </>
  );
}

type CheckboxBaseProps<V> = Omit<
  ConventionalProps<CheckboxFieldConfig, V>,
  "options" | "optionLabel" | "optionValue" | "renderItem"
>;

/** As props do `CheckboxField` sem `options`: sim ou não. */
export type CheckboxSingleProps = CheckboxBaseProps<boolean> & {
  options?: never;
  optionLabel?: never;
  optionValue?: never;
  renderItem?: never;
};

/**
 * As props do `CheckboxField` em grupo (com `options`). `V` sai das
 * `options` (o `value` de cada uma, ou o próprio texto), do `value`, do
 * `defaultValue` ou do `onChange`; com objetos da API (`T`), do `optionValue`.
 */
export type CheckboxGroupProps<
  T = unknown,
  V extends FieldOptionValue = FieldOptionValue,
> = CheckboxBaseProps<V[]> &
  FieldOptionAccessors<T> & {
    options: readonly (FieldOption & { value: V })[] | readonly V[] | FieldOptions<T>;
    /** Desenha o texto ao lado da caixa de cada opção; `option.item` é o objeto da API. */
    renderItem?: FieldOptionRender<T>;
  };

/**
 * Props do `CheckboxField`: a config do tipo `checkbox` mais o contrato de
 * valor. Sem `options`, o valor é `boolean` (`CheckboxSingleProps`); com
 * `options`, a lista dos `value` marcados, `[]` sem marca
 * (`CheckboxGroupProps`). `T` é o item de `options` quando são objetos da
 * API: `optionLabel` e `optionValue` conferem as chaves dele. `V` é o tipo
 * dos valores, inferido das `options`, do `value`, do `defaultValue` ou do
 * `onChange`.
 */
export type CheckboxFieldProps<T = unknown, V extends FieldOptionValue = FieldOptionValue> =
  CheckboxSingleProps | CheckboxGroupProps<T, V>;

// Vazio estável do modo em grupo: o mesmo array a cada render.
const noItems: FieldOptionValue[] = [];

/**
 * Sim ou não com caixa de seleção, fora do `FormBuilder`. O valor é `boolean`; controlado com `value`, não controlado com `defaultValue`. Com `options`, vira um grupo de caixas e o valor é a lista dos `value` marcados (`[]` sem marca), com o tipo das `options` no `onChange`.
 *
 * @example <CheckboxField label="Com nota fiscal" defaultValue />
 */
export function CheckboxField<T = unknown, V extends FieldOptionValue = FieldOptionValue>(
  props: CheckboxGroupProps<T, V>,
): ReactElement;
export function CheckboxField(props: CheckboxSingleProps): ReactElement;
// Quem repassa a união (um invólucro com `CheckboxFieldProps`) cai nesta.
export function CheckboxField<T = unknown, V extends FieldOptionValue = FieldOptionValue>(
  props: CheckboxFieldProps<T, V>,
): ReactElement;
// A implementação aceita as duas formas; o tipo de cada uma vem das assinaturas acima.
export function CheckboxField(props: { options?: unknown }): ReactElement {
  type Value = boolean | FieldOptionValue[];
  // As duas formas do valor dividem o mesmo renderizador; o cast só junta a
  // união, e `options` decide o vazio. A segurança de tipos vem das
  // assinaturas públicas (uma por forma), não deste cast interno.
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
