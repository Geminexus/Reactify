import type { ReactNode } from "react";

import { cn } from "../../../lib/utils";

export interface SplitLayoutProps {
  /** Coluna lateral: detalhes, metadados, resumo da execução. */
  aside: ReactNode;
  /** Nome acessível da coluna lateral ("Detalhes do agente"). */
  asideLabel?: string;
  /** A lateral acompanha a rolagem e fica à vista (a partir de `lg`). */
  asideSticky?: boolean;
  children: ReactNode;
}

/**
 * Duas colunas: conteúdo principal e uma lateral de 20rem. Abaixo de `lg`
 * elas empilham, com a lateral depois do conteúdo.
 */
export function SplitLayout({
  aside,
  asideLabel,
  asideSticky = false,
  children,
}: SplitLayoutProps) {
  return (
    <div
      data-slot="split-layout"
      className="grid w-full min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8"
    >
      <div className="min-w-0">{children}</div>
      <aside
        aria-label={asideLabel}
        className={cn(
          "min-w-0",
          // A lateral presa rola por conta própria quando é mais alta que a tela.
          asideSticky &&
            "lg:sticky lg:top-4 lg:max-h-[calc(100dvh-2rem)] lg:self-start lg:overflow-y-auto",
        )}
      >
        {aside}
      </aside>
    </div>
  );
}
