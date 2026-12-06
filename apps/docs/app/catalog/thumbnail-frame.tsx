import type { CSSProperties, ReactNode } from "react";

// O quadro do cartão de "Todos os componentes", medido pela seção da
// categoria (`@container`): abaixo de 480 px de lista, o cartão fica em linha
// e o quadro tem 120 px de largura e no mínimo 92 de altura (estica até o pé
// do cartão de texto longo, sem a faixa branca embaixo), com a peça na metade
// da escala; a partir dele, o quadro ocupa o topo do cartão, com 132 px de
// altura e a escala inteira.
const frameClass =
  "relative min-h-[92px] w-[120px] shrink-0 overflow-hidden border-r border-border bg-muted [--thumb-k:0.5] @min-[30rem]:h-[132px] @min-[30rem]:w-auto @min-[30rem]:border-r-0 @min-[30rem]:border-b @min-[30rem]:[--thumb-k:1]";

/**
 * A moldura da miniatura: `inert`, `aria-hidden`, escala fixa, tamanho fixo,
 * sem rolagem. A peça entra em tamanho real, centrada e reduzida por
 * `scale` (padrão 1); o Tab e o leitor de tela passam só pelo cartão, e a
 * busca do site não indexa o texto da miniatura.
 */
export function ThumbnailFrame({ children, scale = 1 }: { children: ReactNode; scale?: number }) {
  return (
    <div inert aria-hidden="true" data-pagefind-ignore="all" className={frameClass}>
      <div
        style={{ "--thumb-scale": scale } as CSSProperties}
        className="pointer-events-none absolute top-1/2 left-1/2 w-max origin-center text-foreground select-none [transform:translate(-50%,-50%)_scale(calc(var(--thumb-scale)*var(--thumb-k)))]"
      >
        {children}
      </div>
    </div>
  );
}

/**
 * O quadro da peça sem página: o mesmo tamanho (a grade não quebra), com o
 * nome da peça em mono sobre fundo listrado. O nome quebra em linha no
 * quadro estreito (cartão em linha), em vez de cortar em silêncio.
 */
export function ThumbnailPlaceholder({ name }: { name: string }) {
  return (
    <div
      inert
      aria-hidden="true"
      data-pagefind-ignore="all"
      className={`${frameClass} grid place-items-center bg-[repeating-linear-gradient(135deg,var(--muted)_0_10px,color-mix(in_oklch,var(--muted)_70%,var(--background))_10px_20px)]`}
    >
      <code className="max-w-[calc(100%-0.75rem)] rounded-sm text-center [overflow-wrap:anywhere] border border-border bg-card px-2.5 py-1 font-mono text-meta text-muted-foreground">
        {`<${name} />`}
      </code>
    </div>
  );
}
