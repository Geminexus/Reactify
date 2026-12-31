/*
 * O visual da `ImageCompare`, só com classes de token. A posição da divisa é
 * uma variável na raiz (`--image-compare-position`, em %): o recorte do lado
 * de cima e a trilha da divisa a leem. Mexer na divisa não mede nada nem
 * desloca o que está no fluxo: muda o `clip-path` de uma camada e a posição
 * de uma trilha absoluta. As classes ficam inteiras no fonte: o Tailwind só
 * gera o que lê.
 */

export type ImageCompareOrientation = "horizontal" | "vertical";

/**
 * A raiz: recorta no próprio raio e não deixa selecionar. O toque que cruza
 * o sentido da divisa segue rolando a página (`pan-y` na horizontal, `pan-x`
 * na vertical); o que vai no sentido dela chega à peça.
 */
export const imageCompareRootClass =
  "group/compare relative isolate block overflow-hidden bg-muted select-none";

export const imageCompareRootOrientationClass: Record<ImageCompareOrientation, string> = {
  horizontal: "touch-pan-y not-data-disabled:cursor-ew-resize",
  vertical: "touch-pan-x not-data-disabled:cursor-ns-resize",
};

/** O lado de baixo ("depois"): fica no fluxo e dá o tamanho da caixa. */
export const imageCompareAfterClass = "relative block w-full";

// O que desliza no salto (clique, toque, teclado): duração rápida, direto
// enquanto o ponteiro arrasta e no movimento reduzido.
const slide =
  "duration-(--duration-fast) ease-enter group-data-dragging/compare:transition-none motion-reduce:transition-none";

/**
 * O lado de cima ("antes"): cobre a caixa e é recortado até a divisa. O
 * recorte é físico, então a direita para a esquerda tem o próprio.
 */
export const imageCompareBeforeClass: Record<ImageCompareOrientation, string> = {
  horizontal: `absolute inset-0 transition-[clip-path] ${slide} [clip-path:inset(0_calc(100%-var(--image-compare-position))_0_0)] rtl:[clip-path:inset(0_0_0_calc(100%-var(--image-compare-position)))]`,
  vertical: `absolute inset-0 transition-[clip-path] ${slide} [clip-path:inset(0_0_calc(100%-var(--image-compare-position))_0)]`,
};

/**
 * A trilha da divisa: uma linha sem espessura na posição da variável, com o
 * fio e a alça centrados nela. Sem espessura, ela nunca estoura a caixa (o
 * que uma camada inteira deslocada por `translate` faria).
 */
export const imageCompareTrackClass: Record<ImageCompareOrientation, string> = {
  horizontal: `pointer-events-none absolute inset-y-0 start-(--image-compare-position) w-0 transition-[inset-inline-start] ${slide}`,
  vertical: `pointer-events-none absolute inset-x-0 top-(--image-compare-position) h-0 transition-[top] ${slide}`,
};

/**
 * O fio: a cor do papel com um contorno fino da tinta, para ler sobre foto
 * clara e sobre foto escura.
 */
export const imageCompareDividerClass: Record<ImageCompareOrientation, string> = {
  horizontal:
    "absolute inset-y-0 start-0 w-0.5 -translate-x-1/2 bg-background ring-1 ring-foreground/15 rtl:translate-x-1/2",
  vertical:
    "absolute inset-x-0 top-0 h-0.5 -translate-y-1/2 bg-background ring-1 ring-foreground/15",
};

/** A alça: alvo de 44px centrado no fio, com o botão redondo dentro. */
export const imageCompareHandleClass: Record<ImageCompareOrientation, string> = {
  horizontal:
    "group/handle pointer-events-auto absolute start-0 top-1/2 flex size-11 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center outline-none rtl:translate-x-1/2",
  vertical:
    "group/handle pointer-events-auto absolute start-1/2 top-0 flex size-11 -translate-x-1/2 -translate-y-1/2 touch-none items-center justify-center outline-none rtl:translate-x-1/2",
};

/** O botão da alça: o que se vê e o que leva o contorno de foco. */
export const imageCompareKnobClass =
  "flex size-9 items-center justify-center rounded-full bg-background text-foreground shadow-md ring-1 ring-foreground/15 transition-[scale] duration-(--duration-press) ease-enter group-data-dragging/compare:scale-95 group-data-disabled/compare:text-muted-foreground group-data-disabled/compare:shadow-none motion-reduce:transition-none [&_svg]:size-3.5 [&_svg]:shrink-0";

export const imageCompareKnobOrientationClass: Record<ImageCompareOrientation, string> = {
  // As duas setas juntas, apontando para os dois lados do arrasto.
  // Na direita para a esquerda a fila inverte: as setas seguem apontando para fora.
  horizontal: "flex-row rtl:flex-row-reverse",
  vertical: "flex-col",
};

/**
 * O rótulo de cada lado: uma placa pequena no canto, com o papel quase cheio
 * por baixo do texto, para passar AA sobre qualquer foto.
 */
export const imageCompareLabelClass =
  "pointer-events-none absolute z-1 max-w-[calc(50%-1rem)] rounded-sm bg-background/85 px-2 py-1 text-caption font-medium text-pretty wrap-anywhere text-foreground";

export const imageCompareLabelPositionClass: Record<
  ImageCompareOrientation,
  Record<"before" | "after", string>
> = {
  horizontal: { before: "start-2 top-2", after: "end-2 top-2" },
  vertical: { before: "start-2 top-2", after: "start-2 bottom-2" },
};

/**
 * O contorno de foco do botão da alça. Fica fora quando o foco veio do
 * ponteiro: o clique na caixa leva o foco à alça por código, e o navegador
 * trataria esse foco como o do teclado.
 */
export const imageCompareKnobFocusClass = "group-focus-visible/handle:focus-outline";
