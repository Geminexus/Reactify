// Larguras da barra de viewport, nos breakpoints do kit (DESIGN.md): o
// celular de conferência, `sm` (640px, onde botões e cabeçalhos mudam),
// `md` (768px, tablet: campos, navegação e casca) e o desktop das revisões.
// Fonte única para a vitrine do kit e o Storybook do app consumidor. A story
// abre direto numa largura com `globals: { viewport: { value: "celular" } }`.
export const KIT_VIEWPORTS = {
  celular: {
    name: "Celular 390",
    styles: { width: "390px", height: "844px" },
    type: "mobile",
  },
  sm: {
    name: "sm 640",
    styles: { width: "640px", height: "900px" },
    type: "tablet",
  },
  tablet: {
    name: "Tablet 768",
    styles: { width: "768px", height: "1024px" },
    type: "tablet",
  },
  desktop: {
    name: "Desktop 1440",
    styles: { width: "1440px", height: "900px" },
    type: "desktop",
  },
} as const;
