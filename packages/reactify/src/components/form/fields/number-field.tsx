import type { Ref } from "react";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import {
  describedBy,
  FieldAffix,
  FieldBox,
  fieldBoxStyle,
  fieldControlAttrs,
  FieldFrame,
  prefixId,
  suffixId,
} from "./field-frame";
import { useKit } from "../../../lib/kit-provider";
import { KitIcon } from "../../../lib/kit-icon";

type NumberConfig = Extract<FieldConfig, { type: "number" }>;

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
 */
export function NumberField({
  config,
  id,
  value,
  onChange,
  onBlur,
  inputRef,
  error,
}: FieldRendererProps<NumberConfig>) {
  const { messages, locale } = useKit();
  const number = typeof value === "number" ? value : null;
  return (
    <FieldFrame id={id} label={config.label} hint={config.hint} error={error}>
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
        readOnly={config.readonly}
        inputRef={inputRef as Ref<HTMLInputElement>}
      >
        <FieldBox
          {...fieldBoxStyle(config)}
          readonly={config.readonly}
          onClear={
            config.clearable && !config.readonly && number !== null
              ? () => onChange(undefined)
              : undefined
          }
          className="overflow-hidden"
        >
          <NumberFieldPrimitive.Group className="flex flex-1 items-stretch">
            <NumberFieldPrimitive.Decrement aria-label={messages.decrease} className={stepButton}>
              <KitIcon name="decrement" className="[&_svg]:size-4!" />
            </NumberFieldPrimitive.Decrement>
            {/* Prefixo e sufixo ficam junto do número, entre os passos. */}
            <div className="flex min-w-0 flex-1 items-stretch border-x border-input">
              {config.prefix && (
                <FieldAffix id={prefixId(id)} side="prefix">
                  {config.prefix}
                </FieldAffix>
              )}
              <NumberFieldPrimitive.Input
                {...fieldControlAttrs(config.loading)}
                onBlur={onBlur}
                placeholder={config.placeholder}
                aria-invalid={!!error || undefined}
                aria-describedby={describedBy(id, { ...config, error })}
                className="min-w-0 flex-1 bg-transparent px-2.5 text-center text-base tabular-nums outline-none md:text-body"
              />
              {config.suffix && (
                <FieldAffix id={suffixId(id)} side="suffix">
                  {config.suffix}
                </FieldAffix>
              )}
            </div>
            <NumberFieldPrimitive.Increment aria-label={messages.increase} className={stepButton}>
              <KitIcon name="increment" className="[&_svg]:size-4!" />
            </NumberFieldPrimitive.Increment>
          </NumberFieldPrimitive.Group>
        </FieldBox>
      </NumberFieldPrimitive.Root>
    </FieldFrame>
  );
}
