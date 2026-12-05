import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";
import type { VariantProps } from "class-variance-authority";
import { cn } from "../lib/utils";
import { toggleVariants } from "./toggle";

/**
 * Primitivo: grupo de botões de alternância do Base UI (`role="group"`), com
 * uma parada de Tab e as setas entre os itens. Sem `multiple`, marcar um item
 * desmarca o outro. O kit tem as peças prontas sobre ele: `ButtonToggle` e
 * `ChipGroup`; use o primitivo só para um desenho que elas não cobrem.
 */
function ToggleGroup({ className, ...props }: ToggleGroupPrimitive.Props) {
  return (
    <ToggleGroupPrimitive
      data-slot="toggle-group"
      className={cn(
        "group/toggle-group flex w-fit items-center gap-1 data-[orientation=vertical]:flex-col",
        className,
      )}
      {...props}
    />
  );
}

/** Primitivo: um item do `ToggleGroup`, com o `value` que entra na lista do grupo. */
function ToggleGroupItem({
  className,
  variant = "default",
  size = "default",
  ...props
}: TogglePrimitive.Props & VariantProps<typeof toggleVariants>) {
  return (
    <TogglePrimitive
      data-slot="toggle-group-item"
      className={cn(toggleVariants({ variant, size, className }))}
      {...props}
    />
  );
}

export { ToggleGroup, ToggleGroupItem };
