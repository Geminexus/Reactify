import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type CSSProperties,
  type FocusEvent,
  type PointerEvent,
  type Ref,
} from "react";
import { tabbable } from "tabbable";

import { useMediaQuery } from "../../../hooks/use-media-query";
import { cssEntries, type Responsive } from "../../../lib/breakpoints";
import { warnOnce } from "../../../lib/dev-warning";
import { gapStyle } from "../../../lib/flex-tables";
import { useKit } from "../../../lib/kit-provider";
import { useResponsiveScope } from "../../../lib/responsive-scope";
import type { SpaceToken } from "../../../lib/space";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useInView } from "../../../lib/use-in-view";
import type { CarouselApi, CarouselIndicators, CarouselProps, CarouselStep } from "./carousel";
import {
  gapTables,
  perViewTables,
  type CarouselAlign,
  type CarouselArrows,
} from "./carousel.styles";
import {
  detectIndex,
  pageOf,
  pageStarts,
  type CarouselAxis,
  scrollToSlide,
  SETTLE_MS,
  stepFrom,
} from "./carousel-scroll";

/*
 * Os hooks do `Carousel` (internos): as páginas, a ligação com a rolagem, a
 * troca automática e as variáveis de layout. Moram fora do `carousel.tsx`
 * para a função da peça caber na tela.
 */

/** O intervalo da troca automática com `autoplay` em `true`, em ms. */
export const CAROUSEL_AUTOPLAY_MS = 5000;

export function clamp(value: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, value));
}

/** Os slides por vez em número válido: fora disso (zero, negativo, `NaN`), 1. */
function sanePerView(count: number): number {
  return Number.isFinite(count) && count >= 1 ? count : 1;
}

/** O intervalo da troca automática em ms, ou `undefined` sem ela. */
function autoplayInterval(autoplay: boolean | number): number | undefined {
  if (autoplay === false) return undefined;
  if (autoplay === true) return CAROUSEL_AUTOPLAY_MS;
  return Number.isFinite(autoplay) && autoplay > 0 ? autoplay : undefined;
}

interface PagesOptions {
  slideCount: number;
  slidesPerView: Responsive<number>;
  step: CarouselStep;
  align: CarouselAlign;
  /** A troca por opacidade: um slide por vez, cada um com a sua parada. */
  fade: boolean;
  value: number | undefined;
  defaultValue: number;
  onValueChange: ((index: number) => void) | undefined;
}

/** As páginas e o slide à vista (controlado ou não). */
export function useCarouselPages(options: PagesOptions) {
  const { slideCount, slidesPerView, step, align, fade } = options;
  // Os slides por vez do breakpoint em vigor: decide as páginas (a árvore dos
  // pontos). A largura do slide sai do CSS, sem esperar a medida.
  const perViewNow = useResponsiveValue(slidesPerView, {
    fallback: 1,
    label: "Carousel.slidesPerView",
  });
  const whole = fade ? 1 : Math.max(1, Math.floor(sanePerView(perViewNow ?? 1) + 0.001));
  // No centro, todo slide tem a sua parada; no início, o último que alinha é
  // o que ainda enche a página.
  // No centro, e na troca por opacidade, cada slide tem a sua parada.
  const everySlide = fade || align === "center";
  const maxIndex = Math.max(0, everySlide ? slideCount - 1 : slideCount - whole);
  const centered = align === "center" && !fade;
  // No centro, a seta anda um slide mesmo com vários à vista: de página em
  // página, os slides do meio nunca parariam no centro e cada ponta mostraria
  // um buraco no lugar de um slide.
  const stepSize = step === "page" && !centered ? whole : 1;
  // Os slides inteiros à vista em volta do que parou: no início, ele e os
  // seguintes; no centro, ele e os vizinhos que cabem inteiros de cada lado.
  const around = centered ? Math.floor((whole - 1) / 2) : 0;
  const view = { before: around, after: centered ? around : whole - 1 };
  const starts = useMemo(() => pageStarts(maxIndex, stepSize), [maxIndex, stepSize]);
  const [rawIndex, setIndex] = useControllableState<number>({
    value: options.value,
    defaultValue: options.defaultValue,
    onChange: options.onValueChange,
    name: "Carousel.value",
  });
  const index = clamp(Number.isFinite(rawIndex) ? Math.round(rawIndex) : 0, 0, maxIndex);
  const pageCount = starts.length;
  return {
    whole,
    /** Quantos slides o nome da posição cita ("Slides 4 a 6 de 9"): no centro, só o do meio. */
    named: centered ? 1 : whole,
    /** Os slides inteiros à vista: quantos antes e quantos depois do que parou. */
    view,
    maxIndex,
    starts,
    pageCount,
    single: pageCount <= 1,
    index,
    page: pageOf(starts, index),
    setIndex,
  };
}

interface ScrollOptions {
  viewport: HTMLElement | null;
  index: number;
  align: CarouselAlign;
  /** O eixo em que a viewport rola. */
  axis: CarouselAxis;
  maxIndex: number;
  starts: readonly number[];
  setIndex: (index: number) => void;
}

/**
 * Liga o slide à vista à rolagem nativa, nos dois sentidos: a troca do
 * índice rola a viewport, e o gesto que para noutro slide troca o índice.
 */
export function useCarouselScroll(options: ScrollOptions) {
  const { viewport, index, align, axis, maxIndex, starts, setIndex } = options;
  // O índice que a rolagem já mostra: a troca vinda do gesto não rola de novo.
  const shownIndex = useRef(0);
  // Rolagem pedida por código em andamento: o que passa pelo caminho não conta.
  const pending = useRef(false);
  const mounted = useRef(false);
  const indexRef = useRef(index);
  const limits = useRef({ maxIndex, align, axis });
  useLayoutEffect(() => {
    indexRef.current = index;
    limits.current = { maxIndex, align, axis };
  });

  useLayoutEffect(() => {
    if (!viewport) return;
    if (index !== shownIndex.current) {
      shownIndex.current = index;
      pending.current = scrollToSlide(viewport, index, align, !mounted.current, axis);
    }
    mounted.current = true;
  }, [viewport, index, align, axis]);

  useEffect(() => {
    if (!viewport) return;
    let frame = 0;
    let settle: ReturnType<typeof setTimeout> | undefined;
    const read = () => {
      const { maxIndex: last, align: snap, axis: along } = limits.current;
      const found = detectIndex(viewport, last, snap, along);
      if (found === undefined || found === shownIndex.current) return;
      shownIndex.current = found;
      setIndex(found);
    };
    const onSettle = () => {
      pending.current = false;
      read();
    };
    const onScroll = () => {
      clearTimeout(settle);
      settle = setTimeout(onSettle, SETTLE_MS);
      if (pending.current) return;
      cancelAnimationFrame(frame);
      frame = requestAnimationFrame(read);
    };
    viewport.addEventListener("scroll", onScroll, { passive: true });
    return () => {
      viewport.removeEventListener("scroll", onScroll);
      cancelAnimationFrame(frame);
      clearTimeout(settle);
    };
  }, [viewport, setIndex]);

  const goTo = useCallback(
    (next: number) => setIndex(clamp(Math.round(next), 0, limits.current.maxIndex)),
    [setIndex],
  );
  const move = useCallback(
    (direction: "previous" | "next", wrap: boolean) => {
      const target = stepFrom(starts, indexRef.current, direction, wrap);
      if (target !== undefined) setIndex(target);
      return target;
    },
    [starts, setIndex],
  );
  return { goTo, move };
}

type PlayState = "auto" | "playing" | "paused";

interface AutoplayOptions {
  autoplay: boolean | number;
  single: boolean;
  root: HTMLElement | null;
  dragging: boolean;
  /** Reinicia a contagem a cada troca, de quem quer que venha. */
  index: number;
  advance: () => void;
}

type RootHandlers = Pick<CarouselProps, "onPointerEnter" | "onPointerLeave" | "onFocus" | "onBlur">;

/**
 * A troca automática: roda enquanto está ligada, à vista e sem mouse, foco
 * nem arraste em cima. No movimento reduzido não começa sozinha.
 */
export function useCarouselAutoplay(options: AutoplayOptions) {
  const { autoplay, single, root, dragging, index, advance } = options;
  const reducedMotion = useMediaQuery("(prefers-reduced-motion: reduce)");
  const [playState, setPlayState] = useState<PlayState>("auto");
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const inView = useInView(root, { enabled: autoplay !== false });
  const interval = autoplayInterval(autoplay);
  const hasAutoplay = interval !== undefined && !single;
  const playing =
    hasAutoplay && (playState === "playing" || (playState === "auto" && !reducedMotion));
  const running = playing && !hovered && !focused && !dragging && inView;
  useEffect(() => {
    if (!running || interval === undefined) return;
    const timer = setTimeout(() => {
      if (typeof document !== "undefined" && document.hidden) return;
      advance();
    }, interval);
    return () => clearTimeout(timer);
  }, [running, interval, advance, index]);

  /** Os eventos da raiz que seguram a troca, encadeados com os de quem usa. */
  const rootHandlers = (own: RootHandlers) => ({
    onPointerEnter: (event: PointerEvent<HTMLDivElement>) => {
      own.onPointerEnter?.(event);
      if (event.pointerType === "mouse") setHovered(true);
    },
    onPointerLeave: (event: PointerEvent<HTMLDivElement>) => {
      own.onPointerLeave?.(event);
      setHovered(false);
    },
    onFocus: (event: FocusEvent<HTMLDivElement>) => {
      own.onFocus?.(event);
      // Só o foco do teclado segura a troca: o clique numa seta não a deixa parada.
      if (event.target.matches(":focus-visible")) setFocused(true);
    },
    onBlur: (event: FocusEvent<HTMLDivElement>) => {
      own.onBlur?.(event);
      if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
    },
  });

  const play = useCallback(() => setPlayState("playing"), []);
  const pause = useCallback(() => setPlayState("paused"), []);
  return { interval, hasAutoplay, playing, running, play, pause, rootHandlers };
}

interface ApiPosition {
  index: number;
  page: number;
  pageCount: number;
  slideCount: number;
  single: boolean;
}

interface ApiMoves {
  move: (direction: "previous" | "next", wrap: boolean) => number | undefined;
  goTo: (index: number) => void;
  loop: boolean;
}

/** O que o `useCarousel()` entrega ao conteúdo dos slides, e se há para onde ir de cada lado. */
export function useCarouselApi(
  position: ApiPosition,
  moves: ApiMoves,
  auto: { playing: boolean; play: () => void; pause: () => void },
) {
  const { index, page, pageCount, slideCount, single } = position;
  const { move, goTo, loop } = moves;
  const { playing, play, pause } = auto;
  const canPrevious = !single && (loop || page > 0);
  const canNext = !single && (loop || page < pageCount - 1);
  const api = useMemo<CarouselApi>(
    () => ({
      index,
      page,
      pageCount,
      slideCount,
      canPrevious,
      canNext,
      previous: () => void move("previous", loop),
      next: () => void move("next", loop),
      goTo,
      playing,
      play,
      pause,
    }),
    [
      index,
      page,
      pageCount,
      slideCount,
      canPrevious,
      canNext,
      move,
      loop,
      goTo,
      playing,
      play,
      pause,
    ],
  );
  return { api, canPrevious, canNext };
}

/**
 * A raiz em estado (a troca automática a observa) e a ref que a guarda e
 * repassa a de quem usa. Estável entre renders: a ref que muda a cada render
 * desmontaria e montaria a raiz.
 */
export function useRootRef(ref: Ref<HTMLDivElement> | undefined) {
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const rootRef = useCallback(
    (node: HTMLDivElement | null) => {
      setRoot(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );
  return [root, rootRef] as const;
}

/** As classes e as variáveis da viewport para `slidesPerView` e `gap` por breakpoint. */
export function useCarouselViewportVars(
  slidesPerView: Responsive<number>,
  gap: Responsive<SpaceToken>,
) {
  const { mobileBreakpoint } = useKit().display;
  const scope = useResponsiveScope();
  const gapOptions = { mobileBreakpoint, label: "Carousel.gap" };
  const gapClasses = cssEntries<SpaceToken>(gap, { ...gapOptions, scope, fallback: "md" }).map(
    ([name, , at]) => gapTables[at][name],
  );
  const perViewEntries = cssEntries<number>(slidesPerView, {
    mobileBreakpoint,
    scope,
    fallback: 1,
  });
  const perViewVars: Record<string, string> = {};
  for (const [name, count] of perViewEntries)
    perViewVars[`--cpv-${name}`] = `${sanePerView(count)}`;
  return {
    style: { ...gapStyle(gap, "cg", "md", gapOptions), ...perViewVars } as CSSProperties,
    classes: [...gapClasses, ...perViewEntries.map(([name, , at]) => perViewTables[at][name])],
  };
}

/**
 * Sem nada focável nos slides (fotos), a caixa que rola vira parada de Tab:
 * o teclado precisa de um jeito de rolar o que o mouse rola. A varredura
 * roda depois do commit e a cada troca dos slides.
 */
export function useViewportStop(
  viewport: HTMLElement | null,
  single: boolean,
  contentKey: string,
): boolean {
  const [stop, setStop] = useState(false);
  useLayoutEffect(() => {
    setStop(viewport !== null && !single && tabbable(viewport).length === 0);
  }, [viewport, single, contentKey]);
  return stop;
}

/** Quanto o dedo anda, em px, para o gesto valer como troca de slide. */
export const SWIPE_THRESHOLD_PX = 40;

/**
 * O gesto na troca por opacidade, onde não há rolagem a seguir: o dedo ou a
 * caneta que desliza de lado mais de `SWIPE_THRESHOLD_PX`, e bem mais de lado
 * que para cima, troca um slide (para a esquerda avança; em RTL, o
 * contrário). O mouse fica com as setas e os pontos. A rolagem da página para
 * cima e para baixo segue com o navegador (`touch-action: pan-y` na viewport).
 */
export function useCarouselSwipe(
  viewport: HTMLElement | null,
  enabled: boolean,
  onStep: (direction: "previous" | "next") => void,
): void {
  const stepRef = useRef(onStep);
  useLayoutEffect(() => {
    stepRef.current = onStep;
  });
  useEffect(() => {
    if (!viewport || !enabled) return;
    let start: { x: number; y: number; pointerId: number } | null = null;
    const onPointerDown = (event: globalThis.PointerEvent) => {
      if (event.pointerType === "mouse") return;
      start = { x: event.clientX, y: event.clientY, pointerId: event.pointerId };
    };
    const onPointerUp = (event: globalThis.PointerEvent) => {
      if (!start || event.pointerId !== start.pointerId) return;
      const across = event.clientX - start.x;
      const along = event.clientY - start.y;
      start = null;
      if (Math.abs(across) < SWIPE_THRESHOLD_PX || Math.abs(across) < Math.abs(along) * 1.5) return;
      const rtl = getComputedStyle(viewport).direction === "rtl";
      // O conteúdo segue o dedo: puxar para o começo da leitura mostra o próximo.
      const forward = rtl ? across > 0 : across < 0;
      stepRef.current(forward ? "next" : "previous");
    };
    const onPointerCancel = () => {
      start = null;
    };
    viewport.addEventListener("pointerdown", onPointerDown);
    viewport.addEventListener("pointerup", onPointerUp);
    viewport.addEventListener("pointercancel", onPointerCancel);
    return () => {
      viewport.removeEventListener("pointerdown", onPointerDown);
      viewport.removeEventListener("pointerup", onPointerUp);
      viewport.removeEventListener("pointercancel", onPointerCancel);
    };
  }, [viewport, enabled]);
}

/**
 * Na vertical, a altura do slide é fixa (a da viewport pelos slides por vez):
 * o conteúdo que não cabe fica cortado. Confere depois do layout e avisa em
 * dev, dizendo qual slide e o que mudar.
 */
export function useVerticalFitWarning(
  viewport: HTMLElement | null,
  enabled: boolean,
  contentKey: string,
): void {
  useEffect(() => {
    if (!viewport || !enabled) return;
    const slides = viewport.querySelectorAll<HTMLElement>(
      ':scope > [data-slot="carousel-list"] > [data-slot="carousel-slide"]',
    );
    const tight = Array.from(slides).findIndex(
      (slide) => slide.scrollHeight > slide.clientHeight + 1,
    );
    if (tight >= 0) {
      warnOnce(
        `Carousel: na vertical, o conteúdo do slide ${tight + 1} não cabe na altura do slide e ficou cortado. ` +
          "Aumente a `--carousel-height`, mostre menos slides por vez (`slidesPerView`) ou encurte o conteúdo.",
      );
    }
  }, [viewport, enabled, contentKey]);
}

export function useCarouselWarnings({
  arrows,
  indicators,
  slideCount,
  autoplay,
  fade,
  slidesPerView,
  thumbnailCount,
}: {
  arrows: Responsive<CarouselArrows>;
  indicators: CarouselIndicators;
  slideCount: number;
  autoplay: boolean | number;
  fade: boolean;
  slidesPerView: Responsive<number>;
  /** Quantas miniaturas vieram; `undefined` sem a faixa. */
  thumbnailCount: number | undefined;
}) {
  useEffect(() => {
    const keyboardWay = indicators === "dots" || thumbnailCount !== undefined;
    if (arrows === "none" && !keyboardWay && slideCount > 1) {
      warnOnce(
        'Carousel: sem setas (`arrows="none"`) e sem pontos, o teclado não troca de slide. ' +
          'Deixe as setas em algum breakpoint ou use `indicators="dots"`.',
      );
    }
    if (typeof autoplay === "number" && !(Number.isFinite(autoplay) && autoplay > 0)) {
      warnOnce(
        `Carousel: autoplay inválido (${String(autoplay)}); a troca automática ficou desligada. ` +
          "Passe `true` (5 s) ou o intervalo em ms.",
      );
    }
    if (fade && slidesPerView !== 1) {
      warnOnce(
        'Carousel: `transition="fade"` mostra um slide por vez; o `slidesPerView` foi ignorado. ' +
          'Tire o `slidesPerView` ou volte para `transition="slide"`.',
      );
    }
    if (thumbnailCount !== undefined && thumbnailCount !== slideCount) {
      warnOnce(
        `Carousel: \`thumbnails\` tem ${thumbnailCount} item(ns) para ${slideCount} slide(s); ` +
          "passe uma miniatura por slide, na mesma ordem.",
      );
    }
  }, [arrows, indicators, slideCount, autoplay, fade, slidesPerView, thumbnailCount]);
}
