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
  arrowVerticalClass,
  arrowVerticalSideClass,
  counterClass,
  counterProgressClass,
  counterProgressFillClass,
  counterVerticalClass,
  indicatorClass,
  indicatorDotClass,
  indicatorDotRunningClass,
  indicatorDotVerticalClass,
  indicatorProgressClass,
  indicatorProgressVerticalClass,
  indicatorVerticalClass,
  indicatorsClass,
  indicatorsVerticalClass,
  listCenterClass,
  listCenterVerticalClass,
  listClass,
  listFadeClass,
  listVerticalClass,
  playButtonClass,
  playButtonVerticalClass,
  slideClass,
  slideFadeClass,
  slideFadeStateClass,
  slideSnapClass,
  slideSnapVerticalClass,
  slideVerticalClass,
  viewportClass,
  viewportFadeClass,
  viewportVerticalClass,
  type CarouselAlign,
} from "./carousel.styles";

/*
 * As partes desenhadas do `Carousel` (internas): a seta, os indicadores, o
 * botão de pausa e a fila de slides.
 */

/**
 * As teclas de avançar e de voltar: no sentido da leitura do elemento ou, na
 * vertical, para baixo e para cima.
 */
export function arrowKeys(
  element: Element,
  vertical = false,
): { forward: string; backward: string } {
  if (vertical) return { forward: "ArrowDown", backward: "ArrowUp" };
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
  /** O carrossel anda de cima para baixo: a seta aponta para cima ou para baixo. */
  vertical: boolean;
  state: CarouselClassState;
  onGo: () => void;
}

export function CarouselArrow(props: ArrowProps) {
  const { side, atEdge, viewportId, displayClass, vertical, state, onGo } = props;
  const { classNames, slotProps, slots } = props;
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
    className: vertical
      ? cn(arrowVerticalClass, arrowVerticalSideClass[side], displayClass)
      : cn(arrowClass, arrowSideClass[side], displayClass),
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
  /** Os pontos em coluna, ao lado dos slides. */
  vertical: boolean;
  state: CarouselClassState;
  goToPage: (page: number) => void;
}

/** Os indicadores, pelo slot `indicators` de quem usa ou os do kit. */
export function CarouselIndicators(props: IndicatorsProps) {
  const { slots, dots, page, starts, vertical, goToPage } = props;
  const className = dots
    ? vertical
      ? indicatorsVerticalClass
      : indicatorsClass
    : vertical
      ? counterVerticalClass
      : counterClass;
  return renderSlot(
    slots?.indicators,
    { page, pageCount: starts.length, goToPage, className },
    () => <DefaultIndicators {...props} />,
  );
}

/** O contador ("2 / 5"), com o fio do progresso quando a troca automática roda. */
function Counter(props: IndicatorsProps & { positionOf: (target: number) => string }) {
  const { starts, page, index, running, vertical, state, classNames, positionOf } = props;
  const { messages } = useKit();
  return (
    <p
      data-slot="carousel-counter"
      className={cn(
        vertical ? counterVerticalClass : cn(counterClass, "relative"),
        resolvePartClass(classNames?.counter, state),
      )}
    >
      <span aria-hidden>{messages.carouselCounter(page + 1, starts.length)}</span>
      <span className="sr-only">{positionOf(page)}</span>
      {running && (
        <span aria-hidden className={counterProgressClass}>
          {/* A chave reinicia o preenchimento junto com a contagem. */}
          <span key={index} className={counterProgressFillClass} />
        </span>
      )}
    </p>
  );
}

/** Os pontos (uma parada de Tab, setas entre eles) ou o contador ("2 / 5"). */
function DefaultIndicators(props: IndicatorsProps) {
  const { dots, starts, page, index, whole, slideCount, viewportId, running, vertical } = props;
  const { state, classNames, goToPage } = props;
  const { messages } = useKit();
  const pageCount = starts.length;
  const positionOf = (target: number) => positionText(messages, starts[target], whole, slideCount);

  if (!dots) return <Counter {...props} positionOf={positionOf} />;

  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const { forward, backward } = arrowKeys(event.currentTarget, vertical);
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
      className={cn(
        vertical ? indicatorsVerticalClass : indicatorsClass,
        resolvePartClass(classNames?.indicators, state),
      )}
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
              vertical ? indicatorVerticalClass : indicatorClass,
              resolvePartClass(classNames?.indicator, { ...state, active }),
            )}
            onClick={() => goToPage(target)}
          >
            <span
              className={cn(
                vertical ? indicatorDotVerticalClass : indicatorDotClass,
                running && indicatorDotRunningClass,
              )}
            >
              {active && running && (
                // A chave reinicia o preenchimento junto com a contagem.
                <span
                  key={index}
                  className={vertical ? indicatorProgressVerticalClass : indicatorProgressClass}
                />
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
  vertical: boolean;
  state: CarouselClassState;
  onToggle: () => void;
}

/** Pausa e retoma a troca automática. */
export function CarouselPlayButton(props: PlayButtonProps) {
  const { playing, vertical, state, onToggle, classNames, slotProps } = props;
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
        vertical ? playButtonVerticalClass : playButtonClass,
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
  /** Os slides inteiros à vista: quantos antes e quantos depois do que parou. */
  view: { before: number; after: number };
  align: CarouselAlign;
  /** Os slides andam de cima para baixo. */
  vertical: boolean;
  /** A troca é por opacidade: os slides ficam empilhados e nada rola. */
  fade: boolean;
  state: CarouselClassState;
  onNavigate: (to: CarouselKeyTarget) => void;
}

/** As classes da caixa, da lista e do slide no modo em vigor. */
function layoutClasses(vertical: boolean, fade: boolean, align: CarouselAlign) {
  if (fade) {
    return {
      viewport: viewportFadeClass[vertical ? "vertical" : "horizontal"],
      list: listFadeClass,
      slide: slideFadeClass,
    };
  }
  if (vertical) {
    return {
      viewport: viewportVerticalClass,
      list: cn(listVerticalClass, align === "center" && listCenterVerticalClass),
      slide: cn(slideVerticalClass, slideSnapVerticalClass[align]),
    };
  }
  return {
    viewport: viewportClass,
    list: cn(listClass, align === "center" && listCenterClass),
    slide: cn(slideClass, slideSnapClass[align]),
  };
}

/**
 * A caixa que rola e a fila de slides, cada um com papel, posição ("2 de 5")
 * e a parada do snap. Com o foco na própria caixa, as setas do teclado andam
 * um passo, e Home e End vão às pontas. Na troca por opacidade, o slide fora
 * de vista fica inerte: nem o foco nem o leitor de tela o alcançam.
 */
export function CarouselViewport(props: ViewportProps) {
  const { ref, id, stop, vars, slides, index, view, align, vertical, fade } = props;
  const { state, classNames, onNavigate } = props;
  const { messages } = useKit();
  const layout = layoutClasses(vertical, fade, align);
  const onKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const { forward, backward } = arrowKeys(event.currentTarget, vertical);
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
      className={cn(layout.viewport, vars.classes, resolvePartClass(classNames?.viewport, state))}
    >
      <div
        data-slot="carousel-list"
        className={cn(layout.list, resolvePartClass(classNames?.list, state))}
      >
        {slides.map((slide, position) => {
          const active = position >= index - view.before && position <= index + view.after;
          return (
            <div
              key={slideKey(slide, position)}
              role="group"
              aria-roledescription={messages.carouselSlideRole}
              aria-label={messages.carouselSlide(position + 1, slides.length)}
              data-slot="carousel-slide"
              data-active={active || undefined}
              inert={(fade && !active) || undefined}
              className={cn(
                layout.slide,
                fade && slideFadeStateClass[active ? "active" : "idle"],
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
