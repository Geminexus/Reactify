import {
  createContext,
  useCallback,
  useContext,
  useLayoutEffect,
  useMemo,
  useState,
  type ReactNode,
  type Ref,
} from "react";

import { observeResize, type ElementTarget } from "./resize-store";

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

/**
 * Se o elemento pode ser contêiner de breakpoint sem encolher: o
 * `container-type: inline-size` ignora o conteúdo na largura, e a peça que
 * tem a largura do conteúdo (item de `flex` sem largura, pai centralizado)
 * viraria só o padding. Mede antes da pintura com e sem a contenção; a que
 * encolhe fica de fora e segue a tela. No servidor e antes da medida, `false`
 * (a tela vale até lá). Interno.
 */
export function useContainerFits(element: HTMLElement | null, enabled: boolean): boolean {
  const [fits, setFits] = useState(false);
  useLayoutEffect(() => {
    if (!element || !enabled) return;
    // Um cartão sozinho cabe, mas vários irmãos contidos ao mesmo tempo podem
    // encolher o pai que tinha a largura deles: a medida se repete a cada
    // mudança de tamanho, e a peça que encolheu sai de vez (sem ida e volta).
    let demoted = false;
    const check = () => {
      if (demoted) return;
      const own = element.style.containerType;
      element.style.containerType = "normal";
      const natural = element.getBoundingClientRect().width;
      element.style.containerType = "inline-size";
      const contained = element.getBoundingClientRect().width;
      element.style.containerType = own;
      demoted = contained < natural - 1;
      setFits(!demoted);
    };
    check();
    return observeResize(element, check);
  }, [element, enabled]);
  return enabled && fits;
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

/**
 * O `useScopeElement` da peça que pode ter a largura do conteúdo (o cartão):
 * devolve também se ela é contêiner (`useContainerFits`). Sem
 * `breakpointsOf="screen"` e sem encolher, `true`. Interno.
 */
export function useFittingScopeElement<T extends HTMLElement>(
  ref: Ref<T> | undefined,
  breakpointsOf: "screen" | undefined,
): [T | null, (node: T | null) => void, boolean] {
  const [element, setRef] = useScopeElement(ref);
  return [element, setRef, useContainerFits(element, breakpointsOf !== "screen")];
}
