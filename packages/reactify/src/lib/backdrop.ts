/**
 * Os desenhos de fundo decorativos do kit (`foundations/patterns.css`): `grid`
 * (malha de fios), `dots` (pontos) e `glow` (um clarão suave da cor primária
 * no topo). Só tokens; somem para as bordas por máscara.
 */
export type KitBackdrop = "none" | "grid" | "dots" | "glow";

/** A classe de cada desenho de fundo; `none` não desenha nada. Interno. */
export const backdropClasses = {
  grid: "bg-pattern-grid",
  dots: "bg-pattern-dots",
  glow: "bg-pattern-glow",
} as const satisfies Record<Exclude<KitBackdrop, "none">, string>;
