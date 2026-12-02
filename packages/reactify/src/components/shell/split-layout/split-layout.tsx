import { useLayoutEffect, useState, type CSSProperties, type ReactNode } from "react";

import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/** Lado que fica preso ao rolar: `start` é o conteúdo; `end`, a lateral. */
export type SplitLayoutSticky = "start" | "end";

export interface SplitLayoutProps {
  /** Coluna lateral: detalhes, metadados, resumo do pedido. */
  aside: ReactNode;
  /** Nome acessível da coluna lateral ("Resumo do pedido"). */
  asideLabel?: string;
  /**
   * Nome do conteúdo principal quando ele fica preso (`sticky="start"`) e rola
   * por dentro: aí ele recebe o Tab e vira uma região com este nome. Padrão:
   * a mensagem `splitLayoutMain` do kit ("Conteúdo principal").
   */
  mainLabel?: string;
  /**
   * Lado que acompanha a rolagem da página e fica à vista. `end` prende a
   * lateral; `start`, o conteúdo. Vale só a partir de `lg` (1024px): abaixo
   * disso as colunas empilham e nada fica preso. Um lado preso mais alto que a
   * tela rola por dentro; só então ele entra na ordem do Tab, para rolar pelo
   * teclado (empilhado ou cabendo na tela, não para o Tab).
   */
  sticky?: SplitLayoutSticky;
  /**
   * Distância do topo da tela em que o lado preso para. Dois formatos:
   * - só número (`"4"`, `"1.5"`): token de espaçamento do tema (4 × `--spacing`);
   * - valor CSS (`"4rem"`, `"64px"`, `"var(--header-h)"`, `"calc(...)"`, `"env(...)"`): usado como veio;
   *   a função é uma chamada só, com os parênteses balanceados.
   * Qualquer outra coisa lança erro. Padrão: `"4"`.
   */
  stickyOffset?: string;
  /** Classes extras do contêiner das duas colunas. */
  className?: string;
  /** Conteúdo principal: à esquerda a partir de 1024px, antes da lateral abaixo disso. */
  children: ReactNode;
}

const DEFAULT_OFFSET = "4";
const OFFSET_VAR = "--split-sticky-offset";
const TOKEN_PATTERN = /^\d+(\.\d+)?$/;
const LENGTH_PATTERN = /^-?(\d+(\.\d+)?|\.\d+)(px|rem|em|vh|dvh|svh)$/;
const FUNCTION_PATTERN = /^(var|calc|min|max|clamp|env)\(([^;{}]*)\)$/;

/**
 * Uma única chamada de função CSS, com os parênteses de dentro balanceados:
 * `calc(1px) calc(2px)` e `var(--a))` casam com o padrão, mas não passam aqui.
 */
function isSingleFunctionCall(value: string): boolean {
  const args = FUNCTION_PATTERN.exec(value)?.[2];
  if (args === undefined) return false;
  let depth = 0;
  for (const char of args) {
    if (char === "(") depth += 1;
    if (char === ")") depth -= 1;
    if (depth < 0) return false;
  }
  return depth === 0;
}

/** Converte a distância em valor CSS; lança erro se não for token nem CSS. */
function resolveStickyOffset(offset: string): string {
  if (TOKEN_PATTERN.test(offset)) return `calc(var(--spacing) * ${offset})`;
  if (LENGTH_PATTERN.test(offset) || isSingleFunctionCall(offset)) return offset;
  throw new Error(
    `SplitLayout: stickyOffset inválido (${JSON.stringify(offset)}). Use um número (token de espaçamento) ou um valor CSS como "4rem" ou "var(--header-h)".`,
  );
}

/** Folga de 1px na medida: arredondamento de subpixel não conta como estouro. */
const OVERFLOW_TOLERANCE_PX = 1;

/**
 * Se o lado rola por dentro (conteúdo mais alto que a vista). Mede ao montar e
 * quando o lado ou um filho direto muda de tamanho: abaixo de `lg` o lado não
 * tem altura máxima e nunca rola.
 */
function useScrollsBlock(element: HTMLElement | null): boolean {
  const [scrolls, setScrolls] = useState(false);
  useLayoutEffect(() => {
    if (!element) return;
    const measure = () =>
      setScrolls(element.scrollHeight > element.clientHeight + OVERFLOW_TOLERANCE_PX);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(element);
    for (const child of element.children) observer.observe(child);
    return () => observer.disconnect();
  }, [element]);
  return scrolls;
}

// A classe é estática (o Tailwind a enxerga); a distância chega pela variável.
// O lado preso rola por dentro quando é mais alto que a tela. Sem campo nem
// link dentro, o Tab não teria onde parar nele: só quando rola, o lado recebe
// o foco (`tabIndex` 0) para rolar pelas setas, com o contorno por dentro.
const STICKY_SIDE = cn(
  "focus-visible:focus-outline-inset",
  "lg:sticky lg:top-(--split-sticky-offset) lg:self-start lg:overflow-y-auto",
  // Rola por dentro quando o lado preso é mais alto que a tela, com folga embaixo.
  "lg:max-h-[calc(100dvh-var(--split-sticky-offset)-var(--spacing)*4)]",
);

/**
 * Duas colunas: conteúdo principal e uma lateral de 20rem. A partir de `lg`
 * ficam lado a lado; abaixo disso empilham, com a lateral depois do conteúdo.
 */
export function SplitLayout({
  aside,
  asideLabel,
  mainLabel,
  sticky,
  stickyOffset = DEFAULT_OFFSET,
  className,
  children,
}: SplitLayoutProps) {
  const { messages } = useKit();
  const style: CSSProperties | undefined = sticky
    ? ({ [OFFSET_VAR]: resolveStickyOffset(stickyOffset) } as CSSProperties)
    : undefined;
  const [stickySide, setStickySide] = useState<HTMLElement | null>(null);
  const stickyScrolls = useScrollsBlock(stickySide);
  const mainFocusable = sticky === "start" && stickyScrolls;
  const asideFocusable = sticky === "end" && stickyScrolls;

  return (
    <div
      data-slot="split-layout"
      className={cn(
        "grid w-full min-w-0 grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1fr)_20rem] lg:gap-8",
        className,
      )}
    >
      {/* Focável, o conteúdo vira uma região com nome: o foco não cai num
          genérico mudo. */}
      <div
        ref={sticky === "start" ? setStickySide : undefined}
        data-slot="split-layout-main"
        tabIndex={mainFocusable ? 0 : undefined}
        role={mainFocusable ? "region" : undefined}
        aria-label={mainFocusable ? (mainLabel ?? messages.splitLayoutMain) : undefined}
        className={cn("min-w-0", sticky === "start" && STICKY_SIDE)}
        style={sticky === "start" ? style : undefined}
      >
        {children}
      </div>
      <aside
        ref={sticky === "end" ? setStickySide : undefined}
        data-slot="split-layout-aside"
        aria-label={asideLabel}
        tabIndex={asideFocusable ? 0 : undefined}
        className={cn("min-w-0", sticky === "end" && STICKY_SIDE)}
        style={sticky === "end" ? style : undefined}
      >
        {aside}
      </aside>
    </div>
  );
}
