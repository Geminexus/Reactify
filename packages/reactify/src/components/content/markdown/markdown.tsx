import {
  Component,
  lazy,
  Suspense,
  useEffect,
  useMemo,
  useState,
  type ComponentPropsWithRef,
  type CSSProperties,
  type ReactNode,
} from "react";

import { closePartialMarkdown } from "./close-partial-markdown";
import { warnOnce } from "../../../lib/dev-warning";
import type { MarkdownCustomization } from "./markdown-elements";
import type { CodeBlockPart } from "../code-block/code-block";
import type { ClassNames, SlotProps, Slots, StateAttribute } from "../../../lib/customization";
import type { CodeTheme } from "../../../lib/highlighter";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/**
 * As partes do Markdown, uma por elemento desenhado. `codeBlock` é o bloco
 * cercado (o `CodeBlock` do kit); `code` é só o código em linha;
 * `taskCheckbox` é a caixa da lista de tarefas; `tableBorder` é o fio de
 * fora da tabela e `tableFrame`, a moldura que rola dentro dele (sem slot: o
 * slot `table` embrulha os dois).
 */
export const markdownParts = [
  "h1",
  "h2",
  "h3",
  "h4",
  "h5",
  "h6",
  "p",
  "ul",
  "ol",
  "li",
  "a",
  "strong",
  "em",
  "del",
  "blockquote",
  "hr",
  "code",
  "codeBlock",
  "table",
  "tableBorder",
  "tableFrame",
  "thead",
  "tr",
  "th",
  "td",
  "img",
  "taskCheckbox",
] as const;

export type MarkdownPart = (typeof markdownParts)[number];

/**
 * Os atributos `data-*` estáveis do Markdown (`StateAttribute`). Ficam na
 * moldura que rola da tabela, a parte `tableFrame`.
 */
export const markdownStates = [
  {
    part: "tableFrame",
    attr: "data-scroll-start",
    when: "A tabela não cabe e há coluna escondida antes da vista (a moldura rola).",
  },
  {
    part: "tableFrame",
    attr: "data-scroll-end",
    when: "A tabela não cabe e há coluna escondida depois da vista (a moldura rola).",
  },
] as const satisfies readonly StateAttribute<MarkdownPart>[];

type ChildrenVars = { children: ReactNode };

/**
 * Variáveis de cada slot: as props que o react-markdown entrega ao elemento,
 * sem `node`. Uma chave por `MarkdownPart`.
 */
export interface MarkdownSlotVars {
  h1: ChildrenVars;
  h2: ChildrenVars;
  h3: ChildrenVars;
  h4: ChildrenVars;
  h5: ChildrenVars;
  h6: ChildrenVars;
  /**
   * `task`: o parágrafo é a cabeça de um item de tarefa em lista solta e
   * contém a caixa. Nesse caso chame `renderDefault()`: é ele que vira o
   * `<label>` que dá à caixa o texto do item como nome acessível.
   */
  p: ChildrenVars & { task: boolean };
  ul: ChildrenVars;
  ol: ChildrenVars;
  /**
   * `task`: o item é de uma lista de tarefas. Nesse caso chame
   * `renderDefault()` (embrulhado, se quiser): é ele que monta o `<label>` com
   * só o texto do próprio item, o nome acessível da caixa.
   */
  li: ChildrenVars & { task: boolean };
  a: { href?: string; children: ReactNode };
  strong: ChildrenVars;
  /** Ênfase (`*texto*`). */
  em: ChildrenVars;
  /** Riscado do GFM (`~~texto~~`). */
  del: ChildrenVars;
  blockquote: ChildrenVars;
  hr: Record<string, never>;
  code: ChildrenVars;
  codeBlock: { code: string; language?: string };
  table: ChildrenVars;
  thead: ChildrenVars;
  tr: ChildrenVars;
  th: ChildrenVars & { style?: CSSProperties };
  td: ChildrenVars & { style?: CSSProperties };
  /** `allowed`: a origem passa pela regra de imagens (`allowedImageOrigins`). */
  img: { src: string; alt: string; allowed: boolean };
  taskCheckbox: { checked: boolean };
}

/**
 * A subpeça do kit que o `Markdown` desenha, para o `slotProps`. Soma às
 * `classNames` e aos padrões do `CodeBlock` (`KitDefaults`).
 */
export interface MarkdownSlotProps {
  /**
   * O `CodeBlock` do bloco cercado: `theme`, `className` e `classNames` (as
   * partes do `CodeBlock`). O `className` soma ao de `classNames.codeBlock`.
   */
  codeBlock: {
    theme?: CodeTheme;
    className?: string;
    classNames?: ClassNames<CodeBlockPart>;
  };
}

export interface MarkdownProps
  extends Omit<ComponentPropsWithRef<"div">, "children">, KitCommonProps {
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
   * Classes por elemento (`MarkdownPart`), somadas às do padrão. Em
   * `codeBlock`, viram o `className` do `CodeBlock`; em `table`, vão na
   * `<table>`, em `tableFrame`, na moldura com rolagem que a envolve e em
   * `tableBorder`, no fio de fora; a
   * imagem de fora, que vira link, recebe as de `a`.
   */
  classNames?: ClassNames<MarkdownPart>;
  /**
   * Renderizador por elemento. **Exceção declarada do kit:** aqui o slot troca
   * o elemento inteiro, não só o conteúdo. Para embrulhar sem perder o padrão
   * (rolagem da tabela, `rel` do link, regra de imagem, `<label>` da tarefa),
   * chame `renderDefault()` dentro da função. `null` não desenha o elemento.
   *
   * Em `p` e `li`, quando `vars.task` é verdadeiro, chame `renderDefault()`:
   * sem ele a caixa da tarefa perde o nome acessível. Em `img`, o padrão
   * respeita a regra de origem (imagem de fora vira link) e `vars.allowed` diz
   * a decisão; um slot que desenha a própria `<img>` assume esse risco.
   */
  slots?: Slots<MarkdownSlotVars>;
  /**
   * Props da subpeça `codeBlock` (`MarkdownSlotProps`), somadas às do kit.
   *
   * @example
   * <Markdown slotProps={{ codeBlock: { classNames: { header: "bg-muted" } } }}>{texto}</Markdown>
   */
  slotProps?: SlotProps<MarkdownSlotProps>;
  /**
   * Origens (`https://arquivos.exemplo.com`) de onde imagens podem carregar,
   * além da própria origem da tela. Imagem de outra origem vira link.
   */
  allowedImageOrigins?: ReadonlyArray<string>;
  /**
   * Onde abre o link externo (com esquema, como `https://`): `"new-tab"`
   * (padrão) abre em nova aba com `rel="noreferrer noopener"`; `"same-tab"`
   * abre na mesma. O link relativo (`/pedidos/42`) e o absoluto da origem da
   * tela abrem sempre na mesma aba, pelo `linkRenderer` do `KitProvider` (o da
   * mesma origem, depois da montagem: no servidor ele sai como externo).
   */
  externalLinks?: MarkdownExternalLinks;
}

/** Onde abre o link externo do `Markdown`. */
export type MarkdownExternalLinks = "new-tab" | "same-tab";

const noOrigins: ReadonlyArray<string> = [];

/**
 * A origem da tela, lida num efeito: o primeiro render (no servidor e na
 * hidratação) não toca em `window` e decide igual nos dois lados. Uma leitura
 * por `Markdown`, para as imagens e os links dele.
 */
function usePageOrigin(): string | undefined {
  const [origin, setOrigin] = useState<string>();
  useEffect(() => setOrigin(window.location.origin), []);
  return origin;
}

/** Falha ao baixar o módulo do renderizador (rede, chunk ausente). */
class MarkdownLoadError extends Error {}

function createRenderer() {
  return lazy(() =>
    import("./markdown-renderer").catch((cause: unknown) => {
      // O `lazy` guarda a rejeição para sempre: a próxima montagem usa outro
      // `lazy`, que refaz o `import()`.
      currentRenderer = createRenderer();
      throw new MarkdownLoadError("Markdown: o renderizador não carregou.", { cause });
    }),
  );
}

// O `react-markdown` e o GFM carregam no primeiro `Markdown` da tela: quem
// importa o kit pela raiz não leva o renderizador sem usá-lo.
let currentRenderer = createRenderer();

interface LoadBoundaryProps {
  fallback: ReactNode;
  children: ReactNode;
}

/**
 * Falha no carregamento do renderizador fica no `Markdown`: mostra o texto
 * cru e avisa em desenvolvimento. Outro erro (de um slot, por exemplo) sobe
 * para o boundary do app, como antes.
 */
class MarkdownLoadBoundary extends Component<LoadBoundaryProps, { error: unknown }> {
  state = { error: undefined as unknown };

  static getDerivedStateFromError(error: unknown) {
    return { error };
  }

  componentDidCatch(error: unknown) {
    if (error instanceof MarkdownLoadError) {
      warnOnce(`${error.message} O texto aparece sem formatação.`);
    }
  }

  render() {
    const { error } = this.state;
    if (error === undefined) return this.props.children;
    if (error instanceof MarkdownLoadError) return this.props.fallback;
    throw error;
  }
}

/**
 * Markdown (mensagem de conversa, descrição de produto, arquivo .md). É o
 * único renderizador do kit; quem exibe texto em stream compõe esta peça.
 *
 * HTML cru no texto não é executado: sai como texto (sem `rehype-raw`), e
 * links `javascript:` são descartados pela regra de URL do `react-markdown`.
 * Imagem só carrega da mesma origem ou de `allowedImageOrigins`; a de fora vira
 * link. A origem da tela é lida depois da montagem: o primeiro render é igual
 * no servidor e no cliente.
 * Os links passam pelo `linkRenderer` do `KitProvider` (o router do app); o
 * externo abre em nova aba com `rel="noreferrer noopener"` (ver `externalLinks`).
 *
 * `className`, `classNames`, `slots` e `externalLinks` também vêm dos padrões
 * (`Markdown` em `KitDefaults`): as classes somam, e cada slot do nível mais
 * específico substitui os de fora.
 *
 * @example
 * <Markdown>{produto.descricao}</Markdown>
 */
export function Markdown(props: MarkdownProps) {
  const {
    children,
    streaming = false,
    className,
    classNames,
    slots,
    slotProps,
    allowedImageOrigins = noOrigins,
    externalLinks = "new-tab",
    ...rest
  } = useKitDefaults("Markdown", props);
  const codeBlockProps = slotProps?.codeBlock;
  const allowedKey = allowedImageOrigins.join(" ");
  const { messages, linkRenderer } = useKit();
  const externalLabel = messages.externalImage;
  const pageOrigin = usePageOrigin();
  const customization = useMemo<MarkdownCustomization>(
    () => ({
      classNames,
      slots,
      codeBlockProps,
      allowedOrigins: allowedKey ? allowedKey.split(" ") : [],
      externalLabel,
      externalLinks,
      linkRenderer,
      pageOrigin,
    }),
    [
      classNames,
      slots,
      codeBlockProps,
      allowedKey,
      externalLabel,
      externalLinks,
      linkRenderer,
      pageOrigin,
    ],
  );
  const source = useMemo(
    () => (streaming ? closePartialMarkdown(children) : children),
    [children, streaming],
  );
  // O renderizador é fixo na vida da instância; depois de uma falha, a próxima
  // montagem pega o `lazy` novo.
  const [MarkdownRenderer] = useState(() => currentRenderer);
  const raw = <div className="whitespace-pre-wrap">{children}</div>;

  return (
    <div
      {...rest}
      data-slot="markdown"
      aria-busy={streaming || undefined}
      className={cn(
        "flex max-w-full min-w-0 flex-col gap-3 text-body break-words text-foreground",
        className,
      )}
    >
      {/* Enquanto o renderizador carrega, o fonte aparece como veio, na mesma
          raiz: a primeira pintura já tem o texto, não uma caixa vazia. Se ele
          não carregar, o texto fica. */}
      <MarkdownLoadBoundary fallback={raw}>
        <Suspense fallback={raw}>
          <MarkdownRenderer source={source} customization={customization} />
        </Suspense>
      </MarkdownLoadBoundary>
    </div>
  );
}
