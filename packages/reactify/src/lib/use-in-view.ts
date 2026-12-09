import { useEffect, useLayoutEffect, useRef, useState } from "react";

import { observeIntersection } from "./intersection-store";
import { resolveTarget, type ElementTarget } from "./resize-store";
import { useShellState } from "./shell-geometry";

export interface InViewOptions {
  /**
   * O rolador que conta como área visível. Padrão: o `scroller` da casca
   * quando ele contém o alvo; senão (portal, fora da casca, documento
   * rolando), a tela. Num rolador próprio (corpo de um painel com
   * `overflow-auto`), passe o elemento. `null`: sempre a tela.
   */
  root?: Element | null;
  /**
   * Margem em volta do `root`, no formato do CSS: `"0px 0px 50% 0px"`
   * antecipa meia altura do rolador embaixo. Padrão `"0px"`. Para descontar
   * a casca da tela (o que a app bar e a `BottomNav` cobrem com o documento
   * rolando), use os números de `useShellGeometry().insets`:
   * `` `-${insets.top}px 0px -${insets.bottom}px 0px` ``.
   */
  rootMargin?: string;
  /** Fração do alvo que precisa estar à vista (0 a 1). Padrão `0`: um pixel basta. */
  threshold?: number;
  /** Para de observar na primeira vez à vista; o valor fica `true`. */
  once?: boolean;
  /** `false` não observa e devolve o último valor. Padrão `true`. */
  enabled?: boolean;
  /** Chamada a cada virada, com a entrada do observer, antes do render. */
  onChange?: (inView: boolean, entry: IntersectionObserverEntry) => void;
}

/**
 * Se o alvo está na área visível do rolador da casca (ou do `root` dado).
 * Renderiza de novo só quando vira. No servidor e sem
 * `IntersectionObserver`, `false`.
 *
 * Os observers são compartilhados: alvos com as mesmas opções dividem um
 * só. Ao cruzar o `mobileBreakpoint` com `scroll="document"`, o rolador da
 * casca muda e a observação passa para o novo.
 *
 * @example
 * const [sentinel, setSentinel] = useState<HTMLDivElement | null>(null);
 * const visible = useInView(sentinel, { rootMargin: "0px 0px 50% 0px" });
 */
export function useInView(target: ElementTarget, options: InViewOptions = {}): boolean {
  const { root, rootMargin = "0px", threshold = 0, once = false, enabled = true } = options;
  const { scroller } = useShellState();
  const [inView, setInView] = useState(false);
  // O último valor, fora do estado: só a virada chama o `setInView`.
  const valueRef = useRef(false);
  // Com `once`, depois da primeira vez à vista não observa mais.
  const doneRef = useRef(false);
  const onChangeRef = useRef(options.onChange);
  useLayoutEffect(() => {
    onChangeRef.current = options.onChange;
  });

  useEffect(() => {
    if (!enabled || doneRef.current) return;
    const element = resolveTarget(target);
    if (!element) return;
    // `undefined` é o padrão (o rolador da casca, se contém o alvo); `null`, a tela.
    const resolvedRoot = root !== undefined ? root : scroller?.contains(element) ? scroller : null;
    let stopped = false;
    let stop = () => {
      stopped = true;
    };
    stop = observeIntersection(
      element,
      (entry) => {
        if (stopped) return;
        const next = entry.isIntersecting && entry.intersectionRatio >= threshold;
        if (next === valueRef.current) return;
        valueRef.current = next;
        onChangeRef.current?.(next, entry);
        setInView(next);
        if (next && once) {
          doneRef.current = true;
          stop();
        }
      },
      { root: resolvedRoot, rootMargin, threshold },
    );
    if (stopped) stop();
    return () => stop();
  }, [target, enabled, root, rootMargin, threshold, once, scroller]);

  return inView;
}
