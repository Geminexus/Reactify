import type { ReactElement, ReactNode } from "react";

import {
  Popover as PopoverRoot,
  PopoverContent,
  PopoverDescription,
  PopoverHeader,
  PopoverTitle,
  PopoverTrigger,
} from "../../../primitives/popover";

export interface PopoverProps {
  /** O botão que abre o popover. */
  trigger: ReactElement;
  /** Nome acessível do painel; também aparece como título. */
  title: string;
  description?: string;
  children?: ReactNode;
  side?: "top" | "right" | "bottom" | "left";
  align?: "start" | "center" | "end";
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

/** Painel flutuante ancorado a um botão, com título e descrição opcional. */
export function Popover({
  trigger,
  title,
  description,
  children,
  side = "bottom",
  align = "start",
  open,
  onOpenChange,
}: PopoverProps) {
  return (
    <PopoverRoot open={open} onOpenChange={onOpenChange}>
      <PopoverTrigger render={trigger} />
      <PopoverContent side={side} align={align} className="max-w-[calc(100vw-2rem)]">
        <PopoverHeader>
          <PopoverTitle className="text-ui">{title}</PopoverTitle>
          {description && (
            <PopoverDescription className="text-meta">{description}</PopoverDescription>
          )}
        </PopoverHeader>
        {children}
      </PopoverContent>
    </PopoverRoot>
  );
}
