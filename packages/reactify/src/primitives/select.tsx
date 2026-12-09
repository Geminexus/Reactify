"use client";

// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/select.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Remontados aqui (degrau
// 3 da escada, `remounted` no registro): o `SelectTrigger` (ícone `dropdown`
// do kit, raio `rounded-sm` e o contorno de foco do kit), o `SelectContent`
// (`PortalScope` em volta do posicionador, movimento `motion-pop`, raio
// `rounded-lg`), o `SelectItem` (ícone `check` do kit) e os botões de rolagem
// (ícones `scrollUp` e `scrollDown`). O `make primitives:check` avisa quando
// o shadcn mexe neste arquivo: confira a remontagem.
import * as React from "react";
import { Select as SelectPrimitive } from "@base-ui/react/select";

import { cn } from "../lib/utils";
import { useKit } from "../lib/kit-provider";
import { PortalScope } from "../lib/responsive-scope";
import { WithCollisionPadding } from "../lib/with-collision-padding";
import { Select as ShadcnSelect } from "../vendor/shadcn/select";

/**
 * Primitivo: select do Base UI (`SelectTrigger`, `SelectValue`,
 * `SelectContent`, `SelectItem`, `SelectGroup`); a seta e o visto são os
 * ícones `dropdown` e `check` dos `icons` do kit. Num formulário, prefira o
 * campo `select` do FormBuilder (`components/form/fields/select-field`); use
 * o primitivo fora de formulário (itens por página, ordenação).
 */
export const Select = ShadcnSelect;

function SelectTrigger({
  className,
  size = "default",
  children,
  ...props
}: SelectPrimitive.Trigger.Props & {
  size?: "sm" | "default";
}) {
  const { icons } = useKit();
  return (
    <SelectPrimitive.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={cn(
        "flex w-fit items-center justify-between gap-1.5 rounded-sm border border-input bg-transparent py-2 pr-2 pl-2.5 text-sm whitespace-nowrap shadow-xs transition-[color,box-shadow] outline-none focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50 focus-visible:focus-outline-flush disabled:cursor-not-allowed disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-3 aria-invalid:ring-destructive/20 data-placeholder:text-muted-foreground data-[size=default]:h-9 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 dark:bg-input/30 dark:hover:bg-input/50 dark:aria-invalid:border-destructive/50 dark:aria-invalid:ring-destructive/40 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <SelectPrimitive.Icon className="pointer-events-none inline-flex shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-4!">
        {icons.dropdown}
      </SelectPrimitive.Icon>
    </SelectPrimitive.Trigger>
  );
}

function SelectContent({
  className,
  children,
  side = "bottom",
  sideOffset = 4,
  align = "center",
  alignOffset = 0,
  alignItemWithTrigger = true,
  collisionPadding,
  ...props
}: SelectPrimitive.Popup.Props &
  Pick<
    SelectPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "alignItemWithTrigger" | "collisionPadding"
  >) {
  return (
    <SelectPrimitive.Portal>
      <PortalScope>
        <WithCollisionPadding value={collisionPadding}>
          {(padding) => (
            <SelectPrimitive.Positioner
              collisionPadding={padding}
              side={side}
              sideOffset={sideOffset}
              align={align}
              alignOffset={alignOffset}
              alignItemWithTrigger={alignItemWithTrigger}
              className="isolate z-50"
            >
              <SelectPrimitive.Popup
                data-slot="select-content"
                data-align-trigger={alignItemWithTrigger}
                className={cn(
                  "motion-pop relative isolate z-50 max-h-(--available-height) w-(--anchor-width) min-w-36 overflow-x-hidden overflow-y-auto rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10",
                  className,
                )}
                {...props}
              >
                <SelectScrollUpButton />
                <SelectPrimitive.List>{children}</SelectPrimitive.List>
                <SelectScrollDownButton />
              </SelectPrimitive.Popup>
            </SelectPrimitive.Positioner>
          )}
        </WithCollisionPadding>
      </PortalScope>
    </SelectPrimitive.Portal>
  );
}

function SelectItem({ className, children, ...props }: SelectPrimitive.Item.Props) {
  const { icons } = useKit();
  return (
    <SelectPrimitive.Item
      data-slot="select-item"
      className={cn(
        "relative flex w-full cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 *:[span]:last:flex *:[span]:last:items-center *:[span]:last:gap-2",
        className,
      )}
      {...props}
    >
      <SelectPrimitive.ItemText className="flex flex-1 shrink-0 gap-2 whitespace-nowrap">
        {children}
      </SelectPrimitive.ItemText>
      <SelectPrimitive.ItemIndicator
        render={
          <span className="pointer-events-none absolute right-2 flex size-4 items-center justify-center" />
        }
      >
        {icons.check}
      </SelectPrimitive.ItemIndicator>
    </SelectPrimitive.Item>
  );
}

function SelectScrollUpButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollUpArrow>) {
  const { icons } = useKit();
  return (
    <SelectPrimitive.ScrollUpArrow
      data-slot="select-scroll-up-button"
      className={cn(
        "top-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {icons.scrollUp}
    </SelectPrimitive.ScrollUpArrow>
  );
}

function SelectScrollDownButton({
  className,
  ...props
}: React.ComponentProps<typeof SelectPrimitive.ScrollDownArrow>) {
  const { icons } = useKit();
  return (
    <SelectPrimitive.ScrollDownArrow
      data-slot="select-scroll-down-button"
      className={cn(
        "bottom-0 z-10 flex w-full cursor-default items-center justify-center bg-popover py-1 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {icons.scrollDown}
    </SelectPrimitive.ScrollDownArrow>
  );
}

export { SelectContent, SelectItem, SelectScrollDownButton, SelectScrollUpButton, SelectTrigger };

export { SelectGroup, SelectLabel, SelectSeparator, SelectValue } from "../vendor/shadcn/select";
