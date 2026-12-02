import type { ReactElement, ReactNode } from "react";

import {
  Tooltip as TooltipRoot,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../primitives/tooltip";

export interface TooltipProps {
  /** Texto curto que complementa o elemento (nunca a única forma de ler algo essencial). */
  content: ReactNode;
  /** O elemento que recebe o foco ou o mouse; um só, interativo. */
  children: ReactElement;
  /** Lado do elemento em que o tooltip abre (troca sozinho sem espaço). Padrão: `top`. */
  side?: "top" | "right" | "bottom" | "left";
}

/** Dica ao passar o mouse ou focar. Traz o provider, então funciona solto. */
export function Tooltip({ content, children, side = "top" }: TooltipProps) {
  return (
    <TooltipProvider delay={300}>
      <TooltipRoot>
        <TooltipTrigger render={children} />
        <TooltipContent side={side}>{content}</TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
}
