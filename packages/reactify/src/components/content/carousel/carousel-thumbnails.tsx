import { useCallback, useLayoutEffect, useRef, type KeyboardEvent, type ReactNode } from "react";

import { resolvePartClass } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import type { CarouselClassState, CarouselProps } from "./carousel";
import { arrowKeys, positionText } from "./carousel-controls";
import {
  thumbnailClass,
  thumbnailProgressClass,
  thumbnailsClass,
  thumbnailsListClass,
  type CarouselThumbnailsPosition,
} from "./carousel.styles";

/*
 * A faixa de miniaturas do `Carousel` (interna): uma miniatura por slide, que
 * leva a ele. É o mesmo controle dos pontos, com imagem: um grupo com nome,
 * uma parada de Tab, as setas do teclado andam entre as miniaturas.
 */

interface ThumbnailsProps extends Pick<CarouselProps, "classNames"> {
  /** O conteúdo de cada miniatura, na ordem dos slides; texto é o endereço da imagem. */
  thumbnails: readonly ReactNode[];
  position: CarouselThumbnailsPosition;
  /** O primeiro slide à vista. */
  index: number;
  /** Os slides inteiros à vista (antes e depois do que parou): as miniaturas deles ficam acesas. */
  view: { before: number; after: number };
  slideCount: number;
  viewportId: string;
  /** A troca automática está rodando: a miniatura do slide à vista mostra o progresso. */
  running: boolean;
  state: CarouselClassState;
  goTo: (index: number) => void;
}

const THUMBNAIL = '[data-slot="carousel-thumbnail"]';

export function CarouselThumbnails(props: ThumbnailsProps) {
  const { thumbnails, position, index, view, slideCount, viewportId, running } = props;
  const { state, classNames, goTo } = props;
  const { messages } = useKit();
  const side = position !== "bottom";
  const { regionProps, reveal } = useScrollRegion<HTMLDivElement>({
    axis: side ? "block" : "inline",
    content: thumbnails.length,
    // As miniaturas já são a parada de Tab da faixa.
    focusable: false,
  });
  const { ref: regionRef, className: regionClass, ...region } = regionProps;
  const list = useRef<HTMLDivElement | null>(null);
  const shown = useRef(false);
  const listRef = useCallback(
    (node: HTMLDivElement | null) => {
      list.current = node;
      regionRef(node);
    },
    [regionRef],
  );

  // A miniatura do slide à vista segue à vista: a faixa rola sozinha (só ela,
  // nunca a página), direto na primeira vez e suave depois.
  useLayoutEffect(() => {
    const current = list.current?.querySelectorAll(THUMBNAIL)[index];
    if (current) reveal(current, { align: "center", instant: !shown.current });
    shown.current = true;
  }, [index, position, reveal]);

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { forward, backward } = arrowKeys(event.currentTarget, side);
    const last = Math.min(slideCount, thumbnails.length) - 1;
    const items = Array.from(event.currentTarget.querySelectorAll<HTMLElement>(THUMBNAIL));
    // Anda a partir da miniatura em foco: com vários slides à vista, o foco
    // passa por todas, não só pela primeira da página.
    const from = Math.max(0, items.indexOf(document.activeElement as HTMLElement));
    let target: number | undefined;
    if (event.key === forward) target = from >= last ? 0 : from + 1;
    else if (event.key === backward) target = from <= 0 ? last : from - 1;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = last;
    if (target === undefined) return;
    event.preventDefault();
    goTo(target);
    items[target]?.focus({ preventScroll: true });
    if (items[target]) reveal(items[target], { align: "center" });
  };

  return (
    <div
      role="group"
      aria-label={messages.carouselPages}
      data-slot="carousel-thumbnails"
      className={cn(thumbnailsClass[position], resolvePartClass(classNames?.thumbnails, state))}
      onKeyDown={onKeyDown}
    >
      <div {...region} ref={listRef} className={cn(regionClass, thumbnailsListClass[position])}>
        {thumbnails.slice(0, slideCount).map((thumbnail, target) => {
          const active = target >= index - view.before && target <= index + view.after;
          const current = target === index;
          return (
            <button
              // A ordem é a dos slides: a posição é a identidade da miniatura.
              key={target}
              type="button"
              aria-label={positionText(messages, target, 1, slideCount)}
              aria-current={current ? "true" : undefined}
              aria-controls={viewportId}
              tabIndex={current ? 0 : -1}
              data-slot="carousel-thumbnail"
              data-active={active || undefined}
              className={cn(
                thumbnailClass,
                resolvePartClass(classNames?.thumbnail, { ...state, active }),
              )}
              onClick={() => goTo(target)}
            >
              {typeof thumbnail === "string" ? (
                <img src={thumbnail} alt="" loading="lazy" draggable={false} />
              ) : (
                thumbnail
              )}
              {current && running && (
                // A chave reinicia o preenchimento junto com a contagem.
                <span key={index} aria-hidden className={thumbnailProgressClass} />
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}
