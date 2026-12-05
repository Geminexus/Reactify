import type { ReactNode } from "react";

import { cn } from "@geminexus/reactify/helpers";

// Moldura dos exemplos da página Fundamentos/Primitivos: o nome do arquivo
// do primitivo (o subcaminho de import) e o exemplo mínimo, vivo. O
// `sb-unstyled` tira o exemplo da cor e do sublinhado de link da prosa.

/** Grade de exemplos de um grupo de primitivos: uma coluna no celular, duas a partir de 640px, três a partir de 1024px. */
export function PrimitiveGallery({ children }: { children: ReactNode }) {
  return (
    <div className="sb-unstyled grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
      {children}
    </div>
  );
}

/**
 * Um primitivo: o subcaminho de import e o exemplo. `wide` ocupa duas colunas
 * a partir de 640px, para exemplos mais largos que uma coluna (o calendário);
 * no celular, o que não cabe rola dentro da moldura.
 */
export function PrimitiveCell({
  name,
  wide = false,
  children,
}: {
  name: string;
  wide?: boolean;
  children: ReactNode;
}) {
  return (
    <figure
      className={cn(
        "m-0 flex min-w-0 flex-col gap-3 overflow-x-auto rounded-xl border border-border bg-card p-4 text-card-foreground",
        wide && "sm:col-span-2",
      )}
    >
      <figcaption className="font-mono text-meta break-all text-muted-foreground">
        primitives/{name}
      </figcaption>
      <div className="flex min-w-0 flex-wrap items-center gap-3">{children}</div>
    </figure>
  );
}
