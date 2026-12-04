import type { KitRounded } from "../foundations/vocabulary";

/**
 * O traço da borda de carregamento (`motion-loading-stroke`, em
 * `foundations/motion.css`). Vai dentro da peça que leva
 * `motion-loading-border` (`shape="box"`, a volta pela caixa) ou
 * `motion-loading-line` (`shape="line"`, só o fio de baixo do campo
 * `filled`). É decorativo: quem diz que carrega é o `aria-busy` da peça.
 *
 * Fica 1px para dentro da área de padding, sem receber clique. No movimento
 * reduzido não aparece; a peça recolore o próprio fio.
 */
export function LoadingBorder({ shape }: { shape: "box" | "line" }) {
  return (
    <span
      aria-hidden
      data-slot="loading-border"
      className="pointer-events-none absolute inset-px z-1 motion-reduce:hidden"
    >
      {/* `size-full` também tira o SVG do tamanho de ícone que o botão dá aos SVGs dele. */}
      <svg className="size-full overflow-visible">
        {shape === "box" ? (
          <rect width="100%" height="100%" pathLength={100} className="motion-loading-stroke" />
        ) : (
          <line
            x1="0"
            y1="100%"
            x2="100%"
            y2="100%"
            pathLength={100}
            className="motion-loading-stroke"
          />
        )}
      </svg>
    </span>
  );
}

// O raio do traço segue o da peça (`--loading-radius`), lido pelo
// `motion-loading-stroke`. A pílula (`full`) fica fora: o raio dela é metade
// da altura, que cada peça conhece pelo tamanho ou pela densidade.
const loadingRadiusClasses: Record<Exclude<KitRounded, "full">, string> = {
  none: "[--loading-radius:0px]",
  xs: "[--loading-radius:var(--radius-xs)]",
  sm: "[--loading-radius:var(--radius-sm)]",
  md: "[--loading-radius:var(--radius-md)]",
  lg: "[--loading-radius:var(--radius-lg)]",
  xl: "[--loading-radius:var(--radius-xl)]",
};

/** Classe do raio do traço para um raio do kit que não é a pílula. */
export function loadingRadiusClass(rounded: Exclude<KitRounded, "full">): string {
  return loadingRadiusClasses[rounded];
}
