import { useCallback, useEffect, useRef, useState, type RefObject } from "react";

/**
 * A chave que, ao mudar, leva a página de volta ao topo: `scrollKey` do
 * AppShell ou, sem ele, o `currentPath` do `KitProvider`. `null` desliga.
 */
export type ScrollKey = string | number | null | undefined;

/**
 * O elemento `main` da casca: o `mainRef` do contexto, o elemento em estado
 * (para os efeitos de medida) e a rolagem ao topo. Quando a chave muda depois
 * da montagem, o `main` volta a `scrollTo(0, 0)`; com o documento rolando,
 * `window.scrollTo(0, 0)`. Na montagem, e sem chave, nada rola.
 */
export function useShellMain(
  scrollKey: ScrollKey,
  documentScroll: boolean,
): {
  mainRef: RefObject<HTMLElement | null>;
  mainElement: HTMLElement | null;
  setMain: (element: HTMLElement | null) => void;
} {
  const mainRef = useRef<HTMLElement | null>(null);
  const [mainElement, setMainElement] = useState<HTMLElement | null>(null);
  const setMain = useCallback((element: HTMLElement | null) => {
    mainRef.current = element;
    setMainElement(element);
  }, []);

  const previousKey = useRef(scrollKey);
  useEffect(() => {
    if (previousKey.current === scrollKey) return;
    const wasUndefined = previousKey.current === undefined;
    previousKey.current = scrollKey;
    // `undefined` para um valor é o router assíncrono chegando, não troca de página.
    if (scrollKey == null || wasUndefined) return;
    if (documentScroll) window.scrollTo(0, 0);
    else mainRef.current?.scrollTo(0, 0);
  }, [scrollKey, documentScroll]);

  return { mainRef, mainElement, setMain };
}
