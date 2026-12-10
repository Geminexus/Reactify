import { useLayoutEffect, useState } from "react";

import { observeResize } from "../../../lib/resize-store";

/**
 * Se a marca cabe na linha da `AppBar` ao lado do resto (botão de menu,
 * ações, `endButton`), pela largura: a soma das outras caixas, dos vãos e da
 * marca contra a largura útil da barra. A largura da marca é a da última
 * medida com ela à vista, para decidir também com ela escondida (sem
 * alternar a cada medida). Sem `enabled`, no servidor e antes de medir, cabe.
 */
export function useBrandFits(header: HTMLElement | null, enabled: boolean): boolean {
  const [fits, setFits] = useState(true);
  useLayoutEffect(() => {
    if (!enabled || !header) {
      setFits(true);
      return;
    }
    let brandWidth = 0;
    const measure = () => {
      const brand = header.querySelector<HTMLElement>(":scope > [data-slot='app-bar-brand']");
      if (!brand) return;
      if (brand.offsetWidth > 0) brandWidth = brand.offsetWidth;
      const style = getComputedStyle(header);
      const gap = parseFloat(style.columnGap) || 0;
      const inner =
        header.clientWidth -
        (parseFloat(style.paddingLeft) || 0) -
        (parseFloat(style.paddingRight) || 0);
      let others = 0;
      for (const child of Array.from(header.children)) {
        const width = child === brand ? 0 : (child as HTMLElement).offsetWidth;
        if (width > 0) others += width + gap;
      }
      setFits(others + brandWidth <= inner);
    };
    measure();
    const stops = [header, ...Array.from(header.children)].map((node) =>
      observeResize(node, measure),
    );
    return () => stops.forEach((stop) => stop());
  }, [header, enabled]);
  return fits;
}
