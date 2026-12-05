import { Tooltip } from "@geminexus/reactify/components/overlay/tooltip/tooltip";
import { cn } from "@geminexus/reactify/helpers";
import { Suspense, use, useId, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { Link } from "react-router";

import { useSiteLocale } from "../i18n";
import { pathFor } from "../lib/locale";
import { loadTypeDoc, type CodeLines, type CodeToken } from "./api-doc";
import { typeSlug } from "./type-path";

/** O endereço da página de um tipo do dicionário (pela chave), no idioma dado. */
export function typeHref(id: string, locale: string): string {
  return pathFor(typeSlug(id), locale);
}

/** Até quantas linhas da definição a prévia mostra; o resto fica na página do tipo. */
const PREVIEW_LINES = 14;

// A cor do token nos dois temas, como o `CodeBlock` do kit pinta: as
// variáveis do shiki e a classe que escolhe uma pelo tema.
const tokenClass = "text-(--shiki-light) dark:text-(--shiki-dark)";

function tokenStyle(token: CodeToken): CSSProperties | undefined {
  if (!token.light && !token.dark) return undefined;
  return { "--shiki-light": token.light, "--shiki-dark": token.dark } as CSSProperties;
}

// A prévia de um tipo (pela chave): a definição realçada, cortada em `PREVIEW_LINES`.
function TypePreview({ id }: { id: string }) {
  const doc = use(loadTypeDoc(id));
  if (!doc) return <span className="font-mono">{id}</span>;
  const lines = doc.lines.slice(0, PREVIEW_LINES);
  const cut = doc.lines.length > lines.length;
  return (
    <span className="flex flex-col gap-1 text-start">
      <Lines lines={lines} links={false} />
      {cut && <span className="font-mono text-muted-foreground">…</span>}
    </span>
  );
}

/**
 * O nome de um tipo do kit como link para a página dele, com a prévia da
 * definição no mouse e no foco. No toque, onde não há hover, o 1º toque abre
 * a prévia e o 2º segue o link. Aberta, a prévia descreve o link
 * (`aria-describedby`): o leitor de tela lê a definição, e o toque que só
 * abriu a prévia não fica mudo.
 */
function TypeLink({ token }: { token: CodeToken & { ref: string } }) {
  const { locale, messages } = useSiteLocale();
  const [open, setOpen] = useState(false);
  const touch = useRef(false);
  const previewId = useId();
  return (
    <Tooltip
      open={open}
      onOpenChange={setOpen}
      openOnClick
      side="bottom"
      align="start"
      content={
        <span id={previewId}>
          <Suspense fallback={<span>{messages.api.types.loading}</span>}>
            <TypePreview id={token.ref} />
          </Suspense>
        </span>
      }
      // A prévia é código: superfície de popover (as cores do realce são AA
      // sobre ela nos dois temas), não o balão escuro da dica comum.
      className="max-w-[min(36rem,calc(100vw-2rem))] items-start border border-border bg-popover px-3 py-2 font-mono text-meta whitespace-pre-wrap text-popover-foreground shadow-md"
      classNames={{ arrow: "bg-popover fill-popover" }}
    >
      <Link
        to={typeHref(token.ref, locale)}
        aria-describedby={open ? previewId : undefined}
        style={tokenStyle(token)}
        className={cn(
          tokenClass,
          "rounded-xs underline decoration-current/50 decoration-dotted underline-offset-[3px] hover:decoration-solid focus-visible:focus-outline",
        )}
        onPointerDown={(event) => {
          touch.current = event.pointerType === "touch";
        }}
        // O teclado não é toque: o Enter depois de um toque navega.
        onKeyDown={() => {
          touch.current = false;
        }}
        onClick={(event) => {
          // O 1º toque só abre a prévia (o `Tooltip` do kit a mantém aberta).
          if (touch.current && !open) {
            event.preventDefault();
            setOpen(true);
          }
        }}
      >
        {token.text}
      </Link>
    </Tooltip>
  );
}

/**
 * Os tokens de uma linha, pintados pelo tema; com `links`, o tipo do kit
 * vira link com prévia. Para quem monta a própria moldura (a página do tipo,
 * no bloco de código do kit).
 */
export function CodeLineTokens({ tokens, links = true }: { tokens: CodeToken[]; links?: boolean }) {
  return tokens.map((token, index): ReactNode => {
    if (token.ref && links) {
      return <TypeLink key={index} token={token as CodeToken & { ref: string }} />;
    }
    const style = tokenStyle(token);
    return style ? (
      <span key={index} style={style} className={tokenClass}>
        {token.text}
      </span>
    ) : (
      token.text
    );
  });
}

function Lines({ lines, links }: { lines: CodeLines; links: boolean }) {
  return lines.map((line, at) => (
    <span key={at} className="block">
      <CodeLineTokens tokens={line} links={links} />
    </span>
  ));
}

export interface TypeExpressionProps {
  /** O trecho como texto: sai assim, sem cor, quando não há `lines`. */
  code: string;
  /** O trecho realçado no build (`ApiDoc.highlight[code]`, `TypeDoc.lines`). */
  lines?: CodeLines;
  /** Os nomes de tipo do kit viram link com prévia. Padrão: `true`. */
  links?: boolean;
  className?: string;
}

/**
 * Um trecho de código da API (tipo, padrão, assinatura, uso) com as cores
 * dos blocos de código do site; cada tipo do kit é um link para a página
 * dele, com a prévia da definição. Quebra a linha longa sem cortar.
 *
 * @example <TypeExpression code={prop.type} lines={doc.highlight?.[prop.type]} />
 */
export function TypeExpression({ code, lines, links = true, className }: TypeExpressionProps) {
  return (
    <code
      className={cn(
        "font-mono text-meta [overflow-wrap:anywhere] whitespace-pre-wrap text-foreground",
        className,
      )}
    >
      {lines ? <Lines lines={lines} links={links} /> : code}
    </code>
  );
}
