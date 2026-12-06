import { useElementSize } from "@geminexus/reactify/helpers";
import { useState, type CSSProperties, type ReactNode } from "react";

// O quadro do cartão de "Todos os componentes", medido pela seção da
// categoria (`@container`): abaixo de 480 px de lista, o cartão fica em linha
// e o quadro tem 120 px de largura e no mínimo 92 de altura (estica até o pé
// do cartão de texto longo, sem a faixa branca embaixo), com a peça na metade
// da escala; a partir dele, o quadro ocupa o topo do cartão, com 132 px de
// altura e a escala inteira.
const frameClass =
  "relative min-h-[92px] w-[120px] shrink-0 overflow-hidden border-r border-border bg-muted [--thumb-k:0.5] @min-[30rem]:h-[132px] @min-[30rem]:w-auto @min-[30rem]:border-r-0 @min-[30rem]:border-b @min-[30rem]:[--thumb-k:1]";

/** Folga mínima entre a peça e a borda do quadro, em px, de cada lado. */
const FIT_GAP = 8;

/**
 * A escala que faz a peça (`piece`, no tamanho real) caber no quadro
 * (`frame`), com a folga de cada lado; `undefined` antes de medir os dois.
 */
export function fitScale(
  frame: { width: number; height: number } | undefined,
  piece: { width: number; height: number } | undefined,
): number | undefined {
  if (!frame || !piece || piece.width <= 0 || piece.height <= 0) return undefined;
  const scale = Math.min(
    (frame.width - FIT_GAP * 2) / piece.width,
    (frame.height - FIT_GAP * 2) / piece.height,
  );
  return scale > 0 ? scale : undefined;
}

/**
 * A moldura da miniatura: `inert`, `aria-hidden`, tamanho fixo, sem rolagem.
 * A peça entra em tamanho real, centrada e reduzida: a escala é a que a faz
 * caber no quadro, medida no navegador, com `scale` (padrão 1) como teto. No
 * HTML pré-renderizado, antes de medir, vale o teto. O Tab e o leitor de tela
 * passam só pelo cartão, e a busca do site não indexa o texto da miniatura.
 */
export function ThumbnailFrame({ children, scale = 1 }: { children: ReactNode; scale?: number }) {
  const [frame, setFrame] = useState<HTMLDivElement | null>(null);
  const [piece, setPiece] = useState<HTMLDivElement | null>(null);
  const fit = fitScale(useElementSize(frame), useElementSize(piece));
  return (
    <div
      ref={setFrame}
      inert
      aria-hidden="true"
      data-pagefind-ignore="all"
      data-slot="thumbnail-frame"
      className={frameClass}
    >
      <div
        ref={setPiece}
        data-slot="thumbnail-piece"
        style={{ "--thumb-scale": scale, "--thumb-fit": fit } as CSSProperties}
        className="pointer-events-none absolute top-1/2 left-1/2 w-max origin-center text-foreground select-none [transform:translate(-50%,-50%)_scale(min(calc(var(--thumb-scale)*var(--thumb-k)),var(--thumb-fit,100)))]"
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
