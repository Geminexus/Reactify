import type { ReactElement, Ref } from "react";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { useConventionalField, type ConventionalProps } from "./conventional";
import {
  describedBy,
  FieldAffix,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  FieldFrame,
  prefixId,
  suffixId,
  useFieldClassNames,
  useFieldClearable,
} from "./field-frame";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";
import { cn } from "../../../lib/utils";
import { useFieldInputProps } from "./field-input";

export type NumberFieldConfig = Extract<FieldConfig, { type: "number" }>;

// Os passos têm a altura da moldura (acompanham a densidade) e encostam no
// fio. Hover em `muted`; no `filled`, cujo fundo já é `muted`, em `accent`.
const stepButton =
  "flex w-11 shrink-0 items-center justify-center self-stretch text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted group-data-[variant=filled]/field-box:hover:bg-accent group-data-[variant=filled]/field-box:focus-visible:bg-accent data-disabled:opacity-50 md:w-9";

/**
 * Número sobre o `NumberField` do Base UI: setas, teclado, roda e formato no
 * `locale` do `KitProvider` vêm da lib. `step` (padrão 1) vale para os botões
 * e as setas do teclado, que param em `min` e `max`; `precision` fixa as casas
 * decimais. Vazio vai ao formulário como `undefined`, para o `optional()` do
 * schema valer.
 *
 * Sem partes próprias: as `classNames` da config usam a chave `Field`
 * (`fieldParts`); o `control` é o input do número, entre os passos.
 *
 * Interno: usado pelo `FormBuilder` e pelo `TableFilters`.
 *
 * @internal
 */
export function NumberFieldRenderer({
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
}: FieldRendererProps<NumberFieldConfig>) {
  const { messages, locale } = useKit();
  const classNames = useFieldClassNames(config.classNames);
  const inputProps = useFieldInputProps(config.slotProps);
  const clearable = useFieldClearable(config.clearable);
  // Sem os botões, o número não precisa dos fios nem do centro entre eles.
  const hidden = config.controls === "hidden";
  const number = typeof value === "number" ? value : null;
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
      classNames={classNames}
      slotProps={config.slotProps}
      rootProps={rootProps}
    >
      <NumberFieldPrimitive.Root
        id={id}
        name={config.name}
        value={number}
        onValueChange={(next) => onChange(next ?? undefined)}
        min={config.min}
        max={config.max}
        step={config.step}
        locale={locale}
        format={
          config.precision === undefined
            ? undefined
            : {
                minimumFractionDigits: config.precision,
                maximumFractionDigits: config.precision,
              }
        }
        readOnly={readonly}
        disabled={disabled}
        inputRef={inputRef as Ref<HTMLInputElement>}
      >
        <FieldBox
          {...fieldBoxStyle(config)}
          readonly={readonly}
          disabled={disabled}
          onClear={
            clearable && !readonly && number !== null ? () => onChange(undefined) : undefined
          }
          className={cn("overflow-hidden", classNames?.box)}
        >
          {/* `min-w-0`: item flex com `min-width: auto` não encolhe abaixo do
              `<input size=20>`, e numa coluna estreita o "+" sai da moldura. */}
          <NumberFieldPrimitive.Group
            // No `underlined`, o primeiro item do grupo (o passo de baixo ou o controle)
            // começa no início do fio, como o primeiro filho da moldura.
            className="flex min-w-0 flex-1 items-stretch group-data-[variant=underlined]/field-box:[&>:first-child]:justify-start group-data-[variant=underlined]/field-box:[&>:first-child]:pl-0"
          >
            {!hidden && (
              <NumberFieldPrimitive.Decrement aria-label={messages.decrease} className={stepButton}>
                <KitIcon name="decrement" className="[&_svg]:size-4!" />
              </NumberFieldPrimitive.Decrement>
            )}
            {/* Prefixo e sufixo ficam junto do número, entre os passos. */}
            <div
              className={cn(
                "flex min-w-0 flex-1 items-stretch",
                !hidden && "border-x border-input",
                // Sem os passos, o prefixo ou o número é o primeiro: no
                // `underlined`, começa no início do fio.
                hidden && "group-data-[variant=underlined]/field-box:[&>:first-child]:pl-0",
              )}
            >
              {config.prefix && (
                <FieldAffix id={prefixId(id)} side="prefix" className={classNames?.prefix}>
                  {config.prefix}
                </FieldAffix>
              )}
              <NumberFieldPrimitive.Input
                {...fieldControlAttrs(config.loading)}
                {...inputProps}
                onBlur={onBlur}
                aria-required={required || undefined}
                placeholder={config.placeholder}
                aria-invalid={!!error || undefined}
                aria-describedby={describedBy(id, { ...config, error })}
                className={cn(
                  "min-w-0 flex-1 bg-transparent px-2.5 text-base tabular-nums outline-none md:text-body",
                  hidden ? "text-start" : "text-center",
                  classNames?.control,
                )}
              />
              {config.suffix && (
                <FieldAffix id={suffixId(id)} side="suffix" className={classNames?.suffix}>
                  {config.suffix}
                </FieldAffix>
              )}
            </div>
            {!hidden && (
              <NumberFieldPrimitive.Increment aria-label={messages.increase} className={stepButton}>
                <KitIcon name="increment" className="[&_svg]:size-4!" />
              </NumberFieldPrimitive.Increment>
            )}
          </NumberFieldPrimitive.Group>
        </FieldBox>
      </NumberFieldPrimitive.Root>
    </FieldFrame>
  );
}

/** Props do `NumberField`: a config do tipo `number` mais o contrato de valor (number ou null). */
export type NumberFieldProps = ConventionalProps<NumberFieldConfig, number | null>;

/**
 * Número fora do `FormBuilder`, com os botões e o teclado do campo `number`. O valor é `number` (`null` quando vazio); controlado com `value`, não controlado com `defaultValue`.
 *
 * @example <NumberField label="Quantidade" min={1} max={99} defaultValue={3} />
 */
export function NumberField(props: NumberFieldProps): ReactElement {
  return (
    <NumberFieldRenderer
      {...useConventionalField<NumberFieldConfig, number | null>("number", props, null)}
    />
  );
}
