"use client";

import { Checkbox as CheckboxPrimitive } from "@base-ui/react/checkbox";
import { cn } from "../lib/utils";
import { useKit } from "../lib/kit-provider";

/**
 * Primitivo: caixa de seleção do Base UI; o visto é o ícone `check` dos
 * `icons` do kit. Num formulário, prefira o campo `checkbox` do FormBuilder
 * (`components/form/fields/checkbox-field`), com rótulo, ajuda e erro; use o
 * primitivo fora de formulário (seleção de linha, filtro).
 *
 * A raiz do Base UI é um `span` (`role="checkbox"`): o desabilitado chega por
 * `data-disabled`, não pela pseudo-classe `:disabled`.
 */
function Checkbox({ className, ...props }: CheckboxPrimitive.Root.Props) {
  const { icons } = useKit();
  return (
    <CheckboxPrimitive.Root
      data-slot="checkbox"
      className={cn(
        "peer relative flex size-4 shrink-0 items-center justify-center rounded-xs border border-input shadow-xs transition-[background-color,border-color,box-shadow] duration-(--duration-fast) ease-enter outline-none group-has-disabled/field:opacity-50 group-has-[:focus-visible]/field-label:ring-0 group-has-[:focus-visible]/field-label:not-data-checked:border-input after:absolute after:-inset-x-3 after:-inset-y-2 focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush data-disabled:cursor-not-allowed data-disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 aria-invalid:aria-checked:border-primary dark:bg-input/30 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 data-checked:border-primary data-checked:bg-primary data-checked:text-primary-foreground group-has-[:focus-visible]/field-label:data-checked:border-primary dark:data-checked:bg-primary",
        className,
      )}
      {...props}
    >
      <CheckboxPrimitive.Indicator
        data-slot="checkbox-indicator"
        className="grid place-content-center text-current transition-[opacity,scale] duration-(--duration-fast) ease-enter data-ending-style:scale-50 data-ending-style:opacity-0 data-ending-style:ease-exit data-starting-style:scale-50 data-starting-style:opacity-0 [&>svg]:size-3.5"
      >
        {icons.check}
      </CheckboxPrimitive.Indicator>
    </CheckboxPrimitive.Root>
  );
}

export { Checkbox };
