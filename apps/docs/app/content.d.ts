// O índice do conteúdo, gerado pelo plugin `contentIndex` (lib/content-plugin.ts).
declare module "virtual:docs-content" {
  import type { ContentEntry } from "./lib/nav";

  export const entries: ContentEntry[];
}

// O texto de cada página `.mdx`, pelo caminho em `content/` (`pt-BR/estilos/cor.mdx`).
declare module "virtual:docs-mdx-sources" {
  export const sources: Record<string, string>;
}
