// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/toggle.tsx`, gerada
// pelo `make primitives:sync`; não se edita). Ajuste por classe: o contorno de
// foco rente, no `Toggle` e no `toggleVariants` (o `ToggleGroup` pinta os
// itens com ele).
import { cn } from "../lib/utils";
import { withClasses } from "../lib/with-classes";
import {
  Toggle as ShadcnToggle,
  toggleVariants as shadcnToggleVariants,
} from "../vendor/shadcn/toggle";

const focusClass = "focus-visible:focus-outline-flush";

/**
 * Primitivo: botão que fica pressionado ou solto (`aria-pressed`) do Base UI,
 * como negrito num editor. O kit não tem componente equivalente: use o
 * primitivo direto (com o `ButtonGroup` para um grupo).
 */
export const Toggle = withClasses(ShadcnToggle, focusClass);

/**
 * As classes do `Toggle` (o `cva` da cópia), com o contorno de foco do kit
 * antes do `className` de quem usa.
 */
export function toggleVariants({
  class: classProp,
  className,
  ...variants
}: Parameters<typeof shadcnToggleVariants>[0] = {}): string {
  return shadcnToggleVariants({ ...variants, className: cn(focusClass, classProp, className) });
}
