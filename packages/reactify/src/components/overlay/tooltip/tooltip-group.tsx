import { createContext, useContext, type ReactNode } from "react";

import { useKitDefaults } from "../../../lib/kit-defaults";
import { TooltipProvider } from "../../../primitives/tooltip";

// Interno: fica fora do `tooltip.tsx` porque a raiz do pacote faz `export *`
// dele, e o grupo não é API pública.

/** O atraso de abertura padrão das dicas do kit, em ms. */
export const defaultTooltipDelay = 300;

/** Marca que já há um provider de dicas do kit acima (o do `KitProvider`). */
export const TooltipGroupContext = createContext(false);

/**
 * O provider das dicas do app, que o `KitProvider` monta: as dicas de dentro
 * dividem o grupo (depois de uma abrir, a vizinha abre sem atraso) e o atraso
 * vem da chave `Tooltip` dos padrões. Dentro de outro grupo, não monta outro.
 */
export function TooltipGroup({ children }: { children: ReactNode }) {
  const grouped = useContext(TooltipGroupContext);
  const { delay = defaultTooltipDelay } = useKitDefaults("Tooltip", {} as { delay?: number });
  if (grouped) return children;
  return (
    <TooltipProvider delay={delay}>
      <TooltipGroupContext.Provider value>{children}</TooltipGroupContext.Provider>
    </TooltipProvider>
  );
}
