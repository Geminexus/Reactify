// Larguras de conferência das revisões (celular, tablet e desktop). Fonte única
// para a vitrine do kit e o Storybook de Domínio do client.
export const KIT_VIEWPORTS = {
  celular: {
    name: "Celular 390",
    styles: { width: "390px", height: "844px" },
    type: "mobile",
  },
  tablet: {
    name: "Tablet 768",
    styles: { width: "768px", height: "1024px" },
    type: "tablet",
  },
  desktop: {
    name: "Desktop 1280",
    styles: { width: "1280px", height: "800px" },
    type: "desktop",
  },
} as const;
