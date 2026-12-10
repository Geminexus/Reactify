import {
  Children,
  createContext,
  isValidElement,
  lazy,
  Suspense,
  useContext,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";
import type { Components, ExtraProps } from "react-markdown";

import type {
  MarkdownExternalLinks,
  MarkdownPart,
  MarkdownSlotProps,
  MarkdownSlotVars,
} from "./markdown";
import { useOverflowEdges } from "../../../hooks/use-overflow-edges";
import { isExternalHref } from "../../../lib/active-path";
import { anchorLink } from "../../../lib/anchor-link";
import {
  mergeSlotProps,
  renderSlot,
  type ClassNames,
  type Slots,
} from "../../../lib/customization";
import { useKit, type LinkRenderer } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

// O shiki só carrega quando aparece o primeiro bloco de código: a maioria das
// respostas não tem código, e o motor de destaque não entra no pacote da tela.
const CodeBlock = lazy(() =>
  import("../code-block/code-block").then((module) => ({
    default: module.CodeBlock,
  })),
);

/**
 * O que o `Markdown` em uso entrega aos elementos: classes, slots, a regra de
 * imagem e a aba dos links externos.
 */
export interface MarkdownCustomization {
  classNames?: ClassNames<MarkdownPart>;
  slots?: Slots<MarkdownSlotVars>;
  /** Props da subpeça `codeBlock` (o `CodeBlock` do bloco cercado). */
  codeBlockProps?: Partial<MarkdownSlotProps["codeBlock"]>;
  allowedOrigins: ReadonlyArray<string>;
  externalLabel: string;
  externalLinks: MarkdownExternalLinks;
  /** O `linkRenderer` do `KitProvider` em volta, lido pelo `Markdown` junto com as mensagens. */
  linkRenderer: LinkRenderer;
  /**
   * A origem da tela, lida pelo `Markdown` num efeito: `undefined` no
   * servidor e no primeiro render do cliente.
   */
  pageOrigin?: string;
}

// Os elementos leem a customização por contexto, e não por fechamento: o mapa
// de `components` do react-markdown é fixo, então mudar (ou recriar igual) as
// `classNames` e os `slots` nunca troca o tipo dos elementos nem remonta o que
// já está na tela (o bloco de código, a caixa da tarefa) durante o stream.
export const MarkdownCustomizationContext = createContext<MarkdownCustomization>({
  allowedOrigins: [],
  externalLabel: "",
  externalLinks: "new-tab",
  linkRenderer: anchorLink,
});

type HastNode = NonNullable<ExtraProps["node"]>;

interface ElementProps {
  children?: ReactNode;
  className?: string;
  node?: HastNode;
  style?: CSSProperties;
}

/** Texto puro de um nó (o conteúdo do `<code>` dentro do `<pre>`). */
function hastText(node: HastNode | HastNode["children"][number]): string {
  if (node.type === "text") return node.value;
  if ("children" in node) return node.children.map((child) => hastText(child)).join("");
  return "";
}

/** O `<code>` filho do `<pre>`: a linguagem vem da classe `language-*`. */
function codeOf(pre: HastNode | undefined): MarkdownSlotVars["codeBlock"] {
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

/**
 * Enquanto o shiki carrega: o mesmo texto, no mesmo espaço, sem cor. Em tela
 * estreita o código transborda e o bloco rola: ele entra no Tab (como o
 * `CodeBlockContent`) e ganha nome, para o leitor de tela dizer o que é.
 */
function CodeFallback({
  code,
  language,
  className,
}: {
  code: string;
  language?: string;
  className?: string;
}) {
  const { messages } = useKit();
  return (
    <pre
      role="group"
      aria-label={messages.codeBlock(language)}
      tabIndex={0}
      className={cn(
        "overflow-auto rounded-xl border border-input p-4 font-mono text-meta leading-relaxed",
        className,
      )}
    >
      <code>{code}</code>
    </pre>
  );
}

/**
 * Caixa da lista de tarefas do GFM (`- [x]`): continua o `<input>` nativo
 * (desabilitado, só leitura), com o desenho do `Checkbox` do kit (mesmos
 * tokens de borda, fundo e visto) no lugar do cinza do navegador.
 */
function TaskCheckbox({
  checked,
  disabled,
  className,
}: {
  checked?: boolean;
  disabled?: boolean;
  className?: string;
}) {
  const { icons } = useKit();
  return (
    <span className="relative mt-1 inline-flex size-4 shrink-0">
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        readOnly
        className={cn(
          "peer size-4 appearance-none rounded-xs border border-input bg-transparent shadow-xs checked:border-primary checked:bg-primary dark:bg-input/30 dark:checked:bg-primary",
          className,
        )}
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

// Partes desenhadas pela própria tag, só com o conteúdo como variável.
type PlainPart =
  | "h1"
  | "h2"
  | "h3"
  | "h4"
  | "h5"
  | "h6"
  | "ol"
  | "strong"
  | "em"
  | "del"
  | "blockquote"
  | "code"
  | "thead"
  | "tr";

const plainClasses: Record<PlainPart, string> = {
  h1: "pt-2 text-heading text-balance text-foreground first:pt-0",
  h2: "pt-1.5 text-title text-balance text-foreground first:pt-0",
  h3: "pt-1 text-ui font-semibold text-foreground first:pt-0",
  h4: "text-ui font-semibold text-foreground",
  // Os dois menores descem ao tamanho do texto de apoio; o h6 se separa do h5
  // pela cor, não por um tamanho abaixo do legível.
  h5: "text-meta font-semibold text-foreground",
  h6: "text-meta font-semibold text-muted-foreground",
  ol: "flex list-decimal flex-col gap-1 pl-5",
  strong: "font-semibold",
  em: "italic",
  del: "text-muted-foreground line-through",
  blockquote: "flex flex-col gap-2 border-l-2 border-border pl-4 text-muted-foreground",
  // Só o código inline chega aqui: o de bloco é desenhado pelo `pre`.
  code: "rounded-xs bg-muted px-1 py-px font-mono text-[0.875em]",
  thead: "bg-muted",
  tr: "",
};

function plainElement(part: PlainPart) {
  const Tag = part;
  return function MarkdownPlainElement({ children }: ElementProps) {
    const { slots, classNames } = useContext(MarkdownCustomizationContext);
    return renderSlot(slots?.[part], { children }, () => (
      <Tag className={cn(plainClasses[part], classNames?.[part]) || undefined}>{children}</Tag>
    ));
  };
}

// Em lista de tarefas solta, a caixa chega dentro do primeiro parágrafo do
// item: ele vira o label, para a caixa ter o texto do item como nome.
function MarkdownParagraph({ children, node }: ElementProps) {
  const { slots, classNames } = useContext(MarkdownCustomizationContext);
  const task = startsWithCheckbox(node);
  return renderSlot(slots?.p, { children, task }, () =>
    task ? (
      <label className={cn("flex items-start gap-2 text-pretty", classNames?.p)}>{children}</label>
    ) : (
      <p className={cn("text-pretty", classNames?.p)}>{children}</p>
    ),
  );
}

// Lista de tarefas do GFM (`contains-task-list` / `task-list-item`): a caixa
// faz o papel do marcador, então o item perde o ponto e o recuo.
function MarkdownUnorderedList({ children, className }: ElementProps) {
  const { slots, classNames } = useContext(MarkdownCustomizationContext);
  return renderSlot(slots?.ul, { children }, () => (
    <ul
      className={cn(
        "flex flex-col gap-1",
        className?.includes("contains-task-list") ? "list-none" : "list-disc pl-5",
        classNames?.ul,
      )}
    >
      {children}
    </ul>
  ));
}

// No item de tarefa, o `<label>` dá à caixa o texto do item como nome: sem
// ele o leitor de tela anuncia só "caixa de seleção, marcada". Só o texto em
// linha do próprio item entra no label (que só aceita conteúdo de frase): a
// sublista e os blocos ficam fora, senão o nome da caixa de fora levaria o
// texto das subtarefas. Em lista solta a caixa vem dentro do `<p>`, e quem
// vira label é o parágrafo (ver `MarkdownParagraph`).
function taskItem(children: ReactNode, className: string | undefined) {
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
    <li className={cn("flex flex-col gap-1", className)}>
      {head}
      {blocks.length > 0 && <div className="flex flex-col gap-1 pl-6">{blocks}</div>}
    </li>
  );
}

function MarkdownListItem({ children, className }: ElementProps) {
  const { slots, classNames } = useContext(MarkdownCustomizationContext);
  const task = className?.includes("task-list-item") ?? false;
  return renderSlot(slots?.li, { children, task }, () =>
    task ? (
      taskItem(children, classNames?.li)
    ) : (
      <li className={cn("pl-0.5 marker:text-muted-foreground", classNames?.li)}>{children}</li>
    ),
  );
}

function MarkdownInput({ type, checked, disabled }: ComponentProps<"input">) {
  const { slots, classNames } = useContext(MarkdownCustomizationContext);
  if (type !== "checkbox") return <input type={type} disabled={disabled} />;
  return renderSlot(slots?.taskCheckbox, { checked: checked === true }, () => (
    <TaskCheckbox checked={checked} disabled={disabled} className={classNames?.taskCheckbox} />
  ));
}

/**
 * O link sai do app: tem esquema ou outro host (`isExternalHref`) e não é da
 * origem da tela. Antes da montagem (`pageOrigin` sem valor) todo absoluto
 * conta como de fora, igual no servidor e na hidratação.
 */
function leavesApp(href: string, pageOrigin: string | undefined): boolean {
  if (!isExternalHref(href)) return false;
  if (pageOrigin === undefined) return true;
  try {
    return new URL(href, `${pageOrigin}/`).origin !== pageOrigin;
  } catch {
    return true;
  }
}

/**
 * Todo link do texto passa pelo `linkRenderer` do kit (o router do app). O
 * que sai do app abre em nova aba com `rel="noreferrer noopener"`, a menos
 * que `externalLinks` seja `"same-tab"`; o da mesma origem abre na mesma aba.
 */
function useMarkdownLink() {
  const { externalLinks, linkRenderer, pageOrigin } = useContext(MarkdownCustomizationContext);
  return (href: string | undefined, children: ReactNode, className: string) => {
    // Sem destino (o `javascript:` descartado pela regra de URL): só o texto.
    if (!href) return <a className={className}>{children}</a>;
    const newTab = externalLinks === "new-tab" && leavesApp(href, pageOrigin);
    return linkRenderer(href, children, {
      className,
      ...(newTab && { target: "_blank", rel: "noreferrer noopener" }),
    });
  };
}

function MarkdownLink({ children, href }: ElementProps & { href?: string }) {
  const { slots, classNames } = useContext(MarkdownCustomizationContext);
  const link = useMarkdownLink();
  return renderSlot(slots?.a, { href, children }, () =>
    link(href, children, cn(linkClass, classNames?.a)),
  );
}

function MarkdownRule() {
  const { slots, classNames } = useContext(MarkdownCustomizationContext);
  return renderSlot(slots?.hr, {}, () => <hr className={cn("border-border", classNames?.hr)} />);
}

function MarkdownCode({ node }: ElementProps) {
  const { slots, classNames, codeBlockProps } = useContext(MarkdownCustomizationContext);
  const vars = codeOf(node);
  // `classNames.codeBlock` é a camada mais fraca; o `slotProps` a soma e vence.
  const look = mergeSlotProps<MarkdownSlotProps["codeBlock"]>(
    { className: classNames?.codeBlock },
    codeBlockProps,
  );
  return renderSlot(slots?.codeBlock, vars, () => (
    <Suspense
      fallback={
        <CodeFallback code={vars.code} language={vars.language} className={look.className} />
      }
    >
      <CodeBlock code={vars.code} language={vars.language} {...look} />
    </Suspense>
  ));
}

// A moldura com rolagem fica em volta da tabela; `classNames.table` vai na
// `<table>`. Estilize a moldura por `classNames.tableFrame`; para trocá-la,
// use o slot `table` (e `renderDefault()` dentro).
function MarkdownTable({ children }: ElementProps) {
  const { slots, classNames } = useContext(MarkdownCustomizationContext);
  return renderSlot(slots?.table, { children }, () => (
    <ScrollFrame className={classNames?.tableFrame} borderClassName={classNames?.tableBorder}>
      <table className={cn("w-full border-collapse text-left text-meta", classNames?.table)}>
        {children}
      </table>
    </ScrollFrame>
  ));
}

// A moldura da tabela. Larga demais, ela rola e vira uma parada de Tab (as
// setas rolam), uma região com nome, para o teclado alcançar o que não cabe.
// A ponta que esconde coluna esmaece (a máscara do ButtonToggle) e se marca em
// `data-scroll-start` e `data-scroll-end`.
function ScrollFrame({
  children,
  className,
  borderClassName,
}: {
  children: ReactNode;
  className?: string;
  borderClassName?: string;
}) {
  const { messages } = useKit();
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const { edges, measure } = useOverflowEdges(frame, children);
  const scrolls = edges.start || edges.end;
  return (
    // O fio fica numa caixa de fora: a máscara esmaece só o que rola, não a borda.
    <div
      data-slot="markdown-table-border"
      className={cn("max-w-full rounded-xl border border-border", borderClassName)}
    >
      <div
        ref={setFrame}
        data-slot="markdown-table-frame"
        onScroll={measure}
        tabIndex={scrolls ? 0 : undefined}
        role={scrolls ? "region" : undefined}
        aria-label={scrolls ? messages.scrollableTable : undefined}
        data-scroll-start={edges.start || undefined}
        data-scroll-end={edges.end || undefined}
        className={cn(
          "max-w-full overflow-x-auto rounded-xl [--fade-end:0px] [--fade-start:0px] [mask-image:linear-gradient(to_right,transparent,black_var(--fade-start),black_calc(100%-var(--fade-end)),transparent)] focus-visible:focus-outline-inset data-scroll-end:[--fade-end:--spacing(6)] data-scroll-start:[--fade-start:--spacing(6)]",
          className,
        )}
      >
        {children}
      </div>
    </div>
  );
}

// Coluna alinhada à direita é de número (valor, quantidade): não quebra
// linha no meio ("R$" sozinho); a tabela já rola na moldura.
const isNumericColumn = (style: CSSProperties | undefined) => style?.textAlign === "right";

function MarkdownHeaderCell({ children, style }: ElementProps) {
  const { slots, classNames } = useContext(MarkdownCustomizationContext);
  return renderSlot(slots?.th, { children, style }, () => (
    <th
      style={style}
      className={cn(
        "border-b border-border px-3 py-2 font-semibold text-foreground",
        isNumericColumn(style) && "whitespace-nowrap",
        classNames?.th,
      )}
    >
      {children}
    </th>
  ));
}

function MarkdownCell({ children, style }: ElementProps) {
  const { slots, classNames } = useContext(MarkdownCustomizationContext);
  return renderSlot(slots?.td, { children, style }, () => (
    <td
      style={style}
      className={cn(
        "border-b border-border px-3 py-2 align-top tabular-nums",
        isNumericColumn(style) && "whitespace-nowrap",
        classNames?.td,
      )}
    >
      {children}
    </td>
  ));
}

// Origem de mentira para resolver URL relativa sem ler a página: o parser é o
// mesmo do navegador, então `/\outro.site/x.png` sai com a origem de fora,
// como sairia na tela. O domínio `.invalid` nunca resolve.
const relativeBase = "https://pagina.invalid";

/**
 * A imagem só carrega da mesma origem da tela ou de uma origem permitida.
 * Imagem de fora carregaria sozinha ao abrir a mensagem (pixel de rastreio,
 * IP de quem lê vazado para terceiros); ela vira um link que a pessoa abre se
 * quiser. URL relativa conta como mesma origem. `pageOrigin` só existe depois
 * da montagem: sem ele, a URL absoluta da própria origem fica como link.
 */
function isAllowedImage(
  src: string,
  allowedOrigins: ReadonlyArray<string>,
  pageOrigin: string | undefined,
): boolean {
  let url: URL;
  try {
    url = new URL(src, `${relativeBase}/`);
  } catch {
    return false;
  }
  if (url.protocol !== "http:" && url.protocol !== "https:") return false;
  if (url.origin === relativeBase) return true;
  return url.origin === pageOrigin || allowedOrigins.includes(url.origin);
}

// O padrão decide pela regra de origem: um slot que embrulha `renderDefault()`
// nunca carrega imagem de fora, e `vars.allowed` diz a decisão.
function MarkdownImage({ src, alt }: { src?: unknown; alt?: string }) {
  const { slots, classNames, allowedOrigins, externalLabel, pageOrigin } = useContext(
    MarkdownCustomizationContext,
  );
  const link = useMarkdownLink();
  if (typeof src !== "string" || src === "") return null;
  const allowed = isAllowedImage(src, allowedOrigins, pageOrigin);
  return renderSlot(slots?.img, { src, alt: alt ?? "", allowed }, () =>
    allowed ? (
      <img
        src={src}
        alt={alt ?? ""}
        loading="lazy"
        className={cn("max-w-full rounded-xl border border-border", classNames?.img)}
      />
    ) : (
      link(src, alt || externalLabel, cn(linkClass, classNames?.a))
    ),
  );
}

/** O mapa fixo do react-markdown: cada elemento lê a customização do contexto. */
export const markdownComponents: Components = {
  h1: plainElement("h1"),
  h2: plainElement("h2"),
  h3: plainElement("h3"),
  h4: plainElement("h4"),
  h5: plainElement("h5"),
  h6: plainElement("h6"),
  p: MarkdownParagraph,
  ul: MarkdownUnorderedList,
  ol: plainElement("ol"),
  li: MarkdownListItem,
  input: MarkdownInput,
  strong: plainElement("strong"),
  em: plainElement("em"),
  del: plainElement("del"),
  a: MarkdownLink,
  blockquote: plainElement("blockquote"),
  hr: MarkdownRule,
  pre: MarkdownCode,
  code: plainElement("code"),
  table: MarkdownTable,
  thead: plainElement("thead"),
  tr: plainElement("tr"),
  th: MarkdownHeaderCell,
  td: MarkdownCell,
  img: MarkdownImage,
};
