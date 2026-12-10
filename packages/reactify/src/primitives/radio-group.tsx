"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { cn } from "../lib/utils";

/**
 * Primitivo: grupo de opções exclusivas do Base UI (`RadioGroupItem`). Num
 * formulário, prefira o campo `radio` do FormBuilder
 * (`components/form/fields/radio-field`); use o primitivo fora de
 * formulário.
 */
function RadioGroup({ className, ...props }: RadioGroupPrimitive.Props) {
  return (
    <RadioGroupPrimitive
      data-slot="radio-group"
      className={cn("grid w-full gap-3", className)}
      {...props}
    />
  );
}

/**
 * O visual do item de radio: a bolinha, marcada por `data-checked`. Sai daqui
 * para o radio que não cabe num `RadioGroup` (o da seleção única da
 * `DataTable`, um por `<tr>`) desenhar igual, com `radioIndicatorClassName` e
 * `radioDotClassName` no miolo marcado.
 */
const radioItemClassName =
  "group/radio-group-item peer relative flex transition-colors aspect-square size-4 shrink-0 rounded-full border border-input outline-none group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary";

/** O miolo do radio marcado: ocupa a caixa interna (dentro da borda), com o ponto no centro geométrico… */
const radioIndicatorClassName = "motion-indicator flex size-full items-center justify-center";
/** …e o ponto dentro dela. */
const radioDotClassName =
  "absolute top-1/2 left-1/2 size-2 -translate-x-1/2 -translate-y-1/2 rounded-full bg-primary-foreground";

function RadioGroupItem({ className, ...props }: RadioPrimitive.Root.Props) {
  return (
    <RadioPrimitive.Root
      data-slot="radio-group-item"
      className={cn(radioItemClassName, className)}
      {...props}
    >
      <RadioPrimitive.Indicator
        data-slot="radio-group-indicator"
        className={radioIndicatorClassName}
      >
        <span data-slot="radio-group-dot" className={radioDotClassName} />
      </RadioPrimitive.Indicator>
    </RadioPrimitive.Root>
  );
}

export {
  RadioGroup,
  RadioGroupItem,
  radioItemClassName,
  radioIndicatorClassName,
  radioDotClassName,
};
