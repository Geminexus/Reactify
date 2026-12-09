"use client";

// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/tooltip.tsx`,
// gerada pelo `make primitives:sync`; não se edita). O `TooltipContent` é
// remontado aqui (degrau 3 da escada, `remounted` no registro): o
// `PortalScope` em volta do posicionador, o movimento do kit (`motion-pop`),
// os raios de token e a seta com classe própria em `classNames`. O
// `make primitives:check` avisa quando o shadcn mexe neste arquivo: confira
// a remontagem.
import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";

import type { ClassNames } from "../lib/customization";
import { cn } from "../lib/utils";
import { PortalScope } from "../lib/responsive-scope";
import { WithCollisionPadding } from "../lib/with-collision-padding";
import { Tooltip as ShadcnTooltip } from "../vendor/shadcn/tooltip";

/**
 * Primitivo: tooltip do Base UI por partes (`TooltipTrigger`,
 * `TooltipContent`, `TooltipProvider`). Prefira o `Tooltip` de
 * `components/overlay/tooltip`, e o `TruncatedText` para texto cortado; use
 * o primitivo quando precisar das partes uma a uma.
 */
export const Tooltip = ShadcnTooltip;

/** O elemento interno do `TooltipContent` que aceita classe em `classNames`: a seta. */
export const tooltipContentParts = ["arrow"] as const;
export type TooltipContentPart = (typeof tooltipContentParts)[number];

function TooltipContent({
  className,
  classNames,
  side = "top",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  children,
  collisionPadding,
  ...props
}: TooltipPrimitive.Popup.Props & {
  /** Classes de elemento interno que não é parte exportada (`tooltipContentParts`): a seta. */
  classNames?: ClassNames<TooltipContentPart>;
} & Pick<
    TooltipPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "collisionPadding"
  >) {
  return (
    <TooltipPrimitive.Portal>
      <PortalScope>
        <WithCollisionPadding value={collisionPadding}>
          {(padding) => (
            <TooltipPrimitive.Positioner
              collisionPadding={padding}
              align={align}
              alignOffset={alignOffset}
              side={side}
              sideOffset={sideOffset}
              className="isolate z-50"
            >
              <TooltipPrimitive.Popup
                data-slot="tooltip-content"
                className={cn(
                  "motion-pop z-50 inline-flex w-fit max-w-xs items-center gap-1.5 rounded-lg bg-foreground px-3 py-1.5 text-xs text-background has-data-[slot=kbd]:pr-1.5 **:data-[slot=kbd]:relative **:data-[slot=kbd]:isolate **:data-[slot=kbd]:z-50 **:data-[slot=kbd]:rounded-xs",
                  className,
                )}
                {...props}
              >
                {children}
                <TooltipPrimitive.Arrow
                  data-slot="tooltip-arrow"
                  className={cn(
                    "z-50 size-2.5 translate-y-[calc(-50%-2px)] rotate-45 rounded-[calc(var(--radius-xs)/3)] bg-foreground fill-foreground data-[side=bottom]:top-1 data-[side=inline-end]:top-1/2! data-[side=inline-end]:-left-1 data-[side=inline-end]:-translate-y-1/2 data-[side=inline-start]:top-1/2! data-[side=inline-start]:-right-1 data-[side=inline-start]:-translate-y-1/2 data-[side=left]:top-1/2! data-[side=left]:-right-1 data-[side=left]:-translate-y-1/2 data-[side=right]:top-1/2! data-[side=right]:-left-1 data-[side=right]:-translate-y-1/2 data-[side=top]:-bottom-2.5",
                    classNames?.arrow,
                  )}
                />
              </TooltipPrimitive.Popup>
            </TooltipPrimitive.Positioner>
          )}
        </WithCollisionPadding>
      </PortalScope>
    </TooltipPrimitive.Portal>
  );
}

export { TooltipContent };

export { TooltipProvider, TooltipTrigger } from "../vendor/shadcn/tooltip";
