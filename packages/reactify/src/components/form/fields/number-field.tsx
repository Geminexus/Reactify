import type { Ref } from "react";
import { NumberField as NumberFieldPrimitive } from "@base-ui/react/number-field";
import { MinusIcon, PlusIcon } from "lucide-react";

import type { FieldConfig, FieldRendererProps } from "../field-types";
import { describedBy, FieldBox, fieldBoxStyle, fieldControlAttr, FieldFrame } from "./field-frame";
import { useKit } from "../../../lib/kit-provider";

type NumberConfig = Extract<FieldConfig, { type: "number" }>;

// Os passos têm a altura da moldura (acompanham a densidade) e encostam no
// fio. Hover em `muted`; no `filled`, cujo fundo já é `muted`, em `accent`.
const stepButton =
  "flex w-11 shrink-0 items-center justify-center self-stretch text-muted-foreground outline-none hover:bg-muted hover:text-foreground focus-visible:bg-muted group-data-[variant=filled]/field-box:hover:bg-accent group-data-[variant=filled]/field-box:focus-visible:bg-accent data-disabled:opacity-50 md:w-9";

/**
 * Número sobre o `NumberField` do Base UI (setas, teclado, roda e formato
 * pt-BR vêm da lib). Vazio vai ao formulário como `undefined`, para o
 * `optional()` do schema valer.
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
  const { messages } = useKit();
  return (
    <FieldFrame id={id} label={config.label} help={config.help} error={error}>
      <NumberFieldPrimitive.Root
        id={id}
        name={config.name}
        value={typeof value === "number" ? value : null}
        onValueChange={(next) => onChange(next ?? undefined)}
        min={config.min}
        max={config.max}
        step={config.step}
        locale="pt-BR"
        inputRef={inputRef as Ref<HTMLInputElement>}
      >
        <FieldBox {...fieldBoxStyle(config)} className="overflow-hidden">
          <NumberFieldPrimitive.Group className="flex flex-1 items-stretch">
            <NumberFieldPrimitive.Decrement aria-label={messages.decrease} className={stepButton}>
              <MinusIcon className="size-4" aria-hidden />
            </NumberFieldPrimitive.Decrement>
            <NumberFieldPrimitive.Input
              {...fieldControlAttr}
              onBlur={onBlur}
              placeholder={config.placeholder}
              aria-invalid={!!error || undefined}
              aria-describedby={describedBy(id, config.help, error)}
              className="min-w-0 flex-1 border-x border-input bg-transparent px-2.5 text-center text-body tabular-nums outline-none"
            />
            <NumberFieldPrimitive.Increment aria-label={messages.increase} className={stepButton}>
              <PlusIcon className="size-4" aria-hidden />
            </NumberFieldPrimitive.Increment>
          </NumberFieldPrimitive.Group>
        </FieldBox>
      </NumberFieldPrimitive.Root>
    </FieldFrame>
  );
}
