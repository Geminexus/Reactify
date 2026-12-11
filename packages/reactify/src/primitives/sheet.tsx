// Camada do kit sobre a cópia do shadcn (`src/vendor/shadcn/sheet.tsx`,
// gerada pelo `make primitives:sync`; não se edita). Remontados aqui (degrau
// 3 da escada, `remounted` no registro): o `SheetPortal` (com o
// `PortalScope`), o `SheetOverlay` (movimento `motion-overlay`) e o
// `SheetContent` (movimento `motion-sheet-*` por lado, o X com o ícone e o
// texto do kit e o fundo com classe própria em `classNames.backdrop`). O
// resto é o da cópia. O `make primitives:check` avisa quando o shadcn mexe
// neste arquivo: confira a remontagem.
import { Dialog as SheetPrimitive } from "@base-ui/react/dialog";

import type { ClassNames } from "../lib/customization";
import { useKit } from "../lib/kit-provider";
import { PortalScope } from "../lib/responsive-scope";
import { cn } from "../lib/utils";
import {
  Sheet as ShadcnSheet,
  SheetClose,
  SheetDescription,
  SheetFooter,
  SheetHeader,
  SheetTitle,
  SheetTrigger,
} from "../vendor/shadcn/sheet";
import { Button } from "./button";

/**
 * Primitivo: painel que desliza de uma borda (`SheetTrigger`, `SheetContent`
 * com `side`, `SheetHeader`, `SheetFooter`); o X é o ícone `close` dos
 * `icons` do kit. Prefira o `Dialog` de `components/overlay/dialog` para um
 * diálogo e o `AppShell` para a navegação no celular; use o primitivo para um
 * painel lateral fixo (filtros, detalhe).
 */
export const Sheet = ShadcnSheet;

function SheetPortal({ children, ...props }: SheetPrimitive.Portal.Props) {
  return (
    <SheetPrimitive.Portal data-slot="sheet-portal" {...props}>
      <PortalScope>{children}</PortalScope>
    </SheetPrimitive.Portal>
  );
}

function SheetOverlay({ className, ...props }: SheetPrimitive.Backdrop.Props) {
  return (
    <SheetPrimitive.Backdrop
      data-slot="sheet-overlay"
      className={cn(
        "motion-overlay fixed inset-0 z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs",
        className,
      )}
      {...props}
    />
  );
}

/** O elemento interno do `SheetContent` que aceita classe em `classNames`: o fundo. */
export const sheetContentParts = ["backdrop"] as const;
export type SheetContentPart = (typeof sheetContentParts)[number];

/**
 * O painel, com o fundo (`SheetOverlay`) que ele desenha por dentro.
 * `className` vai no painel; `classNames.backdrop`, no fundo, que não é parte
 * que se monta à mão aqui.
 */
function SheetContent({
  className,
  classNames,
  children,
  side = "right",
  showCloseButton = true,
  ...props
}: SheetPrimitive.Popup.Props & {
  side?: "top" | "right" | "bottom" | "left";
  showCloseButton?: boolean;
  /** Classes do elemento interno (`sheetContentParts`): o fundo. */
  classNames?: ClassNames<SheetContentPart>;
}) {
  const { icons, messages } = useKit();
  return (
    <SheetPortal>
      <SheetOverlay className={classNames?.backdrop} />
      <SheetPrimitive.Popup
        data-slot="sheet-content"
        data-side={side}
        className={cn(
          "fixed z-50 flex flex-col gap-4 bg-popover bg-clip-padding text-sm text-popover-foreground shadow-lg data-[side=bottom]:motion-sheet-bottom data-[side=bottom]:inset-x-0 data-[side=bottom]:bottom-0 data-[side=bottom]:h-auto data-[side=bottom]:border-t data-[side=left]:motion-sheet-left data-[side=left]:inset-y-0 data-[side=left]:left-0 data-[side=left]:h-full data-[side=left]:w-3/4 data-[side=left]:border-r data-[side=right]:motion-sheet-right data-[side=right]:inset-y-0 data-[side=right]:right-0 data-[side=right]:h-full data-[side=right]:w-3/4 data-[side=right]:border-l data-[side=top]:motion-sheet-top data-[side=top]:inset-x-0 data-[side=top]:top-0 data-[side=top]:h-auto data-[side=top]:border-b data-[side=left]:sm:max-w-sm data-[side=right]:sm:max-w-sm",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <SheetPrimitive.Close
            data-slot="sheet-close"
            render={<Button variant="ghost" className="absolute top-4 right-4" size="icon-sm" />}
          >
            {icons.close}
            <span className="sr-only">{messages.close}</span>
          </SheetPrimitive.Close>
        )}
      </SheetPrimitive.Popup>
    </SheetPortal>
  );
}

export {
  SheetTrigger,
  SheetClose,
  SheetContent,
  SheetHeader,
  SheetFooter,
  SheetTitle,
  SheetDescription,
};
