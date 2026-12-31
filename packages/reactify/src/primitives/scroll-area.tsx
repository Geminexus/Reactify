// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/scroll-area.tsx`,
// gerada pelo `make primitives:sync`; não se edita). O `ScrollArea` é
// remontado aqui (degrau 3 da escada, `remounted` no registro): o contorno de
// foco do kit fica na viewport, que não recebe `className`. A estrutura e as
// classes são as da cópia, com `focus-visible:focus-outline-flush` no lugar de
// `focus-visible:outline-1`. O `make primitives:check` avisa quando o shadcn
// mexe neste arquivo: confira a remontagem.
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";

import { cn } from "../lib/utils";
import { ScrollBar } from "../vendor/shadcn/scroll-area";

/**
 * Primitivo: área com rolagem e barra fina do Base UI (`ScrollBar`). Para o
 * caso comum (esmaecimento, nome da região, altura máxima), use a peça
 * `ScrollArea` da raiz do kit; o primitivo fica para montar a área à mão.
 */
function ScrollArea({ className, children, ...props }: ScrollAreaPrimitive.Root.Props) {
  return (
    <ScrollAreaPrimitive.Root
      data-slot="scroll-area"
      className={cn("relative", className)}
      {...props}
    >
      <ScrollAreaPrimitive.Viewport
        data-slot="scroll-area-viewport"
        className="size-full rounded-[inherit] transition-[color,box-shadow] outline-none focus-visible:ring-[3px] focus-visible:ring-ring/50 focus-visible:focus-outline-flush"
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      <ScrollBar />
      <ScrollAreaPrimitive.Corner />
    </ScrollAreaPrimitive.Root>
  );
}

export { ScrollArea, ScrollBar };
