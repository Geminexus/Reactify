import type { ReactNode } from "react";

import {
  Dialog as DialogRoot,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "../../../primitives/dialog";
import { useAttemptClose } from "../use-attempt-close";
import { cn } from "../../../lib/utils";

export type DialogSize = "sm" | "md" | "lg";

export interface DialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  title: string;
  description?: string;
  children?: ReactNode;
  /** Ações do rodapé; o botão principal é o último. */
  footer?: ReactNode;
  /**
   * Chamado em toda tentativa de fechar (Esc, clique fora, botão Fechar).
   * Devolver `false` (ou uma promessa de `false`) mantém aberto.
   */
  onAttemptClose?: () => boolean | Promise<boolean>;
  size?: DialogSize;
}

const sizeClass: Record<DialogSize, string> = {
  sm: "sm:max-w-sm",
  md: "sm:max-w-md",
  lg: "sm:max-w-2xl",
};

/** Diálogo modal com título, descrição, corpo que rola e rodapé de ações. */
export function Dialog({
  open,
  onOpenChange,
  title,
  description,
  children,
  footer,
  onAttemptClose,
  size = "md",
}: DialogProps) {
  const handleOpenChange = useAttemptClose(onOpenChange, onAttemptClose);
  return (
    <DialogRoot open={open} onOpenChange={handleOpenChange}>
      <DialogContent
        className={cn("max-h-[85dvh] grid-rows-[auto_minmax(0,1fr)_auto]", sizeClass[size])}
      >
        <DialogHeader className="pr-10">
          <DialogTitle className="text-title leading-snug text-balance">{title}</DialogTitle>
          {description && <DialogDescription>{description}</DialogDescription>}
        </DialogHeader>
        <div className="min-h-0 overflow-y-auto">{children}</div>
        {footer && <DialogFooter>{footer}</DialogFooter>}
      </DialogContent>
    </DialogRoot>
  );
}
