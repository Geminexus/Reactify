import type { BreakpointClassTables } from "../../../lib/flex-tables";
import type { ResponsiveTables } from "../../../lib/responsive-classes";

/*
 * O visual da `ScrollRow`, parte a parte, só com classes de token. As tabelas
 * por breakpoint ficam com as classes inteiras no fonte: o Tailwind só gera o
 * que lê.
 *
 * A folga de "à vista" (`scroll-padding-inline` da viewport) soma três
 * variáveis: o esmaecimento (`--scroll-fade-size`), a seta no breakpoint em
 * que ela aparece (`--scroll-row-arrow`) e a sangria (`--scroll-row-bleed`).
 * O item trazido à vista nunca fica sob a seta nem sob o esmaecimento.
 */

/** Quando as setas aparecem. */
export type ScrollRowArrows = "auto" | "always" | "never";

/**
 * A raiz: o grupo que as setas e a viewport leem (`group/scroll-row`) e a
 * largura da seta, que segue a do botão de ícone (44px no toque, 36px de `sm`
 * para cima).
 */
export const rootClass =
  "group/scroll-row relative min-w-0 [--scroll-row-arrow-size:calc(var(--spacing)*11)] sm:[--scroll-row-arrow-size:calc(var(--spacing)*9)] data-dragging:cursor-grabbing data-dragging:select-none";

/**
 * A viewport (a caixa que rola). O `-my-2 py-2` deixa o contorno de foco e a
 * sombra dos cards à vista; o eixo inline sai da tabela da sangria. Durante o
 * arraste, a rolagem é imediata e o snap desliga.
 */
export const viewportClass =
  "no-scrollbar -my-2 py-2 scroll-px-[calc(var(--scroll-fade-size)+var(--scroll-row-arrow,0px)+var(--scroll-row-bleed,0px))] focus-visible:focus-outline-inset group-data-dragging/scroll-row:scroll-auto group-data-dragging/scroll-row:snap-none";

/** Snap na viewport (o item recebe o alinhamento). */
export const viewportSnapClass = "snap-x snap-mandatory";

/**
 * A lista: cresce com o conteúdo, e os itens esticam na altura da fileira.
 * Recua das setas fixas (`always`) pelo `--scroll-row-inset` da raiz.
 */
export const listClass = "flex w-max min-w-full items-stretch px-(--scroll-row-inset,0px)";

/** O item: largura própria, e o filho estica na altura da fileira. */
export const itemClass = "flex flex-none";

export const itemSnapClass = { start: "snap-start", center: "snap-center" } as const;

/**
 * A seta: sobre a ponta da raiz, no meio da altura, redonda e de superfície
 * sólida. Na ponta, com `always`, fica com a cara de desabilitada; o `auto`
 * a esconde pela tabela. O ícone espelha em RTL.
 */
export const scrollButtonClass =
  "absolute top-1/2 z-10 -translate-y-1/2 bg-surface shadow-sm transition-[opacity,visibility] duration-(--duration-fast) aria-disabled:cursor-not-allowed aria-disabled:opacity-40 rtl:[&_svg]:rotate-180";

export const scrollButtonSideClass = { start: "start-0", end: "end-0" } as const;

/**
 * Visibilidade da seta por modo. Cada breakpoint define as três situações
 * (sem estouro, com estouro e na ponta), para que o valor de um breakpoint
 * nunca herde a regra de outro: `auto` esconde sem estouro e some na ponta
 * (`invisible`, fora da árvore acessível); `always` fica sempre, desabilitada
 * na ponta; `never` some.
 */
export const arrowTables: ResponsiveTables<ScrollRowArrows> = {
  screen: {
    base: {
      auto: "hidden group-data-overflow/scroll-row:inline-flex aria-disabled:invisible",
      always: "inline-flex group-data-overflow/scroll-row:inline-flex aria-disabled:visible",
      never: "hidden group-data-overflow/scroll-row:hidden",
    },
    sm: {
      auto: "sm:hidden sm:group-data-overflow/scroll-row:inline-flex sm:aria-disabled:invisible",
      always:
        "sm:inline-flex sm:group-data-overflow/scroll-row:inline-flex sm:aria-disabled:visible",
      never: "sm:hidden sm:group-data-overflow/scroll-row:hidden",
    },
    md: {
      auto: "md:hidden md:group-data-overflow/scroll-row:inline-flex md:aria-disabled:invisible",
      always:
        "md:inline-flex md:group-data-overflow/scroll-row:inline-flex md:aria-disabled:visible",
      never: "md:hidden md:group-data-overflow/scroll-row:hidden",
    },
    lg: {
      auto: "lg:hidden lg:group-data-overflow/scroll-row:inline-flex lg:aria-disabled:invisible",
      always:
        "lg:inline-flex lg:group-data-overflow/scroll-row:inline-flex lg:aria-disabled:visible",
      never: "lg:hidden lg:group-data-overflow/scroll-row:hidden",
    },
    xl: {
      auto: "xl:hidden xl:group-data-overflow/scroll-row:inline-flex xl:aria-disabled:invisible",
      always:
        "xl:inline-flex xl:group-data-overflow/scroll-row:inline-flex xl:aria-disabled:visible",
      never: "xl:hidden xl:group-data-overflow/scroll-row:hidden",
    },
  },
  container: {
    base: {
      auto: "hidden group-data-overflow/scroll-row:inline-flex aria-disabled:invisible",
      always: "inline-flex group-data-overflow/scroll-row:inline-flex aria-disabled:visible",
      never: "hidden group-data-overflow/scroll-row:hidden",
    },
    sm: {
      auto: "@kit-sm:hidden @kit-sm:group-data-overflow/scroll-row:inline-flex @kit-sm:aria-disabled:invisible",
      always:
        "@kit-sm:inline-flex @kit-sm:group-data-overflow/scroll-row:inline-flex @kit-sm:aria-disabled:visible",
      never: "@kit-sm:hidden @kit-sm:group-data-overflow/scroll-row:hidden",
    },
    md: {
      auto: "@kit-md:hidden @kit-md:group-data-overflow/scroll-row:inline-flex @kit-md:aria-disabled:invisible",
      always:
        "@kit-md:inline-flex @kit-md:group-data-overflow/scroll-row:inline-flex @kit-md:aria-disabled:visible",
      never: "@kit-md:hidden @kit-md:group-data-overflow/scroll-row:hidden",
    },
    lg: {
      auto: "@kit-lg:hidden @kit-lg:group-data-overflow/scroll-row:inline-flex @kit-lg:aria-disabled:invisible",
      always:
        "@kit-lg:inline-flex @kit-lg:group-data-overflow/scroll-row:inline-flex @kit-lg:aria-disabled:visible",
      never: "@kit-lg:hidden @kit-lg:group-data-overflow/scroll-row:hidden",
    },
    xl: {
      auto: "@kit-xl:hidden @kit-xl:group-data-overflow/scroll-row:inline-flex @kit-xl:aria-disabled:invisible",
      always:
        "@kit-xl:inline-flex @kit-xl:group-data-overflow/scroll-row:inline-flex @kit-xl:aria-disabled:visible",
      never: "@kit-xl:hidden @kit-xl:group-data-overflow/scroll-row:hidden",
    },
  },
};

/**
 * O espaço da seta (raiz): na folga, a largura do botão mais `--spacing(2)`
 * onde ela aparece; com `always`, também o recuo da lista
 * (`--scroll-row-inset`), para a seta fixa da ponta não cobrir o primeiro e o
 * último item parados. No `auto`, a seta da ponta some e a lista não recua.
 */
export const arrowSpaceTables: ResponsiveTables<ScrollRowArrows> = {
  screen: {
    base: {
      auto: "[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] [--scroll-row-inset:0px]",
      always:
        "[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] [--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "[--scroll-row-arrow:0px] [--scroll-row-inset:0px]",
    },
    sm: {
      auto: "sm:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] sm:[--scroll-row-inset:0px]",
      always:
        "sm:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] sm:[--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "sm:[--scroll-row-arrow:0px] sm:[--scroll-row-inset:0px]",
    },
    md: {
      auto: "md:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] md:[--scroll-row-inset:0px]",
      always:
        "md:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] md:[--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "md:[--scroll-row-arrow:0px] md:[--scroll-row-inset:0px]",
    },
    lg: {
      auto: "lg:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] lg:[--scroll-row-inset:0px]",
      always:
        "lg:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] lg:[--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "lg:[--scroll-row-arrow:0px] lg:[--scroll-row-inset:0px]",
    },
    xl: {
      auto: "xl:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] xl:[--scroll-row-inset:0px]",
      always:
        "xl:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] xl:[--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "xl:[--scroll-row-arrow:0px] xl:[--scroll-row-inset:0px]",
    },
  },
  container: {
    base: {
      auto: "[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] [--scroll-row-inset:0px]",
      always:
        "[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] [--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "[--scroll-row-arrow:0px] [--scroll-row-inset:0px]",
    },
    sm: {
      auto: "@kit-sm:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] @kit-sm:[--scroll-row-inset:0px]",
      always:
        "@kit-sm:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] @kit-sm:[--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "@kit-sm:[--scroll-row-arrow:0px] @kit-sm:[--scroll-row-inset:0px]",
    },
    md: {
      auto: "@kit-md:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] @kit-md:[--scroll-row-inset:0px]",
      always:
        "@kit-md:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] @kit-md:[--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "@kit-md:[--scroll-row-arrow:0px] @kit-md:[--scroll-row-inset:0px]",
    },
    lg: {
      auto: "@kit-lg:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] @kit-lg:[--scroll-row-inset:0px]",
      always:
        "@kit-lg:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] @kit-lg:[--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "@kit-lg:[--scroll-row-arrow:0px] @kit-lg:[--scroll-row-inset:0px]",
    },
    xl: {
      auto: "@kit-xl:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] @kit-xl:[--scroll-row-inset:0px]",
      always:
        "@kit-xl:[--scroll-row-arrow:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)] @kit-xl:[--scroll-row-inset:calc(var(--scroll-row-arrow-size)+var(--spacing)*2)]",
      never: "@kit-xl:[--scroll-row-arrow:0px] @kit-xl:[--scroll-row-inset:0px]",
    },
  },
};

/**
 * O gesto na viewport: com `swipe`, rola no eixo inline e segura a rolagem
 * da página na ponta; sem ele, nada rola pelo gesto (as setas e o foco ainda
 * rolam a caixa `hidden`). O arraste do mouse lê o `overflow-x` computado.
 */
export const swipeTables: ResponsiveTables<boolean> = {
  screen: {
    base: {
      true: "overflow-x-auto overflow-y-hidden overscroll-x-contain",
      false: "overflow-x-hidden overflow-y-hidden",
    },
    sm: { true: "sm:overflow-x-auto", false: "sm:overflow-x-hidden" },
    md: { true: "md:overflow-x-auto", false: "md:overflow-x-hidden" },
    lg: { true: "lg:overflow-x-auto", false: "lg:overflow-x-hidden" },
    xl: { true: "xl:overflow-x-auto", false: "xl:overflow-x-hidden" },
  },
  container: {
    base: {
      true: "overflow-x-auto overflow-y-hidden overscroll-x-contain",
      false: "overflow-x-hidden overflow-y-hidden",
    },
    sm: { true: "@kit-sm:overflow-x-auto", false: "@kit-sm:overflow-x-hidden" },
    md: { true: "@kit-md:overflow-x-auto", false: "@kit-md:overflow-x-hidden" },
    lg: { true: "@kit-lg:overflow-x-auto", false: "@kit-lg:overflow-x-hidden" },
    xl: { true: "@kit-xl:overflow-x-auto", false: "@kit-xl:overflow-x-hidden" },
  },
};

/**
 * A sangria na viewport: com `bleed`, ela vaza até a borda da página
 * (`--page-gutter`, 0 fora da `Page` e do `Container`) e devolve o mesmo
 * recuo por dentro, e a folga soma o gutter; sem ela, só a margem do
 * contorno de foco.
 */
export const bleedTables: ResponsiveTables<boolean> = {
  screen: {
    base: {
      true: "-mx-[var(--page-gutter,0px)] px-[var(--page-gutter,0px)] [--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "-mx-2 px-2 [--scroll-row-bleed:0px]",
    },
    sm: {
      true: "sm:-mx-[var(--page-gutter,0px)] sm:px-[var(--page-gutter,0px)] sm:[--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "sm:-mx-2 sm:px-2 sm:[--scroll-row-bleed:0px]",
    },
    md: {
      true: "md:-mx-[var(--page-gutter,0px)] md:px-[var(--page-gutter,0px)] md:[--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "md:-mx-2 md:px-2 md:[--scroll-row-bleed:0px]",
    },
    lg: {
      true: "lg:-mx-[var(--page-gutter,0px)] lg:px-[var(--page-gutter,0px)] lg:[--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "lg:-mx-2 lg:px-2 lg:[--scroll-row-bleed:0px]",
    },
    xl: {
      true: "xl:-mx-[var(--page-gutter,0px)] xl:px-[var(--page-gutter,0px)] xl:[--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "xl:-mx-2 xl:px-2 xl:[--scroll-row-bleed:0px]",
    },
  },
  container: {
    base: {
      true: "-mx-[var(--page-gutter,0px)] px-[var(--page-gutter,0px)] [--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "-mx-2 px-2 [--scroll-row-bleed:0px]",
    },
    sm: {
      true: "@kit-sm:-mx-[var(--page-gutter,0px)] @kit-sm:px-[var(--page-gutter,0px)] @kit-sm:[--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "@kit-sm:-mx-2 @kit-sm:px-2 @kit-sm:[--scroll-row-bleed:0px]",
    },
    md: {
      true: "@kit-md:-mx-[var(--page-gutter,0px)] @kit-md:px-[var(--page-gutter,0px)] @kit-md:[--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "@kit-md:-mx-2 @kit-md:px-2 @kit-md:[--scroll-row-bleed:0px]",
    },
    lg: {
      true: "@kit-lg:-mx-[var(--page-gutter,0px)] @kit-lg:px-[var(--page-gutter,0px)] @kit-lg:[--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "@kit-lg:-mx-2 @kit-lg:px-2 @kit-lg:[--scroll-row-bleed:0px]",
    },
    xl: {
      true: "@kit-xl:-mx-[var(--page-gutter,0px)] @kit-xl:px-[var(--page-gutter,0px)] @kit-xl:[--scroll-row-bleed:var(--page-gutter,0px)]",
      false: "@kit-xl:-mx-2 @kit-xl:px-2 @kit-xl:[--scroll-row-bleed:0px]",
    },
  },
};

/** Liga a variável do `gap` por breakpoint (`--srgx-*`, de `gapStyle`) ao espaço entre os itens. */
export const gapTables: BreakpointClassTables = {
  screen: {
    base: "gap-x-(--srgx-base)",
    sm: "sm:gap-x-(--srgx-sm)",
    md: "md:gap-x-(--srgx-md)",
    lg: "lg:gap-x-(--srgx-lg)",
    xl: "xl:gap-x-(--srgx-xl)",
  },
  container: {
    base: "gap-x-(--srgx-base)",
    sm: "@kit-sm:gap-x-(--srgx-sm)",
    md: "@kit-md:gap-x-(--srgx-md)",
    lg: "@kit-lg:gap-x-(--srgx-lg)",
    xl: "@kit-xl:gap-x-(--srgx-xl)",
  },
};

/**
 * A largura do item (`itemWidth`): liga a variável por breakpoint
 * (`--sriw-*`, na viewport) à largura do `li`. Com ela, o filho cresce até a
 * largura do item e pode encolher abaixo do próprio conteúdo (o texto quebra):
 * os cartões saem todos iguais. `auto` mede o conteúdo.
 */
export const itemWidthTables: BreakpointClassTables = {
  screen: {
    base: "w-(--sriw-base)",
    sm: "sm:w-(--sriw-sm)",
    md: "md:w-(--sriw-md)",
    lg: "lg:w-(--sriw-lg)",
    xl: "xl:w-(--sriw-xl)",
  },
  container: {
    base: "w-(--sriw-base)",
    sm: "@kit-sm:w-(--sriw-sm)",
    md: "@kit-md:w-(--sriw-md)",
    lg: "@kit-lg:w-(--sriw-lg)",
    xl: "@kit-xl:w-(--sriw-xl)",
  },
};

/** O filho do item com largura própria: ocupa o item inteiro. */
export const itemSizedClass = "*:min-w-0 *:grow";
