// O tema do Storybook não lê OKLCH: estes hex espelham os tokens de
// `src/foundations/tokens.css`, convertidos do OKLCH de cada tema.
// Fonte única para o painel (`manager.ts`) e as páginas de docs
// (`docs-container.tsx`). Mudou o token, reconverta aqui.
export const THEME_HEX = {
  light: {
    brand: "#087CF0", // --brand
    primary: "#0070E3", // --primary
    background: "#F7FBFD", // --background
    sidebar: "#EFF6FB", // --sidebar
    foreground: "#0E2043", // --foreground
    mutedForeground: "#505F71", // --muted-foreground
    border: "#D3DCE4", // --border
  },
  dark: {
    brand: "#087CF0", // --brand (o mesmo nos dois temas)
    primary: "#0070E3", // --primary
    background: "#0A1423", // --background
    sidebar: "#0E1929", // --sidebar
    foreground: "#EBF3F9", // --foreground
    mutedForeground: "#A2B4C3", // --muted-foreground
    border: "#28364A", // --border
  },
} as const;

export const FONT_BASE = '"Inter Variable", ui-sans-serif, system-ui, sans-serif';
export const FONT_CODE = '"JetBrains Mono Variable", ui-monospace, monospace';
