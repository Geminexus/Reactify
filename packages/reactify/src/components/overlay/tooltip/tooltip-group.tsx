import { createContext, useContext, type ReactNode } from "react";

import { useKitDefaults } from "../../../lib/kit-defaults";
import { TooltipProvider } from "../../../primitives/tooltip";

// Interno: fica fora do `tooltip.tsx` porque a raiz do pacote faz `export *`
// dele, e o grupo não é API pública.

/** O atraso de abertura padrão das dicas do kit, em ms. */
export const defaultTooltipDelay = 300;

/**
 * O atraso do grupo de dicas do kit acima (o do `KitProvider`), ou `null`
 * sem grupo.
 */
export const TooltipGroupContext = createContext<number | null>(null);

/** O atraso das dicas em vigor: a chave `Tooltip.delay` dos padrões, ou 300 ms. */
export function useTooltipDelay(): number {
  const { delay = defaultTooltipDelay } = useKitDefaults("Tooltip", {} as { delay?: number });
  return delay;
}

/**
 * O provider das dicas do app, que o `KitProvider` monta: as dicas de dentro
 * dividem o grupo (depois de uma abrir, a vizinha abre sem atraso) e o atraso
 * vem da chave `Tooltip` dos padrões. Dentro de outro grupo com o mesmo
 * atraso, não monta outro; com atraso diferente (o `KitProvider` aninhado com
 * outro `defaults.Tooltip.delay`), monta um grupo novo, para as dicas do
 * primitivo (`ActionButton`, `Sidebar`) seguirem o atraso de dentro.
 */
export function TooltipGroup({ children }: { children: ReactNode }) {
  const outerDelay = useContext(TooltipGroupContext);
  const delay = useTooltipDelay();
  if (outerDelay === delay) return children;
  return (
    <TooltipProvider delay={delay}>
      <TooltipGroupContext.Provider value={delay}>{children}</TooltipGroupContext.Provider>
    </TooltipProvider>
  );
}
