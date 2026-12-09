// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/dropdown-menu.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Remontados aqui (degrau
// 3 da escada, `remounted` no registro): o `DropdownMenuPortal` e o
// `DropdownMenuContent` (`PortalScope` em volta do conteúdo; no conteúdo,
// também o movimento `motion-pop` e o raio `rounded-lg`), o
// `DropdownMenuSubTrigger` (ícone `submenu` do kit), o
// `DropdownMenuSubContent` (sobre o conteúdo daqui, com as classes do kit) e
// os itens de caixa e de rádio (ícone `check`). O `DropdownMenuLinkItem` é
// parte do kit, sem par na cópia, com a classe do `DropdownMenuItem` dela
// repetida (a cópia não a exporta); também entra em `remounted`, e o
// `dropdown-menu.test.tsx` reprova a divergência. O `make primitives:check`
// avisa quando o shadcn mexe neste arquivo: confira a remontagem.
import * as React from "react";
import { Menu as MenuPrimitive } from "@base-ui/react/menu";

import { cn } from "../lib/utils";
import { KitIcon } from "../lib/kit-icon";
import { useKit } from "../lib/kit-provider";
import { PortalScope } from "../lib/responsive-scope";
import { WithCollisionPadding } from "../lib/with-collision-padding";
import { DropdownMenu as ShadcnDropdownMenu } from "../vendor/shadcn/dropdown-menu";

/**
 * Primitivo: menu suspenso do Base UI (`DropdownMenuTrigger`,
 * `DropdownMenuContent`, itens, grupos, submenus, itens de caixa e de rádio).
 * Para as ações de um registro, prefira o `ActionMenu`
 * (`components/actions/action-menu`), que recebe as ações por config, põe a
 * destrutiva no fim e mostra o motivo de desabilitado; use o primitivo para
 * menus de escolha (caixas, rádios, submenus).
 */
export const DropdownMenu = ShadcnDropdownMenu;

function DropdownMenuPortal({ children, ...props }: MenuPrimitive.Portal.Props) {
  return (
    <MenuPrimitive.Portal data-slot="dropdown-menu-portal" {...props}>
      <PortalScope>{children}</PortalScope>
    </MenuPrimitive.Portal>
  );
}

function DropdownMenuContent({
  align = "start",
  alignOffset = 0,
  side = "bottom",
  sideOffset = 4,
  className,
  collisionPadding,
  ...props
}: MenuPrimitive.Popup.Props &
  Pick<
    MenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "collisionPadding"
  >) {
  return (
    <MenuPrimitive.Portal>
      <PortalScope>
        <WithCollisionPadding value={collisionPadding}>
          {(padding) => (
            <MenuPrimitive.Positioner
              collisionPadding={padding}
              className="isolate z-50 outline-none"
              align={align}
              alignOffset={alignOffset}
              side={side}
              sideOffset={sideOffset}
            >
              <MenuPrimitive.Popup
                data-slot="dropdown-menu-content"
                className={cn(
                  "motion-pop z-50 max-h-(--available-height) w-(--anchor-width) min-w-32 overflow-x-hidden overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none data-closed:overflow-hidden",
                  className,
                )}
                {...props}
              />
            </MenuPrimitive.Positioner>
          )}
        </WithCollisionPadding>
      </PortalScope>
    </MenuPrimitive.Portal>
  );
}

// As mesmas classes do `DropdownMenuItem` da cópia: o item que navega tem a
// aparência do item comum. O `dropdown-menu.test.tsx` compara as duas.
const dropdownMenuItemClass =
  "group/dropdown-menu-item relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-8 data-[variant=destructive]:text-destructive data-[variant=destructive]:focus:bg-destructive/10 data-[variant=destructive]:focus:text-destructive dark:data-[variant=destructive]:focus:bg-destructive/20 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 data-[variant=destructive]:*:[svg]:text-destructive";

/** Item que navega: um `<a>` no menu, com a mesma aparência do item. */
function DropdownMenuLinkItem({
  className,
  inset,
  variant = "default",
  ...props
}: MenuPrimitive.LinkItem.Props & {
  inset?: boolean;
  variant?: "default" | "destructive";
}) {
  return (
    <MenuPrimitive.LinkItem
      data-slot="dropdown-menu-item"
      data-inset={inset}
      data-variant={variant}
      className={cn(dropdownMenuItemClass, className)}
      {...props}
    />
  );
}

function DropdownMenuSubTrigger({
  className,
  inset,
  children,
  ...props
}: MenuPrimitive.SubmenuTrigger.Props & {
  inset?: boolean;
}) {
  return (
    <MenuPrimitive.SubmenuTrigger
      data-slot="dropdown-menu-sub-trigger"
      data-inset={inset}
      className={cn(
        "flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground not-data-[variant=destructive]:focus:**:text-accent-foreground data-inset:pl-8 data-popup-open:bg-accent data-popup-open:text-accent-foreground data-open:bg-accent data-open:text-accent-foreground [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      {children}
      <KitIcon name="submenu" className="ml-auto" />
    </MenuPrimitive.SubmenuTrigger>
  );
}

function DropdownMenuSubContent({
  align = "start",
  alignOffset = -3,
  side = "right",
  sideOffset = 0,
  className,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="dropdown-menu-sub-content"
      className={cn(
        "w-auto min-w-24 rounded-lg bg-popover p-1 text-popover-foreground shadow-lg ring-1 ring-foreground/10",
        className,
      )}
      align={align}
      alignOffset={alignOffset}
      side={side}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

function DropdownMenuCheckboxItem({
  className,
  children,
  checked,
  inset,
  ...props
}: MenuPrimitive.CheckboxItem.Props & {
  inset?: boolean;
}) {
  const { icons } = useKit();
  return (
    <MenuPrimitive.CheckboxItem
      data-slot="dropdown-menu-checkbox-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground data-inset:pl-8 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      checked={checked}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-checkbox-item-indicator"
      >
        <MenuPrimitive.CheckboxItemIndicator>{icons.check}</MenuPrimitive.CheckboxItemIndicator>
      </span>
      {children}
    </MenuPrimitive.CheckboxItem>
  );
}

function DropdownMenuRadioItem({
  className,
  children,
  inset,
  ...props
}: MenuPrimitive.RadioItem.Props & {
  inset?: boolean;
}) {
  const { icons } = useKit();
  return (
    <MenuPrimitive.RadioItem
      data-slot="dropdown-menu-radio-item"
      data-inset={inset}
      className={cn(
        "relative flex cursor-default items-center gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm outline-hidden select-none focus:bg-accent focus:text-accent-foreground focus:**:text-accent-foreground data-inset:pl-8 data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    >
      <span
        className="pointer-events-none absolute right-2 flex items-center justify-center"
        data-slot="dropdown-menu-radio-item-indicator"
      >
        <MenuPrimitive.RadioItemIndicator>{icons.check}</MenuPrimitive.RadioItemIndicator>
      </span>
      {children}
    </MenuPrimitive.RadioItem>
  );
}

export {
  DropdownMenuCheckboxItem,
  DropdownMenuContent,
  DropdownMenuLinkItem,
  DropdownMenuPortal,
  DropdownMenuRadioItem,
  DropdownMenuSubContent,
  DropdownMenuSubTrigger,
};

export {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuRadioGroup,
  DropdownMenuSeparator,
  DropdownMenuShortcut,
  DropdownMenuSub,
  DropdownMenuTrigger,
} from "../vendor/shadcn/dropdown-menu";
