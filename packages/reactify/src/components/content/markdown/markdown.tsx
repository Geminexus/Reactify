import { Children, isValidElement, lazy, Suspense, useMemo, type ReactNode } from "react";
import ReactMarkdown, { type Components, type ExtraProps } from "react-markdown";
import remarkGfm from "remark-gfm";

import { closePartialMarkdown } from "./close-partial-markdown";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";

// O shiki só carrega quando aparece o primeiro bloco de código: a maioria das
// respostas não tem código, e o motor de destaque não entra no pacote da tela.
const CodeBlock = lazy(() =>
  import("../code-block/code-block").then((module) => ({
    default: module.CodeBlock,
  })),
);

export interface MarkdownProps {
  /** O texto em Markdown (com GFM: tabelas, listas de tarefas, riscado). */
  children: string;
  /**
   * O texto ainda está chegando: o fim pela metade (cerca de código aberta,
   * tabela sem a linha separadora) é tratado para não quebrar o layout nem
   * piscar o que já apareceu.
   */
  streaming?: boolean;
  /** Classes extras na raiz do texto (largura, margem). */
  className?: string;
  /**
   * Origens (`https://arquivos.exemplo.com`) de onde imagens podem carregar,
   * além da própria origem da tela. Imagem de outra origem vira link.
   */
  allowedImageOrigins?: ReadonlyArray<string>;
}

const noOrigins: ReadonlyArray<string> = [];

type HastNode = NonNullable<ExtraProps["node"]>;

/** Texto puro de um nó (o conteúdo do `<code>` dentro do `<pre>`). */
function hastText(node: HastNode | HastNode["children"][number]): string {
  if (node.type === "text") return node.value;
  if ("children" in node) return node.children.map((child) => hastText(child)).join("");
  return "";
}

/** O `<code>` filho do `<pre>`: a linguagem vem da classe `language-*`. */
function codeOf(pre: HastNode | undefined): { code: string; language?: string } {
  const child = pre?.children.find((node) => node.type === "element" && node.tagName === "code");
  if (!child || child.type !== "element") return { code: pre ? hastText(pre) : "" };
  const classes = child.properties.className;
  const language = (Array.isArray(classes) ? classes : [])
    .map(String)
    .find((name) => name.startsWith("language-"))
    ?.slice("language-".length);
  // O parser deixa um "\n" no fim do conteúdo do bloco.
  return { code: hastText(child).replace(/\n$/, ""), language };
}

/** O parágrafo começa pela caixa de uma tarefa (item de lista solta). */
function startsWithCheckbox(node: HastNode | undefined): boolean {
  const first = node?.children.find((child) => child.type !== "text" || child.value.trim());
  return (
    first?.type === "element" && first.tagName === "input" && first.properties.type === "checkbox"
  );
}

// Blocos que não cabem num `<label>` (só conteúdo de frase).
const blockTags: ReadonlySet<string> = new Set([
  "ul",
  "ol",
  "p",
  "pre",
  "blockquote",
  "table",
  "hr",
]);

/** Filho do item desenhado por um bloco: o react-markdown passa o nó hast em `node`. */
function isBlockElement(child: ReactNode): boolean {
  if (!isValidElement<{ node?: HastNode }>(child)) return false;
  const tag = child.props.node?.tagName;
  return tag !== undefined && blockTags.has(tag);
}

/** Algo que aparece na tela (o parser deixa "\n" soltos entre os filhos). */
function isVisibleNode(child: ReactNode): boolean {
  return typeof child === "string" ? child.trim() !== "" : child !== null && child !== undefined;
}

/** Enquanto o shiki carrega: o mesmo texto, no mesmo espaço, sem cor. */
function CodeFallback({ code }: { code: string }) {
  return (
    <pre className="overflow-auto rounded-xl border border-input p-4 font-mono text-meta leading-relaxed">
      <code>{code}</code>
    </pre>
  );
}

/**
 * Caixa da lista de tarefas do GFM (`- [x]`): continua o `<input>` nativo
 * (desabilitado, só leitura), com o desenho do `Checkbox` do kit (mesmos
 * tokens de borda, fundo e visto) no lugar do cinza do navegador.
 */
function TaskCheckbox({ checked, disabled }: { checked?: boolean; disabled?: boolean }) {
  const { icons } = useKit();
  return (
    <span className="relative mt-1 inline-flex size-4 shrink-0">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        readOnly
        className="peer size-4 appearance-none rounded-xs border border-input bg-transparent shadow-xs checked:border-primary checked:bg-primary dark:bg-input/30 dark:checked:bg-primary"
      />
      <span
        aria-hidden
        className="pointer-events-none absolute inset-0 hidden place-content-center text-primary-foreground peer-checked:grid [&>svg]:size-3.5"
      >
        {icons.check}
      </span>
    </span>
  );
}

const linkClass =
  "rounded-sm text-foreground underline decoration-brand underline-offset-4 hover:decoration-2 focus-visible:focus-outline";

const components: Components = {
  h1: ({ children }) => (
    <h1 className="pt-2 text-heading text-balance text-foreground first:pt-0">{children}</h1>
  ),
  h2: ({ children }) => (
    <h2 className="pt-1.5 text-title text-balance text-foreground first:pt-0">{children}</h2>
  ),
  h3: ({ children }) => (
    <h3 className="pt-1 text-ui font-semibold text-foreground first:pt-0">{children}</h3>
  ),
  h4: ({ children }) => <h4 className="text-ui font-semibold text-foreground">{children}</h4>,
  // Em lista de tarefas solta, a caixa chega dentro do primeiro parágrafo do
  // item: ele vira o label, para a caixa ter o texto do item como nome.
  p: ({ children, node }) =>
    startsWithCheckbox(node) ? (
      <label className="flex items-start gap-2 text-pretty">{children}</label>
    ) : (
      <p className="text-pretty">{children}</p>
    ),
  // Lista de tarefas do GFM (`contains-task-list` / `task-list-item`): a caixa
  // faz o papel do marcador, então o item perde o ponto e o recuo.
  ul: ({ children, className }) => (
    <ul
      className={cn(
        "flex flex-col gap-1",
        className?.includes("contains-task-list") ? "list-none" : "list-disc pl-5",
      )}
    >
      {children}
    </ul>
  ),
  ol: ({ children }) => <ol className="flex list-decimal flex-col gap-1 pl-5">{children}</ol>,
  // No item de tarefa, o `<label>` dá à caixa o texto do item como nome: sem
  // ele o leitor de tela anuncia só "caixa de seleção, marcada". Só o texto em
  // linha do próprio item entra no label (que só aceita conteúdo de frase): a
  // sublista e os blocos ficam fora, senão o nome da caixa de fora levaria o
  // texto das subtarefas. Em lista solta a caixa vem dentro do `<p>`, e quem
  // vira label é o parágrafo (ver `p`).
  li: ({ children, className }) => {
    if (!className?.includes("task-list-item")) {
      return <li className="pl-0.5 marker:text-muted-foreground">{children}</li>;
    }
    const parts = Children.toArray(children);
    const firstBlock = parts.findIndex(isBlockElement);
    const inline = firstBlock === -1 ? parts : parts.slice(0, firstBlock);
    // Os "\n" soltos entre blocos não contam (os de dentro do texto, sim).
    const blocks = firstBlock === -1 ? [] : parts.slice(firstBlock).filter(isVisibleNode);
    // A cabeça do item é o label (texto em linha) ou, em lista solta, o
    // primeiro parágrafo; o resto recua até o texto, alinhado depois da caixa.
    const head = inline.some(isVisibleNode) ? (
      <label className="flex items-start gap-2">{inline}</label>
    ) : (
      blocks.shift()
    );
    return (
      <li className="flex flex-col gap-1">
        {head}
        {blocks.length > 0 && <div className="flex flex-col gap-1 pl-6">{blocks}</div>}
      </li>
    );
  },
  input: ({ type, checked, disabled }) =>
    type === "checkbox" ? (
      <TaskCheckbox checked={checked} disabled={disabled} />
    ) : (
      <input type={type} disabled={disabled} />
    ),
  strong: ({ children }) => <strong className="font-semibold">{children}</strong>,
  a: ({ children, href }) => (
    <a href={href} target="_blank" rel="noreferrer noopener" className={linkClass}>
      {children}
    </a>
  ),
  blockquote: ({ children }) => (
    <blockquote className="flex flex-col gap-2 border-l-2 border-border pl-4 text-muted-foreground">
      {children}
    </blockquote>
  ),
  hr: () => <hr className="border-border" />,
  pre: ({ node }) => {
    const { code, language } = codeOf(node);
    return (
      <Suspense fallback={<CodeFallback code={code} />}>
        <CodeBlock code={code} language={language} />
      </Suspense>
    );
  },
  // Só o código inline chega aqui: o de bloco é desenhado pelo `pre`.
  code: ({ children }) => (
    <code className="rounded-xs bg-muted px-1 py-px font-mono text-[0.875em]">{children}</code>
  ),
  table: ({ children }) => (
    <div className="max-w-full overflow-x-auto rounded-xl border border-border">
      <table className="w-full border-collapse text-left text-meta">{children}</table>
    </div>
  ),
  thead: ({ children }) => <thead className="bg-muted">{children}</thead>,
  th: ({ children, style }) => (
    <th style={style} className="border-b border-border px-3 py-2 font-semibold text-foreground">
      {children}
    </th>
  ),
  td: ({ children, style }) => (
    <td style={style} className="border-b border-border px-3 py-2 align-top tabular-nums">
      {children}
    </td>
  ),
};

const remarkPlugins = [remarkGfm];

/**
 * A imagem só carrega da mesma origem da tela ou de uma origem permitida.
 * Imagem de fora carregaria sozinha ao abrir a mensagem (pixel de rastreio,
 * IP de quem lê vazado para terceiros); ela vira um link que a pessoa abre se
 * quiser. URL relativa resolve contra a página e conta como mesma origem.
 */
function isAllowedImage(src: string, allowedOrigins: ReadonlyArray<string>): boolean {
  let url: URL;
  try {
    url = new URL(src, window.location.href);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  return url.origin === window.location.origin || allowedOrigins.includes(url.origin);
}

function imageRenderer(
  allowedOrigins: ReadonlyArray<string>,
  externalLabel: string,
): Components["img"] {
  return function MarkdownImage({ src, alt }) {
    if (typeof src !== "string" || src === "") return null;
    if (!isAllowedImage(src, allowedOrigins)) {
      return (
        <a href={src} target="_blank" rel="noreferrer noopener" className={linkClass}>
          {alt || externalLabel}
        </a>
      );
    }
    return (
      <img
        src={src}
        alt={alt ?? ""}
        loading="lazy"
        className="max-w-full rounded-xl border border-border"
      />
    );
  };
}

/**
 * Markdown (mensagem de conversa, descrição de produto, arquivo .md). É o
 * único renderizador do kit; quem exibe texto em stream compõe esta peça.
 *
 * HTML cru no texto não é executado: sai como texto (sem `rehype-raw`), e
 * links `javascript:` são descartados pela regra de URL do `react-markdown`.
 * Imagem só carrega da mesma origem ou de `allowedImageOrigins`; a de fora vira
 * link.
 * Links abrem em nova aba com `rel="noreferrer noopener"`.
 */
export function Markdown({
  children,
  streaming = false,
  className,
  allowedImageOrigins = noOrigins,
}: MarkdownProps) {
  const allowedKey = allowedImageOrigins.join(" ");
  const { messages } = useKit();
  const externalLabel = messages.externalImage;
  const rendered = useMemo(
    () => ({
      ...components,
      img: imageRenderer(allowedKey ? allowedKey.split(" ") : [], externalLabel),
    }),
    [allowedKey, externalLabel],
  );
  const source = useMemo(
    () => (streaming ? closePartialMarkdown(children) : children),
    [children, streaming],
  );

  return (
    <div
      data-slot="markdown"
      aria-busy={streaming || undefined}
      className={cn(
        "flex max-w-full min-w-0 flex-col gap-3 text-body break-words text-foreground",
        className,
      )}
    >
      <ReactMarkdown remarkPlugins={remarkPlugins} components={rendered}>
        {source}
      </ReactMarkdown>
    </div>
  );
}
