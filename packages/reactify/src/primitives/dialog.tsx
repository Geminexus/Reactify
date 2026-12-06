import * as React from "react";
import { Dialog as DialogPrimitive } from "@base-ui/react/dialog";
import { cn } from "../lib/utils";
import type { ClassNames } from "../lib/customization";
import { useKit } from "../lib/kit-provider";

import { Button } from "../components/actions/button/button";
import { PortalScope } from "../lib/responsive-scope";

/**
 * Primitivo: diálogo modal do Base UI por partes (`DialogTrigger`,
 * `DialogContent`, `DialogHeader`, `DialogFooter`, `DialogClose`); o X é o
 * ícone `close` dos `icons` do kit. Prefira o `Dialog` de
 * `components/overlay/dialog` (vira bottom sheet no celular, pede
 * confirmação com alteração não salva, `persistent`, `loading`); use o
 * primitivo quando nada disso servir.
 */
function Dialog({ ...props }: DialogPrimitive.Root.Props) {
  return <DialogPrimitive.Root data-slot="dialog" {...props} />;
}

function DialogTrigger({ ...props }: DialogPrimitive.Trigger.Props) {
  return <DialogPrimitive.Trigger data-slot="dialog-trigger" {...props} />;
}

function DialogPortal({ children, ...props }: DialogPrimitive.Portal.Props) {
  return (
    <DialogPrimitive.Portal data-slot="dialog-portal" {...props}>
      <PortalScope>{children}</PortalScope>
    </DialogPrimitive.Portal>
  );
}

function DialogClose({ ...props }: DialogPrimitive.Close.Props) {
  return <DialogPrimitive.Close data-slot="dialog-close" {...props} />;
}

function DialogOverlay({ className, ...props }: DialogPrimitive.Backdrop.Props) {
  return (
    <DialogPrimitive.Backdrop
      data-slot="dialog-overlay"
      className={cn(
        "motion-overlay fixed inset-0 isolate z-50 bg-black/10 supports-backdrop-filter:backdrop-blur-xs",
        className,
      )}
      {...props}
    />
  );
}

/** O elemento interno do `DialogContent` que aceita classe em `classNames`: o fundo. */
export const dialogContentParts = ["backdrop"] as const;
export type DialogContentPart = (typeof dialogContentParts)[number];

/**
 * O popup do diálogo, com o fundo (`DialogOverlay`) que ele desenha por
 * dentro. `className` vai no popup; `classNames.backdrop`, no fundo, que não
 * é parte que se monta à mão aqui.
 */
function DialogContent({
  className,
  classNames,
  children,
  showCloseButton = true,
  ...props
}: DialogPrimitive.Popup.Props & {
  showCloseButton?: boolean;
  /** Classes do elemento interno (`dialogContentParts`): o fundo. */
  classNames?: ClassNames<DialogContentPart>;
}) {
  const { messages, icons } = useKit();
  return (
    <DialogPortal>
      <DialogOverlay className={classNames?.backdrop} />
      <DialogPrimitive.Popup
        data-slot="dialog-content"
        className={cn(
          "motion-dialog fixed top-1/2 left-1/2 z-50 grid w-full max-w-[calc(100%-2rem)] -translate-x-1/2 -translate-y-1/2 gap-6 rounded-xl bg-popover p-6 text-sm text-popover-foreground ring-1 ring-foreground/10 outline-none sm:max-w-md",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <DialogPrimitive.Close
            data-slot="dialog-close"
            render={
              <Button
                variant="text"
                color="neutral"
                size="icon"
                aria-label={messages.close}
                className="absolute top-3 right-3"
              />
            }
          >
            {icons.close}
          </DialogPrimitive.Close>
        )}
      </DialogPrimitive.Popup>
    </DialogPortal>
  );
}

function DialogHeader({ className, ...props }: React.ComponentProps<"div">) {
  return (
    <div data-slot="dialog-header" className={cn("flex flex-col gap-2", className)} {...props} />
  );
}

function DialogFooter({
  className,
  showCloseButton = false,
  children,
  ...props
}: React.ComponentProps<"div"> & {
  showCloseButton?: boolean;
}) {
  const { messages } = useKit();
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-2 sm:flex-row sm:justify-end", className)}
      {...props}
    >
      {children}
      {showCloseButton && (
        <DialogPrimitive.Close render={<Button variant="outlined" color="neutral" />}>
          {messages.close}
        </DialogPrimitive.Close>
      )}
    </div>
  );
}

function DialogTitle({ className, ...props }: DialogPrimitive.Title.Props) {
  return (
    <DialogPrimitive.Title
      data-slot="dialog-title"
      className={cn("leading-none font-medium", className)}
      {...props}
    />
  );
}

function DialogDescription({ className, ...props }: DialogPrimitive.Description.Props) {
  return (
    <DialogPrimitive.Description
      data-slot="dialog-description"
      className={cn(
        "text-sm text-muted-foreground *:[a]:underline *:[a]:underline-offset-3 *:[a]:hover:text-foreground",
        className,
      )}
      {...props}
    />
  );
}

export {
  Dialog,
  DialogClose,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogOverlay,
  DialogPortal,
  DialogTitle,
  DialogTrigger,
};
