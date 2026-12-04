import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

import {
  markdownComponents,
  MarkdownCustomizationContext,
  type MarkdownCustomization,
} from "./markdown-elements";

const remarkPlugins = [remarkGfm];

export interface MarkdownRendererProps {
  /** O texto já preparado (com o fim pela metade fechado, em stream). */
  source: string;
  customization: MarkdownCustomization;
}

/**
 * A parte pesada do `Markdown`: o `react-markdown` com o GFM. Fica num módulo
 * à parte para carregar sob demanda (`lazy` no `markdown.tsx`), e assim a raiz
 * do pacote não puxa o renderizador para quem não mostra Markdown.
 */
export default function MarkdownRenderer({ source, customization }: MarkdownRendererProps) {
  return (
    <MarkdownCustomizationContext.Provider value={customization}>
      <ReactMarkdown remarkPlugins={remarkPlugins} components={markdownComponents}>
        {source}
      </ReactMarkdown>
    </MarkdownCustomizationContext.Provider>
  );
}
