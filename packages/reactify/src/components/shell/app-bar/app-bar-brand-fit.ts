import { useLayoutEffect, useState, type ReactNode } from "react";

import { hasContent } from "../../../lib/customization";
import { observeResize } from "../../../lib/resize-store";
import { cn } from "../../../lib/utils";

/**
 * Se a marca cabe na linha da `AppBar` ao lado do resto (botão de menu,
 * ações, `endButton`), pela largura: a soma das outras caixas, dos vãos e da
 * marca contra a largura útil da barra. A largura da marca é a da última
 * medida com ela à vista, para decidir também com ela escondida (sem
 * alternar a cada medida). Mede de novo quando a barra ou um filho muda de
 * tamanho e quando um filho entra ou sai. Sem `enabled`, no servidor e antes
 * de medir, cabe.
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
    // Cada filho é observado; um filho que entra depois (as ações que chegam
    // com os dados) ganha o seu observador e refaz a medida.
    let stops: Array<() => void> = [];
    const watch = () => {
      stops.forEach((stop) => stop());
      stops = [header, ...Array.from(header.children)].map((node) => observeResize(node, measure));
      measure();
    };
    watch();
    const mutations = typeof MutationObserver === "undefined" ? null : new MutationObserver(watch);
    mutations?.observe(header, { childList: true });
    return () => {
      mutations?.disconnect();
      stops.forEach((stop) => stop());
    };
  }, [header, enabled]);
  return fits;
}

/**
 * A classe da marca da `AppBar`. Com o botão de menu, abaixo de `sm` a marca
 * sai quando um título (ou o meio) disputa a linha ou quando não cabe entre
 * o menu e as ações (ela segue na drawer); cabendo, fica.
 */
export function useBrandClass(
  header: HTMLElement | null,
  parts: { showMenu: boolean; brand: ReactNode; title: ReactNode; content: ReactNode },
  className: string | undefined,
): string {
  const { showMenu, brand, title, content } = parts;
  const contested = hasContent(title) || hasContent(content);
  const fits = useBrandFits(header, showMenu && !contested && hasContent(brand));
  return cn(
    "shrink-0 items-center gap-2 text-ui font-semibold",
    showMenu && (contested || !fits) ? "hidden sm:flex" : "flex",
    className,
  );
}
