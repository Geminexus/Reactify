import { createContext, useContext, useMemo, type ReactNode } from "react";

import type { ElementTarget } from "./resize-store";

/**
 * De onde vêm os breakpoints: `screen`, a largura da tela (`md:`); `container`,
 * a do contêiner em volta (`@kit-md:`), como dentro de um cartão ou painel.
 */
export type ResponsiveScope = "screen" | "container";

interface ScopeValue {
  scope: ResponsiveScope;
  container: ElementTarget | undefined;
}

const SCREEN: ScopeValue = { scope: "screen", container: undefined };

const ResponsiveScopeContext = createContext<ScopeValue>(SCREEN);

export interface ResponsiveScopeProviderProps {
  /** O escopo dos breakpoints da subárvore. */
  scope: ResponsiveScope;
  /**
   * Escape do contêiner: `"screen"` faz a subárvore seguir a tela mesmo com
   * `scope="container"`. As peças que criam escopo (cartão, painel, diálogo)
   * repassam a prop `breakpointsOf` delas para cá.
   */
  breakpointsOf?: "screen";
  /**
   * O elemento do contêiner, para o que se resolve por JS
   * (`useResponsiveValue`): o mesmo elemento com `@container` no CSS. Sem ele,
   * o JS do escopo de contêiner segue a tela.
   */
  container?: ElementTarget;
  children: ReactNode;
}

/**
 * Diz à subárvore de onde vêm os breakpoints: com `scope="container"`, a prop
 * `hide`, as classes por breakpoint (`useResponsiveClasses`) e o
 * `useResponsiveValue` das peças de dentro seguem a largura do contêiner, não
 * a da tela. O elemento do contêiner precisa da classe `@container` no CSS.
 * Sem provider, o escopo é a tela.
 *
 * @example
 * <section ref={setPanel} className="@container">
 *   <ResponsiveScopeProvider scope="container" container={panel}>…</ResponsiveScopeProvider>
 * </section>
 */
export function ResponsiveScopeProvider({
  scope,
  breakpointsOf,
  container,
  children,
}: ResponsiveScopeProviderProps) {
  const effective: ResponsiveScope = breakpointsOf === "screen" ? "screen" : scope;
  const value = useMemo<ScopeValue>(
    () => (effective === "screen" ? SCREEN : { scope: effective, container }),
    [effective, container],
  );
  return (
    <ResponsiveScopeContext.Provider value={value}>{children}</ResponsiveScopeContext.Provider>
  );
}

/** O escopo dos breakpoints em vigor: `container` dentro de um contêiner, `screen` fora. */
export function useResponsiveScope(): ResponsiveScope {
  return useContext(ResponsiveScopeContext).scope;
}

/** O elemento do contêiner do escopo em vigor (interno, para o `useResponsiveValue`). */
export function useResponsiveScopeContainer(): ElementTarget | undefined {
  return useContext(ResponsiveScopeContext).container;
}
