"use client";

// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/popover.tsx`,
// gerada pelo `make primitives:sync`; não se edita). O `PopoverContent` é
// remontado aqui (degrau 3 da escada, `remounted` no registro): o
// `PortalScope` em volta do posicionador, o `anchor` repassado, o movimento
// do kit (`motion-pop`) e o raio `rounded-lg`. O `PopoverClose` é parte do
// kit, sem par na cópia. O `make primitives:check` avisa quando o shadcn
// mexe neste arquivo: confira a remontagem.
import { Popover as PopoverPrimitive } from "@base-ui/react/popover";

import { cn } from "../lib/utils";
import { PortalScope } from "../lib/responsive-scope";
import { WithCollisionPadding } from "../lib/with-collision-padding";
import { Popover as ShadcnPopover } from "../vendor/shadcn/popover";

/**
 * Primitivo: popover do Base UI (`PopoverTrigger`, `PopoverContent`,
 * `PopoverHeader`, `PopoverTitle`, `PopoverDescription`, `PopoverClose`).
 * O `PopoverContent` repassa `sideOffset` (padrão 4px). Prefira o
 * `Popover` de `components/overlay/popover`; use o primitivo quando precisar
 * das partes do Base UI (posição, foco, `render`) uma a uma.
 */
export const Popover = ShadcnPopover;

function PopoverContent({
  className,
  align = "center",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  anchor,
  collisionPadding,
  ...props
}: PopoverPrimitive.Popup.Props &
  Pick<
    PopoverPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "anchor" | "collisionPadding"
  >) {
  return (
    <PopoverPrimitive.Portal>
      <PortalScope>
        <WithCollisionPadding value={collisionPadding}>
          {(padding) => (
            <PopoverPrimitive.Positioner
              collisionPadding={padding}
              anchor={anchor}
              align={align}
              alignOffset={alignOffset}
              side={side}
              sideOffset={sideOffset}
              className="isolate z-50"
            >
              <PopoverPrimitive.Popup
                data-slot="popover-content"
                className={cn(
                  "motion-pop z-50 flex w-72 flex-col gap-4 rounded-lg bg-popover p-4 text-sm text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden",
                  className,
                )}
                {...props}
              />
            </PopoverPrimitive.Positioner>
          )}
        </WithCollisionPadding>
      </PortalScope>
    </PopoverPrimitive.Portal>
  );
}

/** Fecha o popover ao clicar; com `render`, vira o botão do conteúdo (`render={<Button />}`). */
function PopoverClose({ ...props }: PopoverPrimitive.Close.Props) {
  return <PopoverPrimitive.Close data-slot="popover-close" {...props} />;
}

export { PopoverClose, PopoverContent };

export {
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "../vendor/shadcn/popover";
