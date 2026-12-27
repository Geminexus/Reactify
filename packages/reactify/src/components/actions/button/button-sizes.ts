import type { ResponsiveTables } from "../../../lib/responsive-classes";

/*
 * Tamanhos do `Button` numa folha sem imports de módulo: o `button.tsx` lê
 * estas tabelas ao carregar, e vindas do `button-parts` (que puxa o Tooltip e,
 * por ele, o `kit-defaults`) dependiam da ordem de import.
 */

/**
 * Altura de cada tamanho de botão com texto (a do celular e a de mesa): a
 * `height` vai no `Button`, a `minHeight` em quem se alinha a ele (o início
 * da `ActionBar`). Uma tabela só: mudar a altura de um tamanho muda os dois.
 * O `lg` também é lido pelo `Chip` `size="lg"` (`chip-sizes.ts`), que repete os
 * números em `--chip-h`; o teste do Chip reprova se os dois se afastarem.
 */
export const buttonHeights = {
  sm: { height: "h-8", minHeight: "min-h-8" },
  md: { height: "h-(--density-control-height)", minHeight: "min-h-(--density-control-height)" },
  lg: { height: "h-12 sm:h-10", minHeight: "min-h-12 sm:min-h-10" },
  // A chamada principal de uma página de apresentação ou de entrada: 56px no
  // toque e 48px a partir de `sm`.
  xl: { height: "h-14 sm:h-12", minHeight: "min-h-14 sm:min-h-12" },
} as const;

/** Os tamanhos do botão: `sm`, `md`, `lg` e `xl` com texto; `icon`, só o ícone. */
export type ButtonSizeName = "sm" | "md" | "lg" | "xl" | "icon";

// O raio da pílula na base (e no tamanho fixo): metade da altura de cada
// tamanho, a do celular e, de `sm:` para cima, a de mesa.
const pillRadiusBase: Record<ButtonSizeName, string> = {
  sm: "[--loading-radius:calc(var(--spacing)*4)]",
  md: "[--loading-radius:calc(var(--spacing)*5.5)] sm:[--loading-radius:calc(var(--spacing)*4.5)]",
  lg: "[--loading-radius:calc(var(--spacing)*6)] sm:[--loading-radius:calc(var(--spacing)*5)]",
  xl: "[--loading-radius:calc(var(--spacing)*7)] sm:[--loading-radius:calc(var(--spacing)*6)]",
  icon: "[--loading-radius:calc(var(--spacing)*5.5)] sm:[--loading-radius:calc(var(--spacing)*4.5)]",
};

/**
 * O raio do traço da borda de carregamento na pílula (`rounded="full"`) com o
 * `size` por breakpoint: metade da altura de cada tamanho na faixa, a do
 * celular na base e a de mesa nos breakpoints acima (como `buttonSizeTables`).
 */
export const buttonPillRadiusTables: ResponsiveTables<ButtonSizeName> = {
  screen: {
    base: pillRadiusBase,
    sm: {
      sm: "sm:[--loading-radius:calc(var(--spacing)*4)]",
      md: "sm:[--loading-radius:calc(var(--spacing)*4.5)]",
      lg: "sm:[--loading-radius:calc(var(--spacing)*5)]",
      xl: "sm:[--loading-radius:calc(var(--spacing)*6)]",
      icon: "sm:[--loading-radius:calc(var(--spacing)*4.5)]",
    },
    md: {
      sm: "md:[--loading-radius:calc(var(--spacing)*4)]",
      md: "md:[--loading-radius:calc(var(--spacing)*4.5)]",
      lg: "md:[--loading-radius:calc(var(--spacing)*5)]",
      xl: "md:[--loading-radius:calc(var(--spacing)*6)]",
      icon: "md:[--loading-radius:calc(var(--spacing)*4.5)]",
    },
    lg: {
      sm: "lg:[--loading-radius:calc(var(--spacing)*4)]",
      md: "lg:[--loading-radius:calc(var(--spacing)*4.5)]",
      lg: "lg:[--loading-radius:calc(var(--spacing)*5)]",
      xl: "lg:[--loading-radius:calc(var(--spacing)*6)]",
      icon: "lg:[--loading-radius:calc(var(--spacing)*4.5)]",
    },
    xl: {
      sm: "xl:[--loading-radius:calc(var(--spacing)*4)]",
      md: "xl:[--loading-radius:calc(var(--spacing)*4.5)]",
      lg: "xl:[--loading-radius:calc(var(--spacing)*5)]",
      xl: "xl:[--loading-radius:calc(var(--spacing)*6)]",
      icon: "xl:[--loading-radius:calc(var(--spacing)*4.5)]",
    },
  },
  // A base segue a tela, como a altura de toque em `buttonSizeTables`.
  container: {
    base: pillRadiusBase,
    sm: {
      sm: "@kit-sm:[--loading-radius:calc(var(--spacing)*4)]",
      md: "@kit-sm:[--loading-radius:calc(var(--spacing)*4.5)]",
      lg: "@kit-sm:[--loading-radius:calc(var(--spacing)*5)]",
      xl: "@kit-sm:[--loading-radius:calc(var(--spacing)*6)]",
      icon: "@kit-sm:[--loading-radius:calc(var(--spacing)*4.5)]",
    },
    md: {
      sm: "@kit-md:[--loading-radius:calc(var(--spacing)*4)]",
      md: "@kit-md:[--loading-radius:calc(var(--spacing)*4.5)]",
      lg: "@kit-md:[--loading-radius:calc(var(--spacing)*5)]",
      xl: "@kit-md:[--loading-radius:calc(var(--spacing)*6)]",
      icon: "@kit-md:[--loading-radius:calc(var(--spacing)*4.5)]",
    },
    lg: {
      sm: "@kit-lg:[--loading-radius:calc(var(--spacing)*4)]",
      md: "@kit-lg:[--loading-radius:calc(var(--spacing)*4.5)]",
      lg: "@kit-lg:[--loading-radius:calc(var(--spacing)*5)]",
      xl: "@kit-lg:[--loading-radius:calc(var(--spacing)*6)]",
      icon: "@kit-lg:[--loading-radius:calc(var(--spacing)*4.5)]",
    },
    xl: {
      sm: "@kit-xl:[--loading-radius:calc(var(--spacing)*4)]",
      md: "@kit-xl:[--loading-radius:calc(var(--spacing)*4.5)]",
      lg: "@kit-xl:[--loading-radius:calc(var(--spacing)*5)]",
      xl: "@kit-xl:[--loading-radius:calc(var(--spacing)*6)]",
      icon: "@kit-xl:[--loading-radius:calc(var(--spacing)*4.5)]",
    },
  },
};
