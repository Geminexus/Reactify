import { useLayoutEffect, useState } from "react";

import { observeResize } from "../../../lib/resize-store";
import { useShellGeometry } from "../../../lib/shell-geometry";
import { useInView } from "../../../lib/use-in-view";

/**
 * Se o cabeçalho preso (`position: sticky`) está grudado no topo agora. Observa
 * o próprio cabeçalho com uma faixa 1px abaixo do `top` dele: preso, a borda de
 * cima passa da faixa e ele deixa de estar inteiro à vista, acima do topo do
 * rolador. Fora da tela por baixo também não está inteiro, mas a borda fica
 * abaixo do topo: não conta. O `top` (o `--shell-sticky-top` resolvido) é
 * relido quando o cabeçalho muda de tamanho e quando a geometria da casca
 * muda (a app bar presa muda de altura, o rolador troca entre o `main` e o
 * documento), sem o cabeçalho mudar. Sem `enabled`, `false`.
 */
export function useHeaderStuck(header: HTMLElement | null, enabled: boolean): boolean {
  const [stuck, setStuck] = useState(false);
  const [top, setTop] = useState(0);
  // Só gatilhos da releitura: a fonte do `top` segue o estilo computado.
  const { insets, scrollMode } = useShellGeometry();
  useLayoutEffect(() => {
    if (!enabled || !header) return;
    const read = () => setTop(Number.parseFloat(getComputedStyle(header).top) || 0);
    read();
    return observeResize(header, read);
  }, [header, enabled, insets, scrollMode]);
  useInView(header, {
    enabled,
    threshold: 1,
    rootMargin: `-${top + 1}px 0px 0px 0px`,
    onChange: (inView, entry) =>
      setStuck(!inView && entry.boundingClientRect.top < (entry.rootBounds?.top ?? 0)),
  });
  return enabled && stuck;
}
