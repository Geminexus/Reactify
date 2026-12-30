import type { BreakpointClassTables } from "../../../lib/flex-tables";
import type { ResponsiveTables } from "../../../lib/responsive-classes";

/*
 * O visual do `Carousel`, parte a parte, só com classes de token. As tabelas
 * por breakpoint ficam com as classes inteiras no fonte: o Tailwind só gera o
 * que lê.
 *
 * A raiz é uma grade de três colunas (`1fr auto 1fr`; as dos lados nunca
 * ficam menores que o botão de pausa e que as setas `below`, pelas variáveis
 * `--carousel-start-min` e `--carousel-end-min`, e a do meio cede) e até
 * duas linhas: a
 * viewport ocupa a primeira linha inteira; na segunda ficam o botão de pausa
 * (início), os indicadores (centro) e, com as setas `below`, as setas (fim).
 * As setas `overlay` ficam na primeira linha, por cima das pontas da
 * viewport. Onde cada seta cai sai de variáveis que a tabela de `arrows`
 * escreve na raiz por breakpoint, e não de posição absoluta: o centro
 * vertical é o dos slides, sem medir a altura do rodapé.
 */

/** Onde as setas ficam: por cima das pontas, na linha de baixo, ou sem setas. */
export type CarouselArrows = "overlay" | "below" | "none";

/** Onde o slide para ao fim do gesto. */
export type CarouselAlign = "start" | "center";

/**
 * A raiz: a grade e a largura da seta, que segue a do botão de ícone (44px
 * no toque, 36px de `sm` para cima).
 */
export const rootClass =
  "group/carousel grid min-w-0 grid-cols-[minmax(var(--carousel-start-min,0px),1fr)_minmax(0,auto)_minmax(var(--carousel-end-min,0px),1fr)] items-center [--carousel-arrow-size:calc(var(--spacing)*11)] sm:[--carousel-arrow-size:calc(var(--spacing)*9)] data-dragging:cursor-grabbing data-dragging:select-none";

/**
 * A viewport (a caixa que rola), com snap. O `-my-2 py-2` deixa o contorno de
 * foco e a sombra dos cards à vista; no eixo inline, a mesma folga vale até
 * 4px e nunca passa do `gap` (com `gap="none"` o slide vizinho não espia).
 * Durante o arraste, a rolagem é imediata e o snap desliga.
 */
export const viewportClass =
  "no-scrollbar col-span-full row-start-1 -my-2 snap-x snap-mandatory overflow-x-auto overflow-y-hidden overscroll-x-contain py-2 outline-none motion-safe:scroll-smooth focus-visible:focus-outline-inset [--carousel-edge:min(var(--carousel-gap),calc(var(--spacing)*1))] -mx-(--carousel-edge) px-(--carousel-edge) scroll-px-(--carousel-edge) group-data-dragging/carousel:scroll-auto group-data-dragging/carousel:snap-none";

/** A lista: uma linha de slides de mesma altura. */
export const listClass = "flex items-stretch gap-x-(--carousel-gap)";

/**
 * O slide: a largura sai dos slides por vez (`--carousel-per-view`) e do
 * `gap`; o conteúdo ocupa o slide inteiro, e a imagem solta cobre a caixa
 * sem deformar.
 */
export const slideClass =
  "flex min-w-0 flex-none basis-[calc((100%-(var(--carousel-per-view)-1)*var(--carousel-gap))/var(--carousel-per-view))] flex-col *:min-h-0 *:min-w-0 *:grow [&>img]:w-full [&>img]:object-cover";

/**
 * A parada do slide. No centro, o primeiro slide ganha no início a margem que
 * falta para parar no meio da viewport (metade da largura que sobra ao lado
 * de um slide); com um slide inteiro por vez, a margem é zero.
 */
export const slideSnapClass = {
  start: "snap-start",
  center:
    "snap-center first:ms-[calc((100%-(100%-(var(--carousel-per-view)-1)*var(--carousel-gap))/var(--carousel-per-view))/2)]",
} as const;

/**
 * No centro, o fim da lista ganha o mesmo espaço do início, para o último
 * slide também parar no meio. É uma caixa (e não margem no último slide):
 * margem depois do conteúdo que estoura não entra na área de rolagem, nem a
 * folga do fim da viewport (`--carousel-edge`), que por isso entra na conta.
 * A margem negativa desfaz o `gap` antes dela.
 */
export const listCenterClass =
  "after:flex-none after:basis-[calc((100%-(100%-(var(--carousel-per-view)-1)*var(--carousel-gap))/var(--carousel-per-view))/2+var(--carousel-edge))] after:-ms-(--carousel-gap) after:content-['']";

/**
 * A seta: redonda e de superfície sólida. A linha, a coluna e o recuo saem
 * das variáveis de `arrowTables`. Na ponta sem `loop`, fica com a cara de
 * desabilitada. O ícone espelha em RTL.
 */
export const arrowClass =
  "z-10 [grid-row:var(--carousel-arrow-row)] self-center bg-surface shadow-sm transition-opacity duration-(--duration-fast) aria-disabled:cursor-not-allowed aria-disabled:opacity-40 rtl:[&_svg]:rotate-180";

/** A seta de cada lado: a anterior muda de coluna com o modo; a próxima fica sempre no fim. */
export const arrowSideClass = {
  start:
    "[grid-column:var(--carousel-prev-column)] [justify-self:var(--carousel-prev-justify)] ms-(--carousel-arrow-inset) me-(--carousel-prev-gap) mt-(--carousel-arrow-top)",
  end: "col-start-3 justify-self-end me-(--carousel-arrow-inset) mt-(--carousel-arrow-top)",
} as const;

/** O botão de pausa: no início da linha de baixo. */
export const playButtonClass = "col-start-1 row-start-2 mt-3 justify-self-start";

/** Na raiz com troca automática: a coluna do início guarda a largura do botão de pausa. */
export const rootAutoplayClass = "[--carousel-start-min:var(--carousel-arrow-size)]";

/** Os indicadores: no centro da linha de baixo. Uma parada de Tab; as setas do teclado andam entre eles. */
export const indicatorsClass =
  "col-start-2 row-start-2 mt-3 flex min-w-0 items-center justify-center";

/**
 * O indicador: a área de toque (24px de largura, 44px de altura no toque e
 * 36px de `sm` para cima) em volta de um ponto de 8px; o do slide à vista
 * vira uma pílula. Sem largura para todos (muitas páginas ao lado das setas
 * `below` no celular), as áreas encolhem até 12px antes de encostar nas setas.
 */
export const indicatorClass =
  "group/indicator inline-flex h-11 w-6 min-w-3 shrink cursor-pointer items-center justify-center rounded-sm outline-none transition-[width] duration-(--duration-base) ease-enter focus-visible:focus-outline data-active:w-10 sm:h-9";

/** O ponto dentro do indicador. */
export const indicatorDotClass =
  "relative block h-2 w-2 overflow-hidden rounded-full bg-muted-foreground/45 transition-[width,background-color] duration-(--duration-base) ease-enter group-hover/indicator:bg-muted-foreground group-data-active/indicator:w-6 group-data-active/indicator:shrink-0 group-data-active/indicator:bg-primary";

/**
 * O preenchimento do ponto ativo com a troca automática rodando: enche no
 * tempo do intervalo e diz quando o slide troca.
 */
export const indicatorProgressClass =
  "motion-carousel-progress absolute inset-0 origin-left rounded-full bg-primary rtl:origin-right";

/** O ponto ativo com o preenchimento por cima: o fundo recua para o preenchimento aparecer. */
export const indicatorDotRunningClass = "group-data-active/indicator:bg-primary/30";

/** O contador ("2 / 5"), no lugar dos pontos. */
export const counterClass =
  "col-start-2 row-start-2 mt-3 flex min-h-9 items-center justify-center text-meta text-muted-foreground tabular-nums";

/**
 * As setas por modo: as variáveis que a raiz escreve em cada breakpoint.
 * Cada modo define todas as que usa, para o valor de um breakpoint nunca
 * herdar a posição de outro.
 */
export const arrowTables: ResponsiveTables<CarouselArrows> = {
  screen: {
    base: {
      overlay:
        "[--carousel-arrow-row:1] [--carousel-prev-column:1] [--carousel-prev-justify:start] [--carousel-prev-gap:0px] [--carousel-arrow-inset:calc(var(--spacing)*2)] [--carousel-arrow-top:0px] [--carousel-end-min:0px]",
      below:
        "[--carousel-arrow-row:2] [--carousel-prev-column:3] [--carousel-prev-justify:end] [--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] [--carousel-arrow-inset:0px] [--carousel-arrow-top:calc(var(--spacing)*3)] [--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "[--carousel-end-min:0px]",
    },
    sm: {
      overlay:
        "sm:[--carousel-arrow-row:1] sm:[--carousel-prev-column:1] sm:[--carousel-prev-justify:start] sm:[--carousel-prev-gap:0px] sm:[--carousel-arrow-inset:calc(var(--spacing)*2)] sm:[--carousel-arrow-top:0px] sm:[--carousel-end-min:0px]",
      below:
        "sm:[--carousel-arrow-row:2] sm:[--carousel-prev-column:3] sm:[--carousel-prev-justify:end] sm:[--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] sm:[--carousel-arrow-inset:0px] sm:[--carousel-arrow-top:calc(var(--spacing)*3)] sm:[--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "sm:[--carousel-end-min:0px]",
    },
    md: {
      overlay:
        "md:[--carousel-arrow-row:1] md:[--carousel-prev-column:1] md:[--carousel-prev-justify:start] md:[--carousel-prev-gap:0px] md:[--carousel-arrow-inset:calc(var(--spacing)*2)] md:[--carousel-arrow-top:0px] md:[--carousel-end-min:0px]",
      below:
        "md:[--carousel-arrow-row:2] md:[--carousel-prev-column:3] md:[--carousel-prev-justify:end] md:[--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] md:[--carousel-arrow-inset:0px] md:[--carousel-arrow-top:calc(var(--spacing)*3)] md:[--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "md:[--carousel-end-min:0px]",
    },
    lg: {
      overlay:
        "lg:[--carousel-arrow-row:1] lg:[--carousel-prev-column:1] lg:[--carousel-prev-justify:start] lg:[--carousel-prev-gap:0px] lg:[--carousel-arrow-inset:calc(var(--spacing)*2)] lg:[--carousel-arrow-top:0px] lg:[--carousel-end-min:0px]",
      below:
        "lg:[--carousel-arrow-row:2] lg:[--carousel-prev-column:3] lg:[--carousel-prev-justify:end] lg:[--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] lg:[--carousel-arrow-inset:0px] lg:[--carousel-arrow-top:calc(var(--spacing)*3)] lg:[--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "lg:[--carousel-end-min:0px]",
    },
    xl: {
      overlay:
        "xl:[--carousel-arrow-row:1] xl:[--carousel-prev-column:1] xl:[--carousel-prev-justify:start] xl:[--carousel-prev-gap:0px] xl:[--carousel-arrow-inset:calc(var(--spacing)*2)] xl:[--carousel-arrow-top:0px] xl:[--carousel-end-min:0px]",
      below:
        "xl:[--carousel-arrow-row:2] xl:[--carousel-prev-column:3] xl:[--carousel-prev-justify:end] xl:[--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] xl:[--carousel-arrow-inset:0px] xl:[--carousel-arrow-top:calc(var(--spacing)*3)] xl:[--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "xl:[--carousel-end-min:0px]",
    },
  },
  container: {
    base: {
      overlay:
        "[--carousel-arrow-row:1] [--carousel-prev-column:1] [--carousel-prev-justify:start] [--carousel-prev-gap:0px] [--carousel-arrow-inset:calc(var(--spacing)*2)] [--carousel-arrow-top:0px] [--carousel-end-min:0px]",
      below:
        "[--carousel-arrow-row:2] [--carousel-prev-column:3] [--carousel-prev-justify:end] [--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] [--carousel-arrow-inset:0px] [--carousel-arrow-top:calc(var(--spacing)*3)] [--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "[--carousel-end-min:0px]",
    },
    sm: {
      overlay:
        "@kit-sm:[--carousel-arrow-row:1] @kit-sm:[--carousel-prev-column:1] @kit-sm:[--carousel-prev-justify:start] @kit-sm:[--carousel-prev-gap:0px] @kit-sm:[--carousel-arrow-inset:calc(var(--spacing)*2)] @kit-sm:[--carousel-arrow-top:0px] @kit-sm:[--carousel-end-min:0px]",
      below:
        "@kit-sm:[--carousel-arrow-row:2] @kit-sm:[--carousel-prev-column:3] @kit-sm:[--carousel-prev-justify:end] @kit-sm:[--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] @kit-sm:[--carousel-arrow-inset:0px] @kit-sm:[--carousel-arrow-top:calc(var(--spacing)*3)] @kit-sm:[--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "@kit-sm:[--carousel-end-min:0px]",
    },
    md: {
      overlay:
        "@kit-md:[--carousel-arrow-row:1] @kit-md:[--carousel-prev-column:1] @kit-md:[--carousel-prev-justify:start] @kit-md:[--carousel-prev-gap:0px] @kit-md:[--carousel-arrow-inset:calc(var(--spacing)*2)] @kit-md:[--carousel-arrow-top:0px] @kit-md:[--carousel-end-min:0px]",
      below:
        "@kit-md:[--carousel-arrow-row:2] @kit-md:[--carousel-prev-column:3] @kit-md:[--carousel-prev-justify:end] @kit-md:[--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] @kit-md:[--carousel-arrow-inset:0px] @kit-md:[--carousel-arrow-top:calc(var(--spacing)*3)] @kit-md:[--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "@kit-md:[--carousel-end-min:0px]",
    },
    lg: {
      overlay:
        "@kit-lg:[--carousel-arrow-row:1] @kit-lg:[--carousel-prev-column:1] @kit-lg:[--carousel-prev-justify:start] @kit-lg:[--carousel-prev-gap:0px] @kit-lg:[--carousel-arrow-inset:calc(var(--spacing)*2)] @kit-lg:[--carousel-arrow-top:0px] @kit-lg:[--carousel-end-min:0px]",
      below:
        "@kit-lg:[--carousel-arrow-row:2] @kit-lg:[--carousel-prev-column:3] @kit-lg:[--carousel-prev-justify:end] @kit-lg:[--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] @kit-lg:[--carousel-arrow-inset:0px] @kit-lg:[--carousel-arrow-top:calc(var(--spacing)*3)] @kit-lg:[--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "@kit-lg:[--carousel-end-min:0px]",
    },
    xl: {
      overlay:
        "@kit-xl:[--carousel-arrow-row:1] @kit-xl:[--carousel-prev-column:1] @kit-xl:[--carousel-prev-justify:start] @kit-xl:[--carousel-prev-gap:0px] @kit-xl:[--carousel-arrow-inset:calc(var(--spacing)*2)] @kit-xl:[--carousel-arrow-top:0px] @kit-xl:[--carousel-end-min:0px]",
      below:
        "@kit-xl:[--carousel-arrow-row:2] @kit-xl:[--carousel-prev-column:3] @kit-xl:[--carousel-prev-justify:end] @kit-xl:[--carousel-prev-gap:calc(var(--carousel-arrow-size)+var(--spacing)*2)] @kit-xl:[--carousel-arrow-inset:0px] @kit-xl:[--carousel-arrow-top:calc(var(--spacing)*3)] @kit-xl:[--carousel-end-min:calc(var(--carousel-arrow-size)*2+var(--spacing)*2)]",
      none: "@kit-xl:[--carousel-end-min:0px]",
    },
  },
};

/** Liga a variável do `gap` por breakpoint (`--cgx-*`, de `gapStyle`) ao espaço entre os slides. */
export const gapTables: BreakpointClassTables = {
  screen: {
    base: "[--carousel-gap:var(--cgx-base)]",
    sm: "sm:[--carousel-gap:var(--cgx-sm)]",
    md: "md:[--carousel-gap:var(--cgx-md)]",
    lg: "lg:[--carousel-gap:var(--cgx-lg)]",
    xl: "xl:[--carousel-gap:var(--cgx-xl)]",
  },
  container: {
    base: "[--carousel-gap:var(--cgx-base)]",
    sm: "@kit-sm:[--carousel-gap:var(--cgx-sm)]",
    md: "@kit-md:[--carousel-gap:var(--cgx-md)]",
    lg: "@kit-lg:[--carousel-gap:var(--cgx-lg)]",
    xl: "@kit-xl:[--carousel-gap:var(--cgx-xl)]",
  },
};

/** Liga a variável dos slides por vez de cada breakpoint (`--cpv-*`) à largura do slide. */
export const perViewTables: BreakpointClassTables = {
  screen: {
    base: "[--carousel-per-view:var(--cpv-base)]",
    sm: "sm:[--carousel-per-view:var(--cpv-sm)]",
    md: "md:[--carousel-per-view:var(--cpv-md)]",
    lg: "lg:[--carousel-per-view:var(--cpv-lg)]",
    xl: "xl:[--carousel-per-view:var(--cpv-xl)]",
  },
  container: {
    base: "[--carousel-per-view:var(--cpv-base)]",
    sm: "@kit-sm:[--carousel-per-view:var(--cpv-sm)]",
    md: "@kit-md:[--carousel-per-view:var(--cpv-md)]",
    lg: "@kit-lg:[--carousel-per-view:var(--cpv-lg)]",
    xl: "@kit-xl:[--carousel-per-view:var(--cpv-xl)]",
  },
};

/** Se a seta aparece em cada breakpoint: some só no modo `none`. */
export const arrowDisplayTables: ResponsiveTables<CarouselArrows> = {
  screen: {
    base: { overlay: "inline-flex", below: "inline-flex", none: "hidden" },
    sm: { overlay: "sm:inline-flex", below: "sm:inline-flex", none: "sm:hidden" },
    md: { overlay: "md:inline-flex", below: "md:inline-flex", none: "md:hidden" },
    lg: { overlay: "lg:inline-flex", below: "lg:inline-flex", none: "lg:hidden" },
    xl: { overlay: "xl:inline-flex", below: "xl:inline-flex", none: "xl:hidden" },
  },
  container: {
    base: { overlay: "inline-flex", below: "inline-flex", none: "hidden" },
    sm: { overlay: "@kit-sm:inline-flex", below: "@kit-sm:inline-flex", none: "@kit-sm:hidden" },
    md: { overlay: "@kit-md:inline-flex", below: "@kit-md:inline-flex", none: "@kit-md:hidden" },
    lg: { overlay: "@kit-lg:inline-flex", below: "@kit-lg:inline-flex", none: "@kit-lg:hidden" },
    xl: { overlay: "@kit-xl:inline-flex", below: "@kit-xl:inline-flex", none: "@kit-xl:hidden" },
  },
};
