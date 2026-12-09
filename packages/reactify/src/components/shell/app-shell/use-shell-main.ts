import { useCallback, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

/**
 * A chave que, ao mudar, leva a página de volta ao topo: `scrollKey` do
 * AppShell ou, sem ele, o `currentPath` do `KitProvider`. `null` desliga.
 */
export type ScrollKey = string | number | null | undefined;

// O último `popstate` (voltar ou avançar): o endereço do momento e um número
// que cresce a cada um, para cada casca usar o mesmo `popstate` uma vez só.
// Um ouvinte só no módulo, enquanto houver casca montada.
const lastPop = { seq: 0, href: "" };
let popSubscribers = 0;

function recordPop() {
  lastPop.seq += 1;
  lastPop.href = window.location.href;
}

function subscribePop(): () => void {
  if (popSubscribers === 0) window.addEventListener("popstate", recordPop);
  popSubscribers += 1;
  return () => {
    popSubscribers -= 1;
    if (popSubscribers === 0) window.removeEventListener("popstate", recordPop);
  };
}

/**
 * O elemento `main` da casca: o `mainRef` do contexto, o elemento em estado
 * (para os efeitos de medida) e a rolagem na troca de página.
 *
 * Quando a chave muda depois da montagem: no voltar ou avançar do navegador
 * (um `popstate` cujo endereço ainda é o de agora) e com `restoreScroll`, o
 * `main` volta à posição guardada para a chave (ou ao topo); com o documento
 * rolando, o voltar e o avançar ficam com o navegador ou o roteador. Numa
 * navegação nova, vai ao topo (o `main`, ou a janela com o documento
 * rolando). Sempre `behavior: "instant"`. Na montagem, e sem chave, nada rola.
 */
export function useShellMain(
  scrollKey: ScrollKey,
  documentScroll: boolean,
  restoreScroll: boolean,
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

  // A posição do `main` por chave, em memória enquanto a casca vive.
  const positions = useRef(new Map<string | number, number>());
  const keyRef = useRef(scrollKey);
  // O `popstate` que esta casca já usou (ou que já existia ao montar).
  const handledPop = useRef(lastPop.seq);

  useEffect(subscribePop, []);

  // Grava a posição no compasso do quadro, sob a chave em vigor.
  useEffect(() => {
    if (!mainElement || documentScroll) return;
    // `pending` marca o quadro pedido antes de pedi-lo: um quadro que roda na
    // hora (sem esperar) não deixa a marca presa.
    let pending = false;
    let frame = 0;
    const save = () => {
      pending = false;
      const key = keyRef.current;
      if (key != null) positions.current.set(key, mainElement.scrollTop);
    };
    const onScroll = () => {
      if (pending) return;
      pending = true;
      frame = requestAnimationFrame(save);
    };
    mainElement.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      mainElement.removeEventListener("scroll", onScroll);
      if (pending) cancelAnimationFrame(frame);
    };
  }, [mainElement, documentScroll]);

  // Antes da pintura e de qualquer `scroll` do conteúdo novo, que gravaria na
  // chave velha a posição já limitada pela página nova.
  useLayoutEffect(() => {
    const previous = keyRef.current;
    if (previous === scrollKey) return;
    keyRef.current = scrollKey;
    // `undefined` para um valor é o router assíncrono chegando, não troca de página.
    if (scrollKey == null || previous === undefined) return;
    // Limite aceito: um `popstate` só de `#hash`, sem navegação depois, seguido
    // de uma troca de `scrollKey` que não muda o endereço, conta como voltar.
    const history = lastPop.seq !== handledPop.current && lastPop.href === window.location.href;
    handledPop.current = lastPop.seq;
    if (documentScroll) {
      if (history && restoreScroll) return;
      window.scrollTo({ top: 0, behavior: "instant" });
      return;
    }
    const top = history && restoreScroll ? (positions.current.get(scrollKey) ?? 0) : 0;
    mainRef.current?.scrollTo({ top, behavior: "instant" });
    // Rolar para onde o `main` já está não dispara `scroll`: grava aqui, ou a
    // chave ficaria com a posição de uma visita antiga.
    positions.current.set(scrollKey, top);
  }, [scrollKey, documentScroll, restoreScroll]);

  return { mainRef, mainElement, setMain };
}
