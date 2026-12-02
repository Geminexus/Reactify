import { useHighlightedCode } from "../../../hooks/use-highlighted-code";
import {
  CodeBlock as CodeBlockRoot,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockCopyButton,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "../../../primitives/code-block";

export interface CodeBlockProps {
  /** O código a mostrar, como texto puro; o botão de copiar copia este valor. */
  code: string;
  /** Linguagem para o destaque ("ts", "json", "bash"…); fora da lista, sai sem cor. */
  language?: string;
  /** Nome do arquivo ou do trecho; sem ele, o cabeçalho mostra a linguagem. */
  title?: string;
  /** Quebra linhas longas em vez de rolar na horizontal. */
  wrap?: boolean;
  /** Numera as linhas à esquerda. Padrão: `false`. */
  lineNumbers?: boolean;
}

/**
 * Bloco de código com destaque de sintaxe e botão de copiar. Em stream, só as
 * linhas novas são coloridas: o que já apareceu não pisca.
 *
 * O destaque usa shiki, carregado sob demanda (motor e cada linguagem na
 * primeira vez). Fora de uma conversa, importe a peça com `React.lazy` para o shiki
 * não entrar no pacote da tela:
 *
 * ```tsx
 * const CodeBlock = lazy(() =>
 *   import("./code-block").then((m) => ({
 *     default: m.CodeBlock,
 *   })),
 * );
 * ```
 */
export function CodeBlock({
  code,
  language,
  title,
  wrap = false,
  lineNumbers = false,
}: CodeBlockProps) {
  const lines = useHighlightedCode(code, language ?? "");
  const heading = title ?? language;

  return (
    <CodeBlockRoot data-slot="kit-code-block" className="text-meta">
      {heading ? (
        <CodeBlockHeader>
          <CodeBlockTitle className="text-meta">{heading}</CodeBlockTitle>
          <CodeBlockActions>
            <CodeBlockCopyButton value={code} className="pointer-coarse:size-11" />
          </CodeBlockActions>
        </CodeBlockHeader>
      ) : (
        <CodeBlockActions>
          <CodeBlockCopyButton value={code} className="pointer-coarse:size-11" />
        </CodeBlockActions>
      )}
      <CodeBlockContent wrap={wrap} lineNumbers={lineNumbers}>
        {lines.map((line, index) => (
          <CodeBlockLine key={index}>{line}</CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlockRoot>
  );
}
