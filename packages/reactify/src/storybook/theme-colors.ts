// O tema do Storybook não lê OKLCH: estes hex espelham os tokens de
// `src/foundations/tokens.css`, convertidos do OKLCH de cada tema.
// Fonte única para o painel (`manager.ts`) e as páginas de docs
// (`docs-container.tsx`). Mudou o token, reconverta aqui.
export const THEME_HEX = {
  light: {
    brand: "#EC1940", // --brand
    primary: "#D90036", // --primary
    background: "#FBFAF7", // --background
    sidebar: "#F6F3EF", // --sidebar
    foreground: "#191513", // --foreground
    mutedForeground: "#635C57", // --muted-foreground
    border: "#DCD8D3", // --border
  },
  dark: {
    brand: "#EC1940", // --brand (o mesmo nos dois temas)
    primary: "#D90036", // --primary
    background: "#100E0D", // --background
    sidebar: "#141210", // --sidebar
    foreground: "#F0EEEA", // --foreground
    mutedForeground: "#A8A49E", // --muted-foreground
    border: "#302D2B", // --border
  },
} as const;

export const FONT_BASE = '"Public Sans Variable", ui-sans-serif, system-ui, sans-serif';
export const FONT_CODE = '"JetBrains Mono Variable", ui-monospace, monospace';
