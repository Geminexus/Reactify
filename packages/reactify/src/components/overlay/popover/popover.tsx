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
  /** Frase de apoio sob o título. */
  description?: string;
  /** Conteúdo do painel, abaixo do título. */
  children?: ReactNode;
  /** Lado do botão em que o painel abre (troca sozinho sem espaço). Padrão: `bottom`. */
  side?: "top" | "right" | "bottom" | "left";
  /** Alinhamento do painel no lado escolhido. Padrão: `start`. */
  align?: "start" | "center" | "end";
  /** Controlado. Sem `open`, o popover guarda o próprio estado. */
  open?: boolean;
  /** Recebe o pedido de abrir ou fechar (clique, Esc, clique fora). */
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
