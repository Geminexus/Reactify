import type { ReactNode } from "react";

import { cn } from "./utils";

/**
 * Casa de um ícone que o consumidor passa (de qualquer biblioteca). É
 * decorativo: o nome acessível vem do rótulo ou do `aria-label` do controle.
 * O kit dimensiona o SVG (`size-4`), mas um `size-*` explícito no ícone passado
 * direto (fora dos `icons` do provider, que o tira) vence.
 */
export function IconSlot({
  children,
  className,
  slot = "icon-slot",
}: {
  children: ReactNode;
  className?: string;
  /** O `data-slot` do elemento, quando a peça que o usa o tem como parte. */
  slot?: string;
}) {
  return (
    <span
      data-slot={slot}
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
