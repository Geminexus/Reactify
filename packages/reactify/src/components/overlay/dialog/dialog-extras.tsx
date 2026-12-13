import type { ReactNode } from "react";

import type { KitBreakpoint, Responsive } from "../../../lib/breakpoints";
import { hasContent } from "../../../lib/customization";
import { responsiveClasses, type ResponsiveTable } from "../../../lib/responsive-classes";
import type { ResponsiveScope } from "../../../lib/responsive-scope";
import { cn } from "../../../lib/utils";

// O título escondido por breakpoint: `sr-only` onde some, de volta onde
// aparece. Texto inteiro no fonte, para o Tailwind gerar.
const titleScreen: ResponsiveTable<boolean> = {
  base: { true: "sr-only", false: "" },
  sm: { true: "sm:sr-only", false: "sm:not-sr-only" },
  md: { true: "md:sr-only", false: "md:not-sr-only" },
  lg: { true: "lg:sr-only", false: "lg:not-sr-only" },
  xl: { true: "xl:sr-only", false: "xl:not-sr-only" },
};
const titleContainer: ResponsiveTable<boolean> = {
  base: { true: "sr-only", false: "" },
  sm: { true: "@kit-sm:sr-only", false: "@kit-sm:not-sr-only" },
  md: { true: "@kit-md:sr-only", false: "@kit-md:not-sr-only" },
  lg: { true: "@kit-lg:sr-only", false: "@kit-lg:not-sr-only" },
  xl: { true: "@kit-xl:sr-only", false: "@kit-xl:not-sr-only" },
};
// O cabeçalho sem nada à vista deixa de ter caixa (`contents`): o título segue
// para o leitor de tela, e o X, absoluto, fica no canto do painel. Os dois
// cabeçalhos (do sheet e da caixa) são `flex` quando aparecem.
const headerScreen: ResponsiveTable<boolean> = {
  base: { true: "contents", false: "" },
  sm: { true: "sm:contents", false: "sm:flex" },
  md: { true: "md:contents", false: "md:flex" },
  lg: { true: "lg:contents", false: "lg:flex" },
  xl: { true: "xl:contents", false: "xl:flex" },
};
const headerContainer: ResponsiveTable<boolean> = {
  base: { true: "contents", false: "" },
  sm: { true: "@kit-sm:contents", false: "@kit-sm:flex" },
  md: { true: "@kit-md:contents", false: "@kit-md:flex" },
  lg: { true: "@kit-lg:contents", false: "@kit-lg:flex" },
  xl: { true: "@kit-xl:contents", false: "@kit-xl:flex" },
};

/** As classes do `titleHidden` já resolvidas: o título e o cabeçalho. */
export interface TitleHiddenClasses {
  title: string;
  header: string;
}

/**
 * As classes do `titleHidden` por breakpoint, pelo escopo do diálogo. O
 * título vira `sr-only` onde some; o cabeçalho deixa de ter caixa ali só
 * quando não tem mais nada à vista (sem descrição nem `slots.header`).
 */
export function titleHiddenClasses(
  titleHidden: Responsive<boolean>,
  options: {
    scope: ResponsiveScope;
    mobileBreakpoint: KitBreakpoint;
    collapsible: boolean;
  },
): TitleHiddenClasses {
  const { scope, mobileBreakpoint, collapsible } = options;
  const resolve = { scope, mobileBreakpoint, fallback: false, label: "Dialog.titleHidden" };
  return {
    title: responsiveClasses(
      titleHidden,
      { screen: titleScreen, container: titleContainer },
      resolve,
    ),
    header: collapsible
      ? responsiveClasses(
          titleHidden,
          { screen: headerScreen, container: headerContainer },
          resolve,
        )
      : "",
  };
}

/**
 * A camada do `background`: atrás de todo o painel (alça, cabeçalho, corpo e
 * rodapé), no formato dele (o raio vem da raiz, inclusive o do sheet, que
 * some quando ele maximiza) e fora do corpo que rola. Não recebe toque nem
 * entra na árvore acessível. A raiz ganha `isolate` junto (`backgroundRootClass`).
 */
export function DialogBackground({
  background,
  className,
}: {
  background: ReactNode;
  className?: string | undefined;
}) {
  if (!hasContent(background)) return null;
  return (
    <div
      data-slot="dialog-background"
      aria-hidden
      className={cn(
        "pointer-events-none absolute inset-0 -z-10 overflow-hidden rounded-[inherit]",
        className,
      )}
    >
      {background}
    </div>
  );
}

/** A classe da raiz com `background`: o contexto de empilhamento da camada. */
export function backgroundRootClass(background: ReactNode): string | false {
  return hasContent(background) && "isolate";
}
