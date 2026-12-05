import { createContext, useContext, useState, type ReactElement, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { useElementMeasure } from "../../../lib/resize-store";
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from "../../../primitives/tooltip";

/** Atraso dos tooltips de texto cortado, igual ao do `Tooltip` do kit. */
const DELAY_MS = 300;

const GroupContext = createContext(false);

/**
 * Um provider para vários textos cortados (as células de uma tabela): os
 * tooltips dividem o atraso, e passar de um ao outro abre na hora. Sem ele,
 * cada `TruncatedText` traz o próprio provider.
 */
export function TruncatedTextGroup({ children }: { children: ReactNode }) {
  return (
    <TooltipProvider delay={DELAY_MS}>
      <GroupContext.Provider value>{children}</GroupContext.Provider>
    </TooltipProvider>
  );
}

/**
 * O elemento está cortado (o texto não cabe)? A medida acompanha a largura,
 * para a troca de layout (tabela ↔ cartão, girar o celular) mudar o corte.
 */
export function useIsClipped(element: HTMLElement | null, content: unknown): boolean {
  // Pelo observer compartilhado do kit: uma tabela cheia de células cortadas
  // não cria um observer por célula.
  return useElementMeasure(element, measureClipped, false, [content]);
}

const measureClipped = (element: Element) =>
  element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight;

export interface TruncatedTextProps {
  /** O texto inteiro; cortado, aparece completo no tooltip. */
  text: string;
  /** Classes extras no elemento que trunca (largura máxima, tipografia). */
  className?: string;
  /**
   * Elemento a desenhar no lugar do `<span>` (um link, o título de uma peça):
   * ele é que trunca, recebe o foco quando cortado e abre o tooltip.
   */
  render?: ReactElement;
  /** Classes por parte (`truncatedTextParts`): `tooltip`, o balão com o texto inteiro. */
  classNames?: ClassNames<TruncatedTextPart>;
}

/** As partes do TruncatedText que aceitam classe em `classNames`. */
export const truncatedTextParts = ["tooltip"] as const;
export type TruncatedTextPart = (typeof truncatedTextParts)[number];

/**
 * Texto de uma linha que trunca quando não cabe. Cortado, o tooltip com o
 * texto inteiro abre no mouse e no foco (o `<span>` vira parada de Tab só
 * quando cortado); inteiro, nada muda. O texto completo fica sempre no DOM
 * para o leitor de tela. Funciona solto ou dentro de um `TruncatedTextGroup`.
 *
 * `className` e `classNames` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `TruncatedText`) e somam às da instância. A parte
 * `tooltip` (`truncatedTextParts`) é o balão; o texto fica no `className`.
 */
export function TruncatedText(allProps: TruncatedTextProps) {
  const { text, className, classNames, render } = useKitDefaults("TruncatedText", allProps);
  const grouped = useContext(GroupContext);
  const [element, setElement] = useState<HTMLElement | null>(null);
  const clipped = useIsClipped(element, text);
  const [open, setOpen] = useState(false);

  const tooltip = (
    <Tooltip open={open && clipped} onOpenChange={setOpen}>
      <TooltipTrigger
        ref={setElement}
        data-slot="truncated-text"
        render={render ?? <span />}
        // Cortado, vira parada de Tab (o link já é; o `<span>` passa a ser).
        tabIndex={clipped ? 0 : undefined}
        className={cn(
          // O recuo inicial com margem negativa deixa espaço para a cauda de
          // "j" e afins, que passa da borda à esquerda e o `overflow` cortaria;
          // o texto fica no mesmo lugar.
          "-ms-[0.125em] block min-w-0 truncate rounded-sm ps-[0.125em] focus-visible:focus-outline",
          className,
        )}
      >
        {text}
      </TooltipTrigger>
      <TooltipContent className={cn("text-meta break-words", classNames?.tooltip)}>
        {text}
      </TooltipContent>
    </Tooltip>
  );

  return grouped ? tooltip : <TooltipProvider delay={DELAY_MS}>{tooltip}</TooltipProvider>;
}
