import { useId, type ComponentProps, type ComponentPropsWithRef, type ReactNode } from "react";

import { useHighlightedCode } from "../../../hooks/use-highlighted-code";
import {
  mergeSlotProps,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import type { CodeTheme } from "../../../lib/highlighter";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useCopy } from "../../../lib/use-copy";
import { Button } from "../../../primitives/button";
import { codeFamilyClass } from "../../../lib/role-family";
import { cn } from "../../../lib/utils";
import {
  CodeBlock as CodeBlockRoot,
  CodeBlockActions,
  CodeBlockContent,
  CodeBlockHeader,
  CodeBlockLine,
  CodeBlockTitle,
} from "../../../primitives/code-block";

/** Os atributos `data-*` estáveis do CodeBlock (`StateAttribute`). */
export const codeBlockStates = [
  {
    part: "copy",
    attr: "data-copied",
    when: "O código acabou de ser copiado (volta sozinho depois de `Timing.success`, 2 s).",
  },
  { part: "content", attr: "data-wrap", when: "Quebra de linha ligada (`wrap`)." },
  { part: "content", attr: "data-numbered", when: "Linhas numeradas (`lineNumbers`)." },
] as const satisfies readonly StateAttribute<CodeBlockPart>[];

/** As partes internas do CodeBlock que aceitam classe própria. */
export const codeBlockParts = ["header", "title", "actions", "copy", "content", "line"] as const;
export type CodeBlockPart = (typeof codeBlockParts)[number];

/** A subpeça do kit que o bloco desenha, para o `slotProps`. */
export interface CodeBlockSlotProps {
  /**
   * O botão de copiar: `variant` e `onClick` (roda antes de copiar, para o app
   * registrar o uso). O `className` fica em `classNames.copy`.
   */
  copy: {
    variant?: ComponentProps<typeof Button>["variant"];
    onClick?: ComponentProps<typeof Button>["onClick"];
  };
}

export interface CodeBlockProps
  extends Omit<ComponentPropsWithRef<"div">, "title" | "children">, KitCommonProps {
  /** O código a mostrar, como texto puro; o botão de copiar copia este valor. */
  code: string;
  /** Linguagem para o destaque ("ts", "json", "bash"…); fora da lista, sai sem cor. */
  language?: string;
  /**
   * Nome do arquivo ou do trecho (texto, ou um nó com ícone); também é o nome
   * acessível do código. Sem ele, o cabeçalho mostra a linguagem e o código se
   * chama "Código" mais a linguagem (`messages.codeBlock`).
   */
  title?: ReactNode;
  /**
   * Ações do bloco (baixar, abrir no editor), antes do botão de copiar. Use
   * botões só de ícone com `aria-label`.
   */
  actions?: ReactNode;
  /** Quebra linhas longas em vez de rolar na horizontal. */
  wrap?: boolean;
  /** Numera as linhas à esquerda. Padrão: `false`. */
  lineNumbers?: boolean;
  /**
   * Tema do realce (claro e escuro). Padrão: `defaultCodeTheme`. Configurável
   * nos padrões (`defaults.CodeBlock.theme`), e aí vale também para os blocos
   * do `Markdown`. Os loaders precisam ser estáveis (constante de módulo).
   */
  theme?: CodeTheme;
  /** Classe da raiz. */
  className?: string;
  /** Classes por parte (`codeBlockParts`). */
  classNames?: ClassNames<CodeBlockPart>;
  /**
   * Props da subpeça `copy` (`CodeBlockSlotProps`), somadas às do kit.
   *
   * @example
   * <CodeBlock code={cmd} slotProps={{ copy: { onClick: () => track("copiou") } }} />
   */
  slotProps?: SlotProps<CodeBlockSlotProps>;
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
export function CodeBlock(props: CodeBlockProps) {
  const {
    code,
    language,
    title,
    actions: extraActions,
    wrap = false,
    lineNumbers = false,
    theme,
    className,
    classNames,
    slotProps,
    ...rest
  } = useKitDefaults("CodeBlock", props);
  const { messages, icons } = useKit();
  const { copy, copied } = useCopy({ announce: messages.codeCopied });
  const titleId = useId();
  const lines = useHighlightedCode(code, language ?? "", theme);
  const titled = title != null && title !== false && title !== "";
  const heading = titled ? title : language;
  const actions = (
    <CodeBlockActions className={classNames?.actions}>
      {extraActions}
      <Button
        size="icon-xs"
        aria-label={copied ? messages.codeCopied : messages.copyCode}
        {...mergeSlotProps<CodeBlockSlotProps["copy"]>(undefined, slotProps?.copy)}
        variant={slotProps?.copy?.variant ?? "ghost"}
        // O nome da parte `copy`, no prefixo da raiz.
        data-slot="code-block-copy"
        data-copied={copied || undefined}
        className={cn("pointer-coarse:size-11", classNames?.copy)}
        onClick={(event) => {
          slotProps?.copy?.onClick?.(event);
          void copy(code);
        }}
      >
        {copied ? icons.check : icons.copy}
      </Button>
    </CodeBlockActions>
  );

  return (
    <CodeBlockRoot {...rest} className={cn("text-meta", className)}>
      {heading ? (
        <CodeBlockHeader className={classNames?.header}>
          <CodeBlockTitle
            id={titled ? titleId : undefined}
            className={cn("text-meta", classNames?.title)}
          >
            {heading}
          </CodeBlockTitle>
          {actions}
        </CodeBlockHeader>
      ) : (
        actions
      )}
      <CodeBlockContent
        wrap={wrap}
        lineNumbers={lineNumbers}
        // Com título, o código se chama pelo título; sem ele, "Código" e a linguagem.
        aria-labelledby={titled ? titleId : undefined}
        aria-label={titled ? undefined : messages.codeBlock(language)}
        // O papel `code` (mono, 14/22) no lugar do `text-meta` da raiz e do
        // `leading-relaxed` do primitivo; a família do token no lugar do
        // `font-mono` dele, e o `code` de dentro a herda (sem a mono do preflight).
        className={cn(
          "text-code [&_code]:[font-family:inherit]",
          codeFamilyClass,
          classNames?.content,
        )}
      >
        {lines.map((line, index) => (
          <CodeBlockLine key={index} className={classNames?.line}>
            {line}
          </CodeBlockLine>
        ))}
      </CodeBlockContent>
    </CodeBlockRoot>
  );
}
