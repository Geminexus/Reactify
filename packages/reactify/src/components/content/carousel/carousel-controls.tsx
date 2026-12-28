import type { CSSProperties, KeyboardEvent, ReactNode } from "react";

import { Button } from "../../actions/button/button";
import { mergeSlotProps, renderSlot, resolvePartClass } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import type { KitMessages } from "../../../lib/messages/types";
import { cn } from "../../../lib/utils";
import type {
  CarouselArrowSlot,
  CarouselButtonProps,
  CarouselClassState,
  CarouselProps,
} from "./carousel";
import {
  arrowClass,
  arrowSideClass,
  counterClass,
  indicatorClass,
  indicatorDotClass,
  indicatorDotRunningClass,
  indicatorProgressClass,
  indicatorsClass,
  listCenterClass,
  listClass,
  playButtonClass,
  slideClass,
  slideSnapClass,
  viewportClass,
  type CarouselAlign,
} from "./carousel.styles";

/*
 * As partes desenhadas do `Carousel` (internas): a seta, os indicadores, o
 * botão de pausa e a fila de slides.
 */

/** As teclas de avançar e de voltar, no sentido da leitura do elemento. */
export function arrowKeys(element: Element): { forward: string; backward: string } {
  const rtl = getComputedStyle(element).direction === "rtl";
  return rtl
    ? { forward: "ArrowLeft", backward: "ArrowRight" }
    : { forward: "ArrowRight", backward: "ArrowLeft" };
}

/** "Slides 4 a 6 de 9": a posição da página que começa no slide dado. */
export function positionText(
  messages: KitMessages,
  start: number,
  whole: number,
  slideCount: number,
): string {
  return messages.carouselPosition(start + 1, Math.min(slideCount, start + whole), slideCount);
}

export function slideKey(slide: ReactNode, position: number): string | number {
  if (typeof slide === "object" && slide !== null && "key" in slide && slide.key != null) {
    return slide.key;
  }
  return position;
}

type Custom = Pick<CarouselProps, "classNames" | "slotProps" | "slots">;

interface ArrowProps extends Custom {
  side: "start" | "end";
  /** Na ponta, sem `loop`: nada a mostrar desse lado. */
  atEdge: boolean;
  viewportId: string;
  /** Se a seta aparece em cada breakpoint (`arrows`). */
  displayClass: string;
  state: CarouselClassState;
  onGo: () => void;
}

export function CarouselArrow(props: ArrowProps) {
  const { side, atEdge, viewportId, displayClass, state, onGo, classNames, slotProps, slots } =
    props;
  const { messages, icons } = useKit();
  const { className: lookClass, ...look } = mergeSlotProps<CarouselButtonProps>(
    { variant: "outlined", color: "neutral", rounded: "full" },
    slotProps?.arrow,
  );
  const vars: CarouselArrowSlot = {
    side,
    atEdge,
    label: side === "start" ? messages.carouselPrevious : messages.carouselNext,
    controls: viewportId,
    className: cn(arrowClass, arrowSideClass[side], displayClass),
    go: () => {
      if (!atEdge) onGo();
    },
  };
  return renderSlot(slots?.arrow, vars, () => (
    <Button
      {...look}
      size="icon"
      aria-label={vars.label}
      aria-controls={viewportId}
      aria-disabled={atEdge || undefined}
      data-side={side}
      className={cn(
        vars.className,
        lookClass,
        resolvePartClass(classNames?.arrow, { ...state, side }),
      )}
      onClick={vars.go}
    >
      {side === "start" ? icons.prev : icons.next}
    </Button>
  ));
}

interface IndicatorsProps extends Pick<CarouselProps, "classNames" | "slots"> {
  /** Pontos; sem eles, o contador. */
  dots: boolean;
  starts: readonly number[];
  page: number;
  /** O slide à vista: reinicia o preenchimento do ponto junto com a contagem. */
  index: number;
  whole: number;
  slideCount: number;
  viewportId: string;
  /** A troca automática está rodando: o ponto ativo enche no tempo do intervalo. */
  running: boolean;
  state: CarouselClassState;
  goToPage: (page: number) => void;
}

/** Os indicadores, pelo slot `indicators` de quem usa ou os do kit. */
export function CarouselIndicators(props: IndicatorsProps) {
  const { slots, dots, page, starts, goToPage } = props;
  return renderSlot(
    slots?.indicators,
    { page, pageCount: starts.length, goToPage, className: dots ? indicatorsClass : counterClass },
    () => <DefaultIndicators {...props} />,
  );
}

/** Os pontos (uma parada de Tab, setas entre eles) ou o contador ("2 / 5"). */
function DefaultIndicators(props: IndicatorsProps) {
  const { dots, starts, page, index, whole, slideCount, viewportId, running, state } = props;
  const { classNames, goToPage } = props;
  const { messages } = useKit();
  const pageCount = starts.length;
  const positionOf = (target: number) => positionText(messages, starts[target], whole, slideCount);

  if (!dots) {
    return (
      <p
        data-slot="carousel-counter"
        className={cn(counterClass, resolvePartClass(classNames?.counter, state))}
      >
        <span aria-hidden>{messages.carouselCounter(page + 1, pageCount)}</span>
        <span className="sr-only">{positionOf(page)}</span>
      </p>
    );
  }

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { forward, backward } = arrowKeys(event.currentTarget);
    let target: number | undefined;
    if (event.key === forward) target = (page + 1) % pageCount;
    else if (event.key === backward) target = (page - 1 + pageCount) % pageCount;
    else if (event.key === "Home") target = 0;
    else if (event.key === "End") target = pageCount - 1;
    if (target === undefined) return;
    event.preventDefault();
    goToPage(target);
    event.currentTarget
      .querySelectorAll<HTMLElement>('[data-slot="carousel-indicator"]')
      [target]?.focus();
  };

  return (
    <div
      role="group"
      aria-label={messages.carouselPages}
      data-slot="carousel-indicators"
      className={cn(indicatorsClass, resolvePartClass(classNames?.indicators, state))}
      onKeyDown={onKeyDown}
    >
      {starts.map((start, target) => {
        const active = target === page;
        return (
          <button
            key={start}
            type="button"
            aria-label={positionOf(target)}
            aria-current={active ? "true" : undefined}
            aria-controls={viewportId}
            tabIndex={active ? 0 : -1}
            data-slot="carousel-indicator"
            data-active={active || undefined}
            className={cn(
              indicatorClass,
              resolvePartClass(classNames?.indicator, { ...state, active }),
            )}
            onClick={() => goToPage(target)}
          >
            <span className={cn(indicatorDotClass, running && indicatorDotRunningClass)}>
              {active && running && (
                // A chave reinicia o preenchimento junto com a contagem.
                <span key={index} className={indicatorProgressClass} />
              )}
            </span>
          </button>
        );
      })}
    </div>
  );
}

interface PlayButtonProps extends Pick<CarouselProps, "classNames" | "slotProps"> {
  playing: boolean;
  state: CarouselClassState;
  onToggle: () => void;
}

/** Pausa e retoma a troca automática. */
export function CarouselPlayButton(props: PlayButtonProps) {
  const { playing, state, onToggle, classNames, slotProps } = props;
  const { messages, icons } = useKit();
  const look = mergeSlotProps<CarouselButtonProps>(
    { variant: "text", color: "neutral", rounded: "full" },
    slotProps?.playButton,
  );
  return (
    <Button
      {...look}
      size="icon"
      aria-label={playing ? messages.carouselPause : messages.carouselPlay}
      className={cn(
        playButtonClass,
        look.className,
        resolvePartClass(classNames?.playButton, state),
      )}
      onClick={onToggle}
    >
      {playing ? icons.pause : icons.play}
    </Button>
  );
}

/** Para onde a tecla leva, com o foco na caixa que rola. */
export type CarouselKeyTarget = "next" | "previous" | "home" | "end";

interface ViewportProps extends Pick<CarouselProps, "classNames"> {
  ref: (node: HTMLDivElement | null) => void;
  id: string;
  /** A caixa é parada de Tab (nada focável nos slides): aí é um grupo com nome. */
  stop: boolean;
  /** As classes e variáveis de `slidesPerView` e `gap`. */
  vars: { style: CSSProperties; classes: string[] };
  slides: readonly ReactNode[];
  index: number;
  whole: number;
  align: CarouselAlign;
  state: CarouselClassState;
  onNavigate: (to: CarouselKeyTarget) => void;
}

/**
 * A caixa que rola e a fila de slides, cada um com papel, posição ("2 de 5")
 * e a parada do snap. Com o foco na própria caixa, as setas do teclado andam
 * um passo, e Home e End vão às pontas.
 */
export function CarouselViewport(props: ViewportProps) {
  const { ref, id, stop, vars, slides, index, whole, align, state, classNames, onNavigate } = props;
  const { messages } = useKit();
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const { forward, backward } = arrowKeys(event.currentTarget);
    const targets: Record<string, CarouselKeyTarget> = {
      [forward]: "next",
      [backward]: "previous",
      Home: "home",
      End: "end",
    };
    const target = targets[event.key];
    if (target === undefined) return;
    event.preventDefault();
    onNavigate(target);
  };
  return (
    <div
      ref={ref}
      id={id}
      data-slot="carousel-viewport"
      role={stop ? "group" : undefined}
      aria-label={stop ? messages.carouselSlides : undefined}
      tabIndex={stop ? 0 : undefined}
      onKeyDown={onKeyDown}
      style={vars.style}
      className={cn(viewportClass, vars.classes, resolvePartClass(classNames?.viewport, state))}
    >
      <div
        data-slot="carousel-list"
        className={cn(
          listClass,
          align === "center" && listCenterClass,
          resolvePartClass(classNames?.list, state),
        )}
      >
        {slides.map((slide, position) => {
          const active = position >= index && position < index + whole;
          return (
            <div
              key={slideKey(slide, position)}
              role="group"
              aria-roledescription={messages.carouselSlideRole}
              aria-label={messages.carouselSlide(position + 1, slides.length)}
              data-slot="carousel-slide"
              data-active={active || undefined}
              className={cn(
                slideClass,
                slideSnapClass[align],
                resolvePartClass(classNames?.slide, { ...state, active }),
              )}
            >
              {slide}
            </div>
          );
        })}
      </div>
    </div>
  );
}
