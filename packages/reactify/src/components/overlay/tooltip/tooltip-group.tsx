import { createContext, type ReactNode } from "react";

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
 * vem da chave `Tooltip` dos padrões. O `KitProvider` aninhado monta sempre
 * um grupo próprio, com o atraso dele, para as dicas do primitivo
 * (`ActionButton`, `Sidebar`) seguirem o atraso de dentro. Sempre montado,
 * para a árvore não mudar de forma (e não remontar a subárvore) quando o
 * atraso muda; o custo é que as dicas de dentro e as de fora formam grupos
 * separados.
 */
export function TooltipGroup({ children }: { children: ReactNode }) {
  const delay = useTooltipDelay();
  return (
    <TooltipProvider delay={delay}>
      <TooltipGroupContext.Provider value={delay}>{children}</TooltipGroupContext.Provider>
    </TooltipProvider>
  );
}
