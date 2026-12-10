import {
  cssEntries,
  mobileInForce,
  mobileOrigin,
  type KitBreakpoint,
  type KitBreakpointName,
  type Responsive,
} from "../../../lib/breakpoints";
import { responsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { cn } from "../../../lib/utils";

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

/** O valor (`dd`): texto do corpo, com algarismos tabulares; longo, quebra linha. */
export const valueClass = "min-w-0 break-words text-body tabular-nums text-foreground";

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

type LayoutClasses = Record<DescriptionListLayout, string>;

// O valor do `mobile` pela TELA, abaixo do breakpoint de celular: `mobile` é o
// aparelho, também na lista que mede a si mesma.
const mobileLayout: Record<KitBreakpoint, LayoutClasses> = {
  sm: { inline: "max-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "max-sm:grid-cols-1" },
  md: { inline: "max-md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "max-md:grid-cols-1" },
  lg: { inline: "max-lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "max-lg:grid-cols-1" },
  xl: { inline: "max-xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]", stacked: "max-xl:grid-cols-1" },
};

// Os degraus do contêiner com `mobile` em jogo: presos à tela a partir do
// celular (`md:@kit-sm:`), para nunca casar junto do `max-md:` do `mobile`
// (tablet em retrato com a lista acima de `@kit-sm`). A mesma trava das
// colunas (`gridColumnsClass`).
const gatedLayout: Record<KitBreakpoint, Record<KitBreakpoint, LayoutClasses>> = {
  sm: {
    sm: {
      inline: "sm:@kit-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "sm:@kit-sm:grid-cols-1",
    },
    md: {
      inline: "sm:@kit-md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "sm:@kit-md:grid-cols-1",
    },
    lg: {
      inline: "sm:@kit-lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "sm:@kit-lg:grid-cols-1",
    },
    xl: {
      inline: "sm:@kit-xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "sm:@kit-xl:grid-cols-1",
    },
  },
  md: {
    sm: {
      inline: "md:@kit-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "md:@kit-sm:grid-cols-1",
    },
    md: {
      inline: "md:@kit-md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "md:@kit-md:grid-cols-1",
    },
    lg: {
      inline: "md:@kit-lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "md:@kit-lg:grid-cols-1",
    },
    xl: {
      inline: "md:@kit-xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "md:@kit-xl:grid-cols-1",
    },
  },
  lg: {
    sm: {
      inline: "lg:@kit-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "lg:@kit-sm:grid-cols-1",
    },
    md: {
      inline: "lg:@kit-md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "lg:@kit-md:grid-cols-1",
    },
    lg: {
      inline: "lg:@kit-lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "lg:@kit-lg:grid-cols-1",
    },
    xl: {
      inline: "lg:@kit-xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "lg:@kit-xl:grid-cols-1",
    },
  },
  xl: {
    sm: {
      inline: "xl:@kit-sm:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "xl:@kit-sm:grid-cols-1",
    },
    md: {
      inline: "xl:@kit-md:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "xl:@kit-md:grid-cols-1",
    },
    lg: {
      inline: "xl:@kit-lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "xl:@kit-lg:grid-cols-1",
    },
    xl: {
      inline: "xl:@kit-xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]",
      stacked: "xl:@kit-xl:grid-cols-1",
    },
  },
};

/**
 * As classes do layout do par, pela largura da própria lista. Sem `mobile`,
 * as tabelas de contêiner; com ele, o valor do celular pela tela e o resto
 * (o padrão em vigor) pelo contêiner, com os degraus presos à tela a partir do
 * celular.
 */
export function layoutClass(
  layout: Responsive<DescriptionListLayout>,
  mobileBreakpoint: KitBreakpoint,
  label: string,
): string {
  const options = { mobileBreakpoint, fallback: "inline" as const, label };
  const origin = mobileOrigin(layout, mobileBreakpoint);
  if (origin === undefined) {
    return responsiveClasses(layout, layoutTables, { ...options, scope: "container" });
  }
  const byBreakpoint = layout as Partial<
    Record<KitBreakpointName | "mobile", DescriptionListLayout>
  >;
  const mobile = byBreakpoint.mobile ?? byBreakpoint.base;
  const rest: Responsive<DescriptionListLayout> =
    byBreakpoint.mobile !== undefined ? "inline" : (mobileInForce(layout) ?? "inline");
  const classes = cssEntries(rest, options).map(([name, item]) =>
    name === "base" ? layoutTables.container.base[item] : gatedLayout[origin][name][item],
  );
  return cn(classes, mobile !== undefined && mobileLayout[origin][mobile]);
}
