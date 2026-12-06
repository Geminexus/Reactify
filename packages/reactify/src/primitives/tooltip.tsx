"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import type { ClassNames } from "../lib/customization";
import { cn } from "../lib/utils";
import { PortalScope } from "../lib/responsive-scope";

function TooltipProvider({ delay = 0, ...props }: TooltipPrimitive.Provider.Props) {
  return <TooltipPrimitive.Provider data-slot="tooltip-provider" delay={delay} {...props} />;
}

/**
 * Primitivo: tooltip do Base UI por partes (`TooltipTrigger`,
 * `TooltipContent`, `TooltipProvider`). Prefira o `Tooltip` de
 * `components/overlay/tooltip`, e o `TruncatedText` para texto cortado; use
 * o primitivo quando precisar das partes uma a uma.
 */
function Tooltip({ ...props }: TooltipPrimitive.Root.Props) {
  return <TooltipPrimitive.Root data-slot="tooltip" {...props} />;
}

function TooltipTrigger({ ...props }: TooltipPrimitive.Trigger.Props) {
  return <TooltipPrimitive.Trigger data-slot="tooltip-trigger" {...props} />;
}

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
  ...props
}: TooltipPrimitive.Popup.Props & {
  /** Classes de elemento interno que não é parte exportada (`tooltipContentParts`): a seta. */
  classNames?: ClassNames<TooltipContentPart>;
} & Pick<TooltipPrimitive.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">) {
  return (
    <TooltipPrimitive.Portal>
      <PortalScope>
        <TooltipPrimitive.Positioner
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
      </PortalScope>
    </TooltipPrimitive.Portal>
  );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider };
