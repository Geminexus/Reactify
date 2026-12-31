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

/* ── Vertical, troca por opacidade e miniaturas ─────────────────────────── */

/** O sentido em que os slides andam. */
export type CarouselOrientation = "horizontal" | "vertical";

/** Como um slide dá lugar ao outro: deslizando ou por opacidade. */
export type CarouselTransition = "slide" | "fade";

/** Onde fica a faixa de miniaturas: embaixo ou ao lado dos slides. */
export type CarouselThumbnailsPosition = "bottom" | "start" | "end";

/**
 * A raiz com miniaturas: o grupo e as variáveis ficam nela, e a grade dos
 * slides desce para o palco (`stageClass`), ao lado ou acima da faixa.
 */
export const rootGroupClass =
  "group/carousel min-w-0 [--carousel-arrow-size:calc(var(--spacing)*11)] sm:[--carousel-arrow-size:calc(var(--spacing)*9)] [--carousel-thumbnail-size:calc(var(--spacing)*16)] data-dragging:cursor-grabbing data-dragging:select-none";

/** Como a raiz arruma o palco e a faixa, por posição da faixa. */
export const rootThumbnailsClass = {
  bottom: "flex flex-col gap-3",
  start: "flex flex-row items-stretch gap-3",
  end: "flex flex-row items-stretch gap-3",
} as const;

/** O palco: a grade dos slides e dos controles (a mesma da raiz sem miniaturas). */
export const stageClass =
  "grid min-w-0 flex-1 grid-cols-[minmax(var(--carousel-start-min,0px),1fr)_minmax(0,auto)_minmax(var(--carousel-end-min,0px),1fr)] items-center";

/**
 * A raiz e o palco na vertical: os slides na primeira coluna e, na segunda,
 * os controles (pontos ou contador no meio, o botão de pausa embaixo). As
 * setas `overlay` ficam no topo e no pé dos slides; as `below`, no topo e no
 * pé da coluna dos controles.
 */
export const rootVerticalClass =
  "group/carousel grid min-w-0 grid-cols-[minmax(0,1fr)_auto] items-center [--carousel-arrow-size:calc(var(--spacing)*11)] sm:[--carousel-arrow-size:calc(var(--spacing)*9)] data-dragging:cursor-grabbing data-dragging:select-none";

export const stageVerticalClass = "grid min-w-0 flex-1 grid-cols-[minmax(0,1fr)_auto] items-center";

/**
 * A viewport vertical: a altura vem de `--carousel-height` (padrão 20rem) e
 * a rolagem é a do eixo de bloco, com snap. A rolagem não é contida: no fim
 * dos slides, o gesto segue para a página.
 */
export const viewportVerticalClass =
  "no-scrollbar col-start-1 row-start-1 -mx-2 h-(--carousel-height,calc(var(--spacing)*80)) snap-y snap-mandatory overflow-x-hidden overflow-y-auto px-2 outline-none motion-safe:scroll-smooth focus-visible:focus-outline-inset [--carousel-edge:min(var(--carousel-gap),calc(var(--spacing)*1))] -my-(--carousel-edge) py-(--carousel-edge) scroll-py-(--carousel-edge)";

/**
 * A lista vertical: uma coluna de slides; a altura de cada um sai da altura da
 * viewport. A caixa do fim tem a folga da ponta (`--carousel-edge`): sem ela,
 * a parada do último slide fica fora de alcance, e a viewport segura o gesto
 * no fim em vez de passá-lo à página. A margem negativa desfaz o `gap` antes
 * dela.
 */
export const listVerticalClass =
  "flex h-full flex-col items-stretch gap-y-(--carousel-gap) after:-mt-(--carousel-gap) after:flex-none after:basis-(--carousel-edge) after:content-['']";

/**
 * No centro, na vertical: as duas pontas ganham uma caixa com o espaço que
 * falta para o primeiro e o último slide pararem no meio (margem em `%` no
 * eixo de bloco conta pela largura, por isso caixa e não margem).
 */
export const listCenterVerticalClass =
  "before:flex-none before:basis-[calc((100%-(100%-(var(--carousel-per-view)-1)*var(--carousel-gap))/var(--carousel-per-view))/2)] before:-mb-(--carousel-gap) before:content-[''] after:flex-none after:basis-[calc((100%-(100%-(var(--carousel-per-view)-1)*var(--carousel-gap))/var(--carousel-per-view))/2+var(--carousel-edge))] after:-mt-(--carousel-gap) after:content-['']";

/**
 * O slide na vertical: a mesma conta do horizontal, no eixo de bloco. A
 * altura é fixa, então o conteúdo que não cabe fica contido no slide (em vez
 * de invadir o vizinho e alongar a rolagem); a peça avisa em dev.
 */
export const slideVerticalClass =
  "flex min-h-0 min-w-0 flex-none basis-[calc((100%-(var(--carousel-per-view)-1)*var(--carousel-gap))/var(--carousel-per-view))] flex-col overflow-hidden *:min-h-0 *:min-w-0 *:grow [&>img]:w-full [&>img]:object-cover";

/** A parada do slide na vertical (a folga do centro fica nas caixas da lista). */
export const slideSnapVerticalClass = { start: "snap-start", center: "snap-center" } as const;

/**
 * A seta na vertical: o ícone gira para cima e para baixo. A coluna sai da
 * mesma variável que dá a linha no horizontal (`1` por cima dos slides, `2`
 * na coluna dos controles); nesta, o recuo do início a separa dos slides.
 */
export const arrowVerticalClass =
  "z-10 row-start-1 [grid-column:var(--carousel-arrow-row)] ms-[min(var(--carousel-prev-gap),calc(var(--spacing)*2))] justify-self-center bg-surface shadow-sm transition-opacity duration-(--duration-fast) aria-disabled:cursor-not-allowed aria-disabled:opacity-40 [&_svg]:rotate-90";

/** A seta de cada ponta na vertical: a anterior no topo, a próxima no pé. */
export const arrowVerticalSideClass = {
  start: "self-start mt-(--carousel-arrow-inset)",
  end: "self-end mb-(--carousel-arrow-inset)",
} as const;

/** O botão de pausa na vertical: sob a coluna dos controles. */
export const playButtonVerticalClass = "col-start-2 row-start-2 ms-2 mt-2 justify-self-center";

/**
 * Os indicadores na vertical: uma coluna de pontos ao lado dos slides, que
 * cede espaço às setas `below` no topo e no pé.
 */
export const indicatorsVerticalClass =
  "col-start-2 row-start-1 my-(--carousel-prev-gap) ms-2 flex min-h-0 flex-col items-center justify-center self-stretch";

/** O indicador na vertical: a área de toque deitada, com a pílula em pé. */
export const indicatorVerticalClass =
  "group/indicator inline-flex h-6 min-h-3 w-11 shrink cursor-pointer items-center justify-center rounded-sm outline-none transition-[height] duration-(--duration-base) ease-enter focus-visible:focus-outline data-active:h-10 sm:w-9";

export const indicatorDotVerticalClass =
  "relative block h-2 w-2 overflow-hidden rounded-full bg-muted-foreground/45 transition-[height,background-color] duration-(--duration-base) ease-enter group-hover/indicator:bg-muted-foreground group-data-active/indicator:h-6 group-data-active/indicator:shrink-0 group-data-active/indicator:bg-primary";

/** O preenchimento do ponto ativo na vertical: enche de cima para baixo. */
export const indicatorProgressVerticalClass =
  "motion-carousel-progress-y absolute inset-0 origin-top rounded-full bg-primary";

/** O contador na vertical: ao lado dos slides, no meio. */
export const counterVerticalClass =
  "relative col-start-2 row-start-1 ms-2 flex min-h-9 items-center justify-center self-center text-meta text-muted-foreground tabular-nums";

/**
 * O progresso da troca automática sob o contador: um fio que enche no tempo
 * do intervalo, como o ponto ativo.
 */
export const counterProgressClass =
  "pointer-events-none absolute inset-x-0 bottom-1 block h-0.5 overflow-hidden rounded-full bg-primary/30";

export const counterProgressFillClass =
  "motion-carousel-progress block h-full origin-left rounded-full bg-primary rtl:origin-right";

/**
 * A viewport na troca por opacidade: nada rola. No horizontal, o toque de
 * lado fica com o gesto de trocar e o de cima para baixo, com a página.
 */
export const viewportFadeClass = {
  horizontal:
    "col-span-full row-start-1 touch-pan-y overflow-hidden outline-none focus-visible:focus-outline-inset",
  vertical:
    "col-start-1 row-start-1 overflow-hidden outline-none focus-visible:focus-outline-inset",
} as const;

/** A lista na troca por opacidade: os slides empilhados na mesma célula (a altura é a do mais alto). */
export const listFadeClass = "grid";

/** O slide empilhado: a opacidade e a visibilidade trocam juntas, e a visibilidade só no fim da saída. */
export const slideFadeClass =
  "flex min-w-0 flex-col transition-[opacity,visibility] [grid-area:1/1] motion-reduce:transition-none *:min-h-0 *:min-w-0 *:grow [&>img]:w-full [&>img]:object-cover";

/**
 * O estado do slide empilhado: o que entra vem por cima, na duração base com
 * a curva de entrada; o que sai some na rápida com a curva de saída. Com as
 * duas curvas, o fundo quase não aparece no meio da troca.
 */
export const slideFadeStateClass = {
  active: "visible z-1 opacity-100 duration-(--duration-base) ease-(--ease-enter)",
  idle: "invisible opacity-0 duration-(--duration-fast) ease-(--ease-exit)",
} as const;

/** A faixa de miniaturas (a caixa de fora): embaixo, na largura dos slides; ao lado, na altura deles. */
export const thumbnailsClass = {
  bottom: "min-w-0",
  start: "relative w-(--carousel-thumbnail-size) flex-none",
  end: "relative w-(--carousel-thumbnail-size) flex-none",
} as const;

/**
 * A fila que rola dentro da faixa. A folga de 4px deixa o contorno de foco à
 * vista, e a margem negativa a desfaz por fora: as miniaturas alinham com a
 * borda dos slides.
 */
export const thumbnailsListClass = {
  bottom: "no-scrollbar -m-1 flex gap-2 overflow-x-auto p-1 scroll-p-1",
  start: "no-scrollbar absolute -inset-1 flex flex-col gap-2 overflow-y-auto p-1 scroll-p-1",
  end: "no-scrollbar absolute -inset-1 flex flex-col gap-2 overflow-y-auto p-1 scroll-p-1",
} as const;

/**
 * A miniatura: um botão quadrado com a imagem cobrindo a caixa. As dos slides
 * fora de vista ficam apagadas; a do slide à vista ganha a moldura da cor
 * primária (desenhada por cima da imagem).
 */
export const thumbnailClass =
  "relative flex size-(--carousel-thumbnail-size) flex-none cursor-pointer items-center justify-center overflow-hidden rounded-sm bg-muted text-meta text-muted-foreground opacity-60 outline-none transition-opacity duration-(--duration-fast) ease-enter after:pointer-events-none after:absolute after:inset-0 after:rounded-[inherit] after:border-2 after:border-transparent after:transition-[border-color] after:duration-(--duration-fast) after:content-[''] hover:opacity-100 focus-visible:focus-outline data-active:opacity-100 data-active:after:border-primary [&>img]:size-full [&>img]:object-cover";

/** O progresso da troca automática na miniatura do slide à vista: um fio no pé dela. */
export const thumbnailProgressClass =
  "motion-carousel-progress absolute inset-x-0 bottom-0 z-1 h-1 origin-left bg-primary rtl:origin-right";
