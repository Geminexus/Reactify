import { createContext, useCallback, useContext, useState, type ReactNode, type Ref } from "react";

import type { ElementTarget } from "./resize-store";

/**
 * De onde vêm os breakpoints: `screen`, a largura da tela (`md:`); `container`,
 * a do contêiner em volta (`@kit-md:`), como dentro de um cartão ou painel.
 */
export type ResponsiveScope = "screen" | "container";

// Dois contextos: o escopo (lido por toda peça com `hide` ou classe por
// breakpoint) e o elemento do contêiner (lido só pelo `useResponsiveValue`). O
// elemento vai de `null` ao nó depois da montagem; num contexto só, essa troca
// renderizaria de novo toda peça do painel.
const ResponsiveScopeContext = createContext<ResponsiveScope>("screen");
const ScopeContainerContext = createContext<ElementTarget | undefined>(undefined);

export interface ResponsiveScopeProviderProps {
  /** O escopo dos breakpoints da subárvore. */
  scope: ResponsiveScope;
  /**
   * Escape do contêiner: `"screen"` faz a subárvore seguir a tela mesmo com
   * `scope="container"`; `"container"` (ou sem a prop) mantém o `scope`. As
   * peças que criam escopo (cartão, painel, diálogo) repassam a prop
   * `breakpointsOf` delas para cá.
   */
  breakpointsOf?: ResponsiveScope;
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
 * `hide` (e o `useHideClass`), as classes por breakpoint (`useResponsiveClasses`) e o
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
  return (
    <ResponsiveScopeContext.Provider value={effective}>
      <ScopeContainerContext.Provider value={effective === "screen" ? undefined : container}>
        {children}
      </ScopeContainerContext.Provider>
    </ResponsiveScopeContext.Provider>
  );
}

/**
 * O escopo do conteúdo em portal (popover, menu, tooltip, diálogos, sheet): a
 * tela. O portal leva o conteúdo ao `body`, fora do painel de onde abriu, e um
 * escopo de contêiner herdado pelo contexto geraria `@kit-*` sem `@container`
 * acima (nunca casariam). Quem cria contêiner dentro do portal (o `Dialog` com
 * opt-in, a `Drawer` temporária) monta o próprio provider mais para dentro.
 * Interno: cada primitivo com portal o põe logo dentro do `Portal`.
 */
export function PortalScope({ children }: { children: ReactNode }) {
  return (
    <ResponsiveScopeContext.Provider value="screen">
      <ScopeContainerContext.Provider value={undefined}>{children}</ScopeContainerContext.Provider>
    </ResponsiveScopeContext.Provider>
  );
}

/** O escopo dos breakpoints em vigor: `container` dentro de um contêiner, `screen` fora. */
export function useResponsiveScope(): ResponsiveScope {
  return useContext(ResponsiveScopeContext);
}

/** O elemento do contêiner do escopo em vigor (interno, para o `useResponsiveValue`). */
export function useResponsiveScopeContainer(): ElementTarget | undefined {
  return useContext(ScopeContainerContext);
}

/**
 * O elemento de uma peça que fornece o escopo de contêiner (cartão, painel,
 * drawer, diálogo), guardado em estado para o provider o receber, com o `ref`
 * de quem usa no mesmo nó. Interno.
 */
export function useScopeElement<T extends HTMLElement>(
  ref?: Ref<T>,
): [T | null, (node: T | null) => void] {
  const [element, setElement] = useState<T | null>(null);
  const setRef = useCallback(
    (node: T | null) => {
      setElement(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  return [element, setRef];
}
