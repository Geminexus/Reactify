import { useEffect, useState, type ReactNode } from "react";

import { Drawer, type DrawerProps } from "../drawer/drawer";
import type { NavConfig, NavItemPropsFn } from "../nav/nav";
import type { KitBreakpoint, Responsive } from "../../../lib/breakpoints";
import { mergeSlotProps, renderSlot, type Slot } from "../../../lib/customization";
import { useCurrentPath } from "../../../lib/current-path";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { hideClass, type HideValue } from "../../../lib/responsive-classes";
import { cn } from "../../../lib/utils";

/**
 * As props da gaveta do menu de celular da barra solta (`slotProps.mobileMenu`):
 * o lado, o cabeçalho e o rodapé (a chamada da página, "Começar agora"), o
 * desenho dos itens e as classes. O estado de aberta e a navegação são da barra.
 */
export type AppBarMobileMenuProps = Pick<
  DrawerProps,
  | "location"
  | "header"
  | "footer"
  | "submenu"
  | "itemRounded"
  | "activeIcon"
  | "backdrop"
  | "label"
  | "className"
  | "classNames"
  | "children"
>;

/**
 * Quando o botão do menu some: o contrário de quando a fila some. Com a fila
 * no padrão (`mobile`: some abaixo do breakpoint de celular), o botão some do
 * breakpoint para cima; fila sempre à vista, botão nunca; e assim por diante.
 */
export function menuButtonHide(
  navHide: HideValue | undefined,
  mobileBreakpoint: KitBreakpoint,
): HideValue {
  if (navHide === undefined || navHide === "mobile") return mobileBreakpoint;
  if (typeof navHide === "boolean") return !navHide;
  if (typeof navHide === "string") return { base: true, [navHide]: false };
  const inverted: Record<string, boolean> = { base: true };
  for (const [breakpoint, hidden] of Object.entries(navHide)) {
    if (breakpoint === "mobile") {
      // `{ mobile: true }`: a fila some no celular e o botão, dele para cima.
      inverted.base = hidden !== true;
      inverted[mobileBreakpoint] = hidden === true;
    } else if (typeof hidden === "boolean") {
      inverted[breakpoint] = !hidden;
    }
  }
  return inverted as Responsive<boolean>;
}

/** O que o slot `menuButton` recebe (o mesmo formato dentro e fora do shell). */
interface MenuButtonVars {
  open: boolean;
  setOpen: (open: boolean) => void;
}

/**
 * O menu de celular da `AppBar` fora de um `AppShell` (página de
 * apresentação, site): o botão aparece onde a fila em linha some e abre a
 * mesma navegação numa `Drawer` temporária. Fecha ao escolher um item (a
 * âncora da própria página não muda a rota) e quando a rota muda. Interno.
 */
export function AppBarMobileMenu({
  nav,
  activeId,
  itemProps,
  brand,
  navHide,
  buttonSlot,
  buttonClassName,
  pushEnd,
  drawerProps,
}: {
  nav: NavConfig;
  activeId: string | undefined;
  itemProps: NavItemPropsFn | undefined;
  /** A marca da barra: o cabeçalho padrão da gaveta. */
  brand: ReactNode;
  navHide: HideValue | undefined;
  buttonSlot: Slot<MenuButtonVars> | undefined;
  buttonClassName: string | undefined;
  /** Empurra o botão para o fim da barra (nada antes dele ocupa a sobra). */
  pushEnd: boolean;
  drawerProps: Partial<AppBarMobileMenuProps> | undefined;
}) {
  const { messages, display } = useKit();
  const [open, setOpen] = useState(false);
  const path = useCurrentPath();
  useEffect(() => {
    setOpen(false);
  }, [path]);
  const hide = hideClass(menuButtonHide(navHide, display.mobileBreakpoint), {
    mobileBreakpoint: display.mobileBreakpoint,
    label: "AppBar.slotProps.nav.hide",
  });
  const drawer = mergeSlotProps<AppBarMobileMenuProps>(
    { location: "end", header: brand, label: messages.mainNavigation },
    drawerProps,
  );
  return (
    <>
      <div
        data-slot="app-bar-mobile-menu"
        className={cn("flex shrink-0", pushEnd && "ms-auto", hide)}
      >
        {renderSlot(buttonSlot, { open, setOpen }, () => (
          <button
            type="button"
            data-slot="app-bar-menu-button"
            aria-label={messages.openMenu}
            aria-haspopup="dialog"
            aria-expanded={open}
            onClick={() => setOpen(true)}
            className={cn(
              "inline-flex size-11 shrink-0 items-center justify-center rounded-full text-foreground",
              "transition-colors duration-(--duration-fast) ease-enter hover:bg-muted focus-visible:focus-outline",
              buttonClassName,
            )}
          >
            <KitIcon name="menu" />
          </button>
        ))}
      </div>
      <Drawer
        {...drawer}
        mode="temporary"
        open={open}
        onOpenChange={setOpen}
        nav={nav}
        activeId={activeId}
        itemProps={(item, state) => {
          const given = itemProps?.(item, state);
          // Grupo abre os filhos; só o item que navega ou age fecha a gaveta.
          if ("children" in item) return given;
          return {
            ...given,
            onClick: (event) => {
              given?.onClick?.(event);
              setOpen(false);
            },
          };
        }}
      />
    </>
  );
}
