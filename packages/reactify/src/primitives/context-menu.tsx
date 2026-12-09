// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/context-menu.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Remontados aqui (degrau
// 3 da escada, `remounted` no registro): o `ContextMenuTrigger` (sem o
// `select-none` da cópia), o `ContextMenuContent` (`PortalScope` em volta do
// posicionador, os padrões de posição do Base UI, movimento `motion-pop` e
// raio `rounded-lg`) e os itens, o grupo, o rótulo e o separador, que são os
// do menu suspenso do kit (`./dropdown-menu`), com a mesma aparência. O
// `ContextMenuLinkItem` é parte do kit, sem par na cópia. O
// `make primitives:check` avisa quando o shadcn mexe neste arquivo: confira
// a remontagem.
import * as React from "react";
import { ContextMenu as ContextMenuPrimitive } from "@base-ui/react/context-menu";

import { cn } from "../lib/utils";
import { PortalScope } from "../lib/responsive-scope";
import { WithCollisionPadding } from "../lib/with-collision-padding";
import { ContextMenu as ShadcnContextMenu } from "../vendor/shadcn/context-menu";
import {
  DropdownMenuGroup,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuLinkItem,
  DropdownMenuSeparator,
} from "./dropdown-menu";

/**
 * Primitivo: menu de contexto do Base UI, aberto pelo clique direito ou pelo
 * toque longo numa área (`ContextMenuTrigger`). Os itens, grupos e o
 * separador são os do menu suspenso, com a mesma aparência. Para as ações de
 * um registro, prefira o `ContextMenu` de `components/actions/context-menu`,
 * que recebe as ações por config e põe a destrutiva no fim.
 */
export const ContextMenu = ShadcnContextMenu;

function ContextMenuTrigger({ ...props }: ContextMenuPrimitive.Trigger.Props) {
  return <ContextMenuPrimitive.Trigger data-slot="context-menu-trigger" {...props} />;
}

/**
 * A caixa do menu, posicionada pelo Base UI no ponto do clique. `side`,
 * `sideOffset`, `align` e `alignOffset` ajustam a posição; sem eles, valem os
 * padrões do Base UI para o menu de contexto.
 */
function ContextMenuContent({
  align,
  alignOffset,
  side,
  sideOffset,
  className,
  collisionPadding,
  ...props
}: ContextMenuPrimitive.Popup.Props &
  Pick<
    ContextMenuPrimitive.Positioner.Props,
    "align" | "alignOffset" | "side" | "sideOffset" | "collisionPadding"
  >) {
  return (
    <ContextMenuPrimitive.Portal>
      <PortalScope>
        <WithCollisionPadding value={collisionPadding}>
          {(padding) => (
            <ContextMenuPrimitive.Positioner
              collisionPadding={padding}
              className="isolate z-50 outline-none"
              align={align}
              alignOffset={alignOffset}
              side={side}
              sideOffset={sideOffset}
            >
              <ContextMenuPrimitive.Popup
                data-slot="context-menu-content"
                className={cn(
                  "motion-pop z-50 max-h-(--available-height) min-w-32 overflow-x-hidden overflow-y-auto rounded-lg bg-popover p-1 text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-none data-closed:overflow-hidden",
                  className,
                )}
                {...props}
              />
            </ContextMenuPrimitive.Positioner>
          )}
        </WithCollisionPadding>
      </PortalScope>
    </ContextMenuPrimitive.Portal>
  );
}

function ContextMenuItem(props: React.ComponentProps<typeof DropdownMenuItem>) {
  return <DropdownMenuItem data-slot="context-menu-item" {...props} />;
}

function ContextMenuLinkItem(props: React.ComponentProps<typeof DropdownMenuLinkItem>) {
  return <DropdownMenuLinkItem data-slot="context-menu-item" {...props} />;
}

function ContextMenuGroup(props: React.ComponentProps<typeof DropdownMenuGroup>) {
  return <DropdownMenuGroup data-slot="context-menu-group" {...props} />;
}

function ContextMenuLabel(props: React.ComponentProps<typeof DropdownMenuLabel>) {
  return <DropdownMenuLabel data-slot="context-menu-label" {...props} />;
}

function ContextMenuSeparator(props: React.ComponentProps<typeof DropdownMenuSeparator>) {
  return <DropdownMenuSeparator data-slot="context-menu-separator" {...props} />;
}

export {
  ContextMenuTrigger,
  ContextMenuContent,
  ContextMenuItem,
  ContextMenuLinkItem,
  ContextMenuGroup,
  ContextMenuLabel,
  ContextMenuSeparator,
};
