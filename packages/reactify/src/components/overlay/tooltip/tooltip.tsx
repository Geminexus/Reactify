import type { ReactElement, ReactNode } from "react";

import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import {
  Tooltip as TooltipRoot,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
  tooltipContentParts,
} from "../../../primitives/tooltip";

/** As partes do Tooltip que aceitam classe em `classNames`: as do `TooltipContent`. */
export const tooltipParts = tooltipContentParts;
export type TooltipPart = (typeof tooltipParts)[number];

export interface TooltipProps {
  /** Texto curto que complementa o elemento (nunca a única forma de ler algo essencial). */
  content: ReactNode;
  /** O elemento que recebe o foco ou o mouse; um só, interativo. */
  children: ReactElement;
  /** Lado do elemento em que o tooltip abre (troca sozinho sem espaço). Padrão: `top`. */
  side?: "top" | "right" | "bottom" | "left";
  /**
   * Atraso, em ms, entre o mouse chegar ao elemento e a dica abrir. Padrão:
   * 300. É comportamento, não animação: as durações de animação seguem só os
   * tokens. Não vale para o `TruncatedText` (constante própria) nem para as
   * dicas de motivo do `ActionBar` (primitivo).
   */
  delay?: number;
  /**
   * Desliga a dica sem tirar o elemento da árvore: quem alterna a dica (o
   * item do rail recolhido e expandido) mantém o elemento, e o foco, no lugar.
   */
  disabled?: boolean;
  /**
   * Classes extras no balão; vencem as do kit no merge. Cor e estilo vão
   * aqui, com tokens: `bg-primary text-primary-foreground`.
   */
  className?: string;
  /**
   * Classes por parte (`tooltipParts`): `arrow`, a seta. Acompanhe a cor do
   * balão: `bg-primary fill-primary`.
   */
  classNames?: ClassNames<TooltipPart>;
}

/**
 * Dica ao passar o mouse ou focar. Traz o provider, então funciona solto.
 * Na chave `Tooltip` do `KitProvider.defaults` e do `KitDefaults`, `delay`
 * vale como padrão (a instância vence) e `className` e `classNames` somam
 * às da instância.
 */
export function Tooltip(allProps: TooltipProps) {
  const {
    content,
    children,
    side = "top",
    delay = 300,
    disabled = false,
    className,
    classNames,
  } = useKitDefaults("Tooltip", allProps);
  return (
    <TooltipProvider delay={delay}>
      <TooltipRoot disabled={disabled}>
        <TooltipTrigger render={children} />
        <TooltipContent side={side} className={className} classNames={classNames}>
          {content}
        </TooltipContent>
      </TooltipRoot>
    </TooltipProvider>
  );
}
