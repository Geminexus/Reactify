import type { ReactNode } from "react";

import { cn } from "./utils";

/**
 * Casa de um ícone que o consumidor passa (de qualquer biblioteca). É
 * decorativo: o nome acessível vem do rótulo ou do `aria-label` do controle.
 * O kit dimensiona o SVG (`size-4`), mas um `size-*` explícito no ícone passado
 * direto (fora dos `icons` do provider, que o tira) vence.
 */
export function IconSlot({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <span
      data-slot="icon-slot"
      aria-hidden
      className={cn(
        "inline-flex shrink-0 items-center [&_svg:not([class*='size-'])]:size-4",
        className,
      )}
    >
      {children}
    </span>
  );
}
