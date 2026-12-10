import type { ResponsiveTables } from "../../../lib/responsive-classes";

/*
 * O visual da `DescriptionList`, parte a parte, só com classes de token. A
 * raiz é o contêiner (`@container`) das colunas e do layout: os dois seguem a
 * largura da própria lista, em qualquer escopo. As tabelas ficam com as
 * classes inteiras no fonte: o Tailwind só gera o que lê.
 */

/** Como o rótulo e o valor de cada par se arrumam. */
export type DescriptionListLayout = "inline" | "stacked";

/**
 * A raiz: o contêiner da lista. `w-full` porque o contêiner não tira a largura
 * do conteúdo (`inline-size`): numa fileira flex sem largura, encolheria a zero.
 */
export const rootClass = "@container w-full min-w-0";

/** A lista (`dl`): a grade das colunas; o espaço entre colunas é fixo. */
export const listClass = "grid w-full min-w-0 gap-x-6";

/**
 * O par: uma grade cujas colunas saem do layout. Na linha, o rótulo e o valor
 * se alinham pela base do texto; empilhado, o rótulo fica logo acima do valor.
 */
export const itemClass = "grid min-w-0 items-baseline gap-x-4 gap-y-0.5";

/** O par que ocupa a linha inteira da grade (`fullWidth` no item). */
export const itemFullWidthClass = "col-span-full";

/** O rótulo (`dt`): o papel de metadado, em tom apagado. */
export const labelClass =
  "flex min-w-0 items-start gap-1.5 break-words text-meta text-muted-foreground";

/** O ícone antes do rótulo: na altura da linha do texto, dimensionado pelo CSS. */
export const iconClass = "flex h-lh shrink-0 items-center [&_svg]:size-4";

/** O valor (`dd`): texto do corpo; longo, quebra linha. Texto livre, sem algarismos tabulares (um número em coluna os recebe pela parte `value`). */
export const valueClass = "min-w-0 break-words text-body text-foreground";

/**
 * As colunas do par por layout, da tela e do contêiner. Na linha, o rótulo
 * fica com dois quintos da largura e o valor com o resto, iguais em todos os pares
 * (os valores se alinham); empilhado, uma coluna só. As duas tabelas são de
 * contêiner, porque a raiz mede a si mesma; a da tela só serve ao `mobile`,
 * que é o aparelho.
 */
export const layoutTables: ResponsiveTables<DescriptionListLayout> = {
  screen: {
    base: { inline: "grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "grid-cols-1" },
    sm: { inline: "sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "sm:grid-cols-1" },
    md: { inline: "md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "md:grid-cols-1" },
    lg: { inline: "lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "lg:grid-cols-1" },
    xl: { inline: "xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "xl:grid-cols-1" },
  },
  container: {
    base: { inline: "grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "grid-cols-1" },
    sm: {
      inline: "@kit-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "@kit-sm:grid-cols-1",
    },
    md: {
      inline: "@kit-md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "@kit-md:grid-cols-1",
    },
    lg: {
      inline: "@kit-lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "@kit-lg:grid-cols-1",
    },
    xl: {
      inline: "@kit-xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "@kit-xl:grid-cols-1",
    },
  },
};
