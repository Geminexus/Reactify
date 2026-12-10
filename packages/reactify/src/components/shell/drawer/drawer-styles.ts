/* As classes do painel da Drawer, comuns à permanente, à temporária e ao rail. */

export const edgeClass = {
  start: "border-e border-sidebar-border",
  end: "border-s border-sidebar-border",
} as const;

export const railPanelEdgeClass = { start: "start-0", end: "end-0" } as const;

// A largura aberta por lado: a `start` lê `--drawer-width`; a `end`, o
// `--drawer-end-width`, que sem valor cai no `--drawer-width` (o painel de
// detalhes ganha largura própria sem alargar a navegação). Texto inteiro para o
// Tailwind gerar: a do painel, a do rail fixado e a do rail expandido.
export const openWidthClass = {
  start: {
    panel: "w-(--drawer-width)",
    pinned: "data-pinned:w-(--drawer-width)",
    expanded: "group-data-expanded/drawer:w-(--drawer-width)",
  },
  end: {
    panel: "w-[var(--drawer-end-width,var(--drawer-width))]",
    pinned: "data-pinned:w-[var(--drawer-end-width,var(--drawer-width))]",
    expanded: "group-data-expanded/drawer:w-[var(--drawer-end-width,var(--drawer-width))]",
  },
} as const;

export const panelClass = "flex flex-col bg-sidebar text-sidebar-foreground";

// Dentro de um AppShell inset o painel vira cartão: borda e raio nos quatro
// lados, no lugar do filete da borda.
export const insetPanelClass =
  "flex flex-col rounded-xl border border-border bg-card text-card-foreground";
