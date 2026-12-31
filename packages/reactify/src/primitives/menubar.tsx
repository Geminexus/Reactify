// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/menubar.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Remontados aqui (degrau
// 3 da escada, `remounted` no registro): o `Menubar` (a barra sem moldura,
// com o vão do kit), o `MenubarTrigger` (papel de texto e altura de toque do
// kit, sem o `text-sm` da cópia) e o `MenubarContent` (o conteúdo do menu
// suspenso do kit, com o `motion-pop`, sem as classes de animação da cópia).
// Os itens, o grupo, o rótulo, o separador, o atalho e o submenu são os do
// menu suspenso do kit (`./dropdown-menu`), com a mesma aparência. O
// `make primitives:check` avisa quando o shadcn mexe neste arquivo: confira
// a remontagem.
import * as React from "react";
import { Menubar as MenubarPrimitive } from "@base-ui/react/menubar";

import { cn } from "../lib/utils";
import { DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";

/**
 * Primitivo: a barra de menus do Base UI (`role="menubar"`). Cada menu é um
 * `MenubarMenu` com `MenubarTrigger` e `MenubarContent`; os itens são os do
 * menu suspenso (`DropdownMenuItem`, `DropdownMenuSub`…). Para a barra de
 * menus de um app descrita por dados, prefira o `Menubar` de
 * `components/navigation/menubar`, que recebe os menus e as ações por config.
 */
function Menubar({ className, ...props }: MenubarPrimitive.Props) {
  return (
    <MenubarPrimitive
      data-slot="menubar"
      className={cn("flex items-center gap-1", className)}
      {...props}
    />
  );
}

/** O botão de um menu da barra: abre o menu e recebe as setas da barra. */
function MenubarTrigger({ className, ...props }: React.ComponentProps<typeof DropdownMenuTrigger>) {
  return (
    <DropdownMenuTrigger
      data-slot="menubar-trigger"
      className={cn(
        "flex shrink-0 cursor-default items-center rounded-sm px-2.5 text-ui font-medium whitespace-nowrap outline-hidden select-none",
        "transition-[background-color,color] duration-(--duration-fast) ease-enter",
        "hover:bg-accent focus-visible:focus-outline data-popup-open:bg-accent",
        "data-disabled:cursor-not-allowed data-disabled:opacity-55",
        className,
      )}
      {...props}
    />
  );
}

/** A caixa de um menu da barra: a do menu suspenso do kit, alinhada ao início do botão. */
function MenubarContent({
  align = "start",
  sideOffset = 6,
  ...props
}: React.ComponentProps<typeof DropdownMenuContent>) {
  return (
    <DropdownMenuContent
      data-slot="menubar-content"
      align={align}
      sideOffset={sideOffset}
      {...props}
    />
  );
}

export { Menubar, MenubarContent, MenubarTrigger };

export { MenubarMenu } from "../vendor/shadcn/menubar";
