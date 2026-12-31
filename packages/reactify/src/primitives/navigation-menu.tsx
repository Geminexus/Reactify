"use client";

// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/navigation-menu.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Remontados aqui (degrau
// 3 da escada, `remounted` no registro): a raiz (sem as classes de centro da
// cópia, que não cabem numa barra), o gatilho (ícone `expand` do kit e o
// movimento dos tokens), o conteúdo, o posicionador (com o `PortalScope`, o
// painel e a janela dele) e o link. A cópia anima em 350ms com curvas
// próprias; aqui tudo lê `--duration-*` e `--ease-*`. O `make primitives:check`
// avisa quando o shadcn mexe neste arquivo: confira a remontagem.
import { NavigationMenu as NavigationMenuPrimitive } from "@base-ui/react/navigation-menu";

import { KitIcon } from "../lib/kit-icon";
import { PortalScope } from "../lib/responsive-scope";
import { cn } from "../lib/utils";
import {
  NavigationMenuItem as ShadcnNavigationMenuItem,
  NavigationMenuList as ShadcnNavigationMenuList,
} from "../vendor/shadcn/navigation-menu";

/**
 * Primitivo: o menu de navegação do Base UI, o padrão de site em que o item
 * abre um painel de links (`NavigationMenuList`, `NavigationMenuItem`,
 * `NavigationMenuTrigger`, `NavigationMenuContent`, `NavigationMenuLink` e
 * `NavigationMenuPositioner`). Um painel só serve a todos os itens: trocar de
 * item move e redimensiona o painel aberto, sem fechar. Não é `role="menu"`:
 * o gatilho é um botão que expande e o painel traz links comuns.
 *
 * A raiz é um `<nav>` e não desenha o painel sozinha: ponha o
 * `NavigationMenuPositioner` dentro dela, depois da lista. No uso comum,
 * prefira a `AppBar` com um grupo `layout: "panel"` na `nav`, que recebe os
 * itens por dados e marca o ativo pela rota.
 */
function NavigationMenu({ className, ...props }: NavigationMenuPrimitive.Root.Props) {
  return (
    <NavigationMenuPrimitive.Root
      data-slot="navigation-menu"
      className={cn("group/navigation-menu relative", className)}
      {...props}
    />
  );
}

/** A lista dos itens da barra (`<ul>`): Tab para em cada gatilho e as setas andam entre eles. */
export const NavigationMenuList = ShadcnNavigationMenuList;

/** Um item da barra (`<li>`): com gatilho e conteúdo, ou só um link. */
export const NavigationMenuItem = ShadcnNavigationMenuItem;

/**
 * O botão que abre o painel do item, com a seta do kit (some com
 * `indicator={false}`, para quem desenha a própria). Abre no ponteiro, no
 * clique, no Enter, no Espaço e na seta para baixo.
 */
function NavigationMenuTrigger({
  className,
  children,
  indicator = true,
  ...props
}: NavigationMenuPrimitive.Trigger.Props & {
  /** A seta que gira com o painel aberto. Padrão: `true`. */
  indicator?: boolean;
}) {
  return (
    <NavigationMenuPrimitive.Trigger
      data-slot="navigation-menu-trigger"
      className={cn(
        "group/navigation-menu-trigger inline-flex min-h-(--density-item-height) w-max items-center gap-2 rounded-md px-3 text-ui whitespace-nowrap text-muted-foreground",
        "transition-colors duration-(--duration-fast) ease-enter outline-none",
        "hover:bg-muted hover:text-foreground focus-visible:focus-outline-inset",
        "data-popup-open:bg-muted data-popup-open:text-foreground",
        className,
      )}
      {...props}
    >
      {children}
      {indicator && (
        // Gira ao abrir na base e volta na rápida, com a curva de saída.
        <KitIcon
          name="expand"
          className="transition-transform duration-(--duration-fast) ease-exit group-data-popup-open/navigation-menu-trigger:rotate-180 group-data-popup-open/navigation-menu-trigger:duration-(--duration-base) group-data-popup-open/navigation-menu-trigger:ease-enter motion-reduce:transition-none"
        />
      )}
    </NavigationMenuPrimitive.Trigger>
  );
}

/**
 * O conteúdo do painel de um item. Na troca de item, o que sai some na
 * duração rápida e o que entra aparece na base, vindo 4px do lado para onde
 * a troca anda.
 */
function NavigationMenuContent({ className, ...props }: NavigationMenuPrimitive.Content.Props) {
  return (
    <NavigationMenuPrimitive.Content
      data-slot="navigation-menu-content"
      className={cn(
        "h-full w-max max-w-(--navigation-menu-max-width,calc(100vw-1rem)) p-2",
        "transition-[opacity,translate] duration-(--duration-base) ease-enter",
        "data-starting-style:opacity-0 data-ending-style:opacity-0",
        "data-ending-style:duration-(--duration-fast) data-ending-style:ease-exit",
        "data-starting-style:data-[activation-direction=left]:-translate-x-1 data-starting-style:data-[activation-direction=right]:translate-x-1",
        className,
      )}
      {...props}
    />
  );
}

/**
 * O painel: o posicionador, a caixa e a janela onde o conteúdo do item aberto
 * aparece. Abre como popup ancorado (fade, escala 0,96 e 4px vindos do
 * gatilho, na base; fecha na rápida); na troca de item, desliza e muda de
 * tamanho na base. Aberto pelo teclado ou fechado com Esc, a troca é direta.
 * `className` vai à caixa.
 */
function NavigationMenuPositioner({
  className,
  side = "bottom",
  sideOffset = 8,
  align = "start",
  alignOffset = 0,
  collisionPadding = 8,
  ...props
}: NavigationMenuPrimitive.Positioner.Props) {
  return (
    <NavigationMenuPrimitive.Portal>
      <PortalScope>
        <NavigationMenuPrimitive.Positioner
          data-slot="navigation-menu-positioner"
          side={side}
          sideOffset={sideOffset}
          align={align}
          alignOffset={alignOffset}
          collisionPadding={collisionPadding}
          className={cn(
            "group/navigation-menu-positioner isolate z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width)",
            "transition-[top,left,right,bottom] duration-(--duration-base) ease-enter data-instant:transition-none",
            // Cobre o vão até o gatilho: o ponteiro que desce não fecha o painel.
            "before:absolute before:content-[''] data-[side=bottom]:before:inset-x-0 data-[side=bottom]:before:-top-2 data-[side=bottom]:before:h-2 data-[side=top]:before:inset-x-0 data-[side=top]:before:-bottom-2 data-[side=top]:before:h-2",
          )}
          {...props}
        >
          <NavigationMenuPrimitive.Popup
            data-slot="navigation-menu-popup"
            className={cn(
              "relative h-(--popup-height) w-(--popup-width) origin-(--transform-origin) rounded-lg bg-popover text-popover-foreground shadow-md ring-1 ring-foreground/10 outline-hidden",
              "transition-[opacity,scale,translate,width,height] duration-(--duration-base) ease-enter",
              "data-starting-style:scale-[0.96] data-starting-style:opacity-0 data-ending-style:scale-[0.96] data-ending-style:opacity-0",
              "data-ending-style:duration-(--duration-fast) data-ending-style:ease-exit",
              "data-[side=bottom]:data-starting-style:-translate-y-1 data-[side=bottom]:data-ending-style:-translate-y-1 data-[side=top]:data-starting-style:translate-y-1 data-[side=top]:data-ending-style:translate-y-1",
              // Aberto pelo teclado ou fechado com Esc: troca direta (a marca fica no posicionador).
              "group-data-instant/navigation-menu-positioner:transition-none",
              className,
            )}
          >
            <NavigationMenuPrimitive.Viewport
              data-slot="navigation-menu-viewport"
              className="relative size-full overflow-hidden rounded-[inherit]"
            />
          </NavigationMenuPrimitive.Popup>
        </NavigationMenuPrimitive.Positioner>
      </PortalScope>
    </NavigationMenuPrimitive.Portal>
  );
}

/**
 * Um link do menu: na barra, ao lado dos gatilhos, ou dentro do painel.
 * `active` marca a página aberta (`aria-current="page"`); seguir o link fecha
 * o painel. Com um router, passe o link dele em `render`.
 */
function NavigationMenuLink({ className, ...props }: NavigationMenuPrimitive.Link.Props) {
  return (
    <NavigationMenuPrimitive.Link
      data-slot="navigation-menu-link"
      className={cn(
        "flex items-center gap-2 rounded-sm p-2 text-ui outline-none",
        "transition-colors duration-(--duration-fast) ease-enter",
        "hover:bg-muted focus-visible:focus-outline-inset data-active:bg-accent/60 data-active:font-semibold",
        "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
      {...props}
    />
  );
}

export {
  NavigationMenu,
  NavigationMenuContent,
  NavigationMenuLink,
  NavigationMenuPositioner,
  NavigationMenuTrigger,
};
