import {
  Children,
  createContext,
  useCallback,
  useContext,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";
import { tabbable } from "tabbable";

import { Button, type ButtonProps } from "../../actions/button/button";
import { useDragScroll } from "../../shell/scroll-row/use-drag-scroll";
import { useMediaQuery } from "../../../hooks/use-media-query";
import { useAnnounce } from "../../../lib/announcer";
import { cssEntries, type Responsive } from "../../../lib/breakpoints";
import {
  mergeSlotProps,
  renderSlot,
  resolvePartClass,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { gapStyle } from "../../../lib/flex-tables";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import { useResponsiveScope } from "../../../lib/responsive-scope";
import type { SpaceToken } from "../../../lib/space";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useInView } from "../../../lib/use-in-view";
import { cn } from "../../../lib/utils";
import {
  arrowClass,
  arrowDisplayTables,
  arrowSideClass,
  arrowTables,
  counterClass,
  gapTables,
  indicatorClass,
  indicatorDotClass,
  indicatorDotRunningClass,
  indicatorProgressClass,
  indicatorsClass,
  listClass,
  perViewTables,
  playButtonClass,
  rootAutoplayClass,
  rootClass,
  slideClass,
  slideSnapClass,
  viewportClass,
  type CarouselAlign,
  type CarouselArrows,
} from "./carousel.styles";
import {
  detectIndex,
  pageOf,
  pageStarts,
  scrollToSlide,
  SETTLE_MS,
  stepFrom,
} from "./carousel-scroll";

export type { CarouselAlign, CarouselArrows } from "./carousel.styles";

/** O que diz em que slide a pessoa está: pontos, contador ("2 / 5") ou nada. */
export type CarouselIndicators = "dots" | "counter" | "none";

/** Quanto cada seta (e a troca automática) anda: a página à vista, ou um slide. */
export type CarouselStep = "page" | "slide";

/** Acima disto, os pontos viram o contador: uma fila longa de pontos não cabe no celular nem diz onde se está. */
export const CAROUSEL_MAX_DOTS = 8;

/** O intervalo da troca automática com `autoplay` em `true`, em ms. */
export const CAROUSEL_AUTOPLAY_MS = 5000;

/**
 * As partes do `Carousel` que aceitam classe em `classNames`: `viewport` (a
 * caixa que rola), `list` (a linha de slides), `slide` (cada slide), `arrow`
 * (as duas setas), `indicators` (o grupo de pontos), `indicator` (cada
 * ponto), `counter` (o contador) e `playButton` (pausar e retomar a troca
 * automática). A raiz é o `className`.
 */
export const carouselParts = [
  "viewport",
  "list",
  "slide",
  "arrow",
  "indicators",
  "indicator",
  "counter",
  "playButton",
] as const;
export type CarouselPart = (typeof carouselParts)[number];

/** O estado que as classes recebem (os nomes seguem os `data-*`). */
export interface CarouselClassState {
  /** A troca automática está ligada e não foi pausada pela pessoa. */
  playing: boolean;
  /** Arraste com o mouse em andamento. */
  dragging: boolean;
  /** Na parte `slide`: o slide está na página à vista. Na `indicator`: é o da página à vista. */
  active: boolean;
  /** Só na parte `arrow`. */
  side: "start" | "end" | undefined;
}

/** Os atributos `data-*` estáveis do `Carousel`, para o CSS e os testes de quem usa. */
export const carouselStates = [
  {
    part: "root",
    attr: "data-playing",
    when: "A troca automática está ligada e não foi pausada pela pessoa.",
  },
  { part: "root", attr: "data-dragging", when: "Arraste com o mouse em andamento." },
  {
    part: "root",
    attr: "data-single",
    when: "Todos os slides cabem à vista: sem setas, indicadores nem troca automática.",
  },
  { part: "root", attr: "data-scroll-start", when: "Há slides antes da página à vista." },
  { part: "root", attr: "data-scroll-end", when: "Há slides depois da página à vista." },
  { part: "slide", attr: "data-active", when: "O slide está na página à vista." },
  { part: "indicator", attr: "data-active", when: "O ponto da página à vista." },
  {
    part: "arrow",
    attr: "data-side",
    values: ["start", "end"],
    when: "O lado da seta, no sentido da leitura.",
  },
] as const satisfies readonly StateAttribute<CarouselPart>[];

/** As props do `Carousel` que aceitam valor por breakpoint. */
export const carouselResponsiveProps = ["slidesPerView", "gap", "arrows"] as const;

/**
 * As props do `Button` que a seta e o botão de pausa aceitam: as de estilo e
 * as nativas do `button`. O carrossel guarda `size` ("icon"), `onClick`, o
 * nome acessível, o `aria-controls` e o ícone.
 */
export type CarouselButtonProps = Partial<
  Pick<ButtonProps, "variant" | "color" | "rounded" | "className" | "classNames">
> &
  Omit<
    ComponentProps<"button">,
    "onClick" | "children" | "aria-label" | "aria-controls" | "color" | "disabled"
  >;

/** As subpeças do kit que o carrossel desenha, para o `slotProps`. */
export interface CarouselSlotProps {
  /** As duas setas (`variant`, `color`, `rounded`, `className`…). */
  arrow: CarouselButtonProps;
  /** O botão de pausar e retomar a troca automática. */
  playButton: CarouselButtonProps;
}

/** As variáveis do slot `arrow` (cada seta). */
export interface CarouselArrowSlot {
  side: "start" | "end";
  /** Na ponta, sem `loop`: nada a mostrar desse lado (`aria-disabled` na seta do kit). */
  atEdge: boolean;
  /** O nome acessível da seta ("Slide anterior", "Próximo slide"). */
  label: string;
  /** O id da viewport, para o `aria-controls`. */
  controls: string;
  /** A posição da seta no modo em vigor (`arrows`). */
  className: string;
  /** Anda um passo (`step`) para este lado; sem efeito na ponta. */
  go: () => void;
}

/** As variáveis do slot `indicators` (o grupo inteiro, pontos ou contador). */
export interface CarouselIndicatorsSlot {
  /** A página à vista, a partir de 0. */
  page: number;
  pageCount: number;
  /** Vai à página dada. */
  goToPage: (page: number) => void;
  /** A posição do grupo na linha de baixo. */
  className: string;
}

/**
 * O que o conteúdo de um slide (ou um slot) lê e comanda, por `useCarousel()`.
 */
export interface CarouselApi {
  /** O primeiro slide à vista, a partir de 0. */
  index: number;
  /** A página à vista, a partir de 0. */
  page: number;
  pageCount: number;
  slideCount: number;
  /** Se há para onde voltar (sempre `true` com `loop` e mais de uma página). */
  canPrevious: boolean;
  /** Se há para onde avançar (sempre `true` com `loop` e mais de uma página). */
  canNext: boolean;
  previous: () => void;
  next: () => void;
  /** Vai ao slide dado (limitado ao último que alinha). */
  goTo: (index: number) => void;
  /** A troca automática está ligada e não foi pausada pela pessoa. */
  playing: boolean;
  play: () => void;
  pause: () => void;
}

const CarouselContext = createContext<CarouselApi | undefined>(undefined);

/**
 * O carrossel em volta, para o conteúdo de um slide agir nele: avançar ao
 * concluir uma etapa, voltar, ir a um slide, pausar. Fora de um `Carousel`,
 * lança.
 *
 * @example
 * function Etapa() {
 *   const { next, canNext } = useCarousel();
 *   return <Button onClick={next} disabled={!canNext}>Continuar</Button>;
 * }
 */
export function useCarousel(): CarouselApi {
  const api = useContext(CarouselContext);
  if (!api) throw new Error("useCarousel só vale dentro de um <Carousel>.");
  return api;
}

export interface CarouselProps
  extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange">, KitCommonProps {
  /** Os slides: cada filho direto é um slide. */
  children: ReactNode;
  /**
   * Nome acessível do carrossel ("Destaques da semana"). O leitor de tela o
   * anuncia com o papel ("carrossel"). Com mais de um carrossel na tela, dê
   * um nome a cada um.
   */
  label?: string;
  /** O primeiro slide à vista, a partir de 0 (controlado). */
  value?: number;
  /** O primeiro slide à vista no início (não controlado). Padrão: `0`. */
  defaultValue?: number;
  /** Chamado com o primeiro slide à vista quando ele muda (seta, ponto, gesto, troca automática). */
  onValueChange?: (index: number) => void;
  /**
   * Quantos slides aparecem por vez. Por breakpoint (`{ base: 1, sm: 2, lg: 3 }`).
   * Com fração (`1.15`), o próximo slide espia na ponta e convida ao gesto.
   * Padrão: `1`.
   */
  slidesPerView?: Responsive<number>;
  /**
   * Quanto cada seta (e a troca automática) anda: `page` leva à próxima
   * página de slides inteiros; `slide`, um slide por vez. Padrão: `"page"`.
   */
  step?: CarouselStep;
  /** Espaço entre os slides, da escala. Por breakpoint. Padrão: `"md"`. */
  gap?: Responsive<SpaceToken>;
  /**
   * Onde o slide para: `start` alinha ao início; `center`, ao meio (com
   * `slidesPerView` em fração, os vizinhos espiam dos dois lados). Padrão:
   * `"start"`.
   */
  align?: CarouselAlign;
  /**
   * Na última página, a seta de avançar volta à primeira (e a de voltar, na
   * primeira, vai à última). Sem ele, a seta da ponta fica desabilitada.
   * Padrão: `false`.
   */
  loop?: boolean;
  /**
   * Troca de página sozinho: `true` a cada 5 s, ou o intervalo em ms. No fim,
   * volta ao começo. Para enquanto o mouse ou o foco estão em cima, fora da
   * tela e durante o arraste; um botão de pausar aparece ao lado dos
   * indicadores. No movimento reduzido não começa sozinho: fica pausado até
   * a pessoa retomar. Padrão: `false`.
   */
  autoplay?: boolean | number;
  /**
   * As setas: `overlay` por cima das pontas dos slides, `below` na linha de
   * baixo (ao lado dos indicadores, sem cobrir o conteúdo) ou `none`. Por
   * breakpoint. Padrão: `{ mobile: "none" }` sobre `overlay` (no celular, o
   * gesto e os indicadores bastam).
   */
  arrows?: Responsive<CarouselArrows>;
  /**
   * O que diz onde a pessoa está: `dots` (um ponto por página, clicável),
   * `counter` ("2 / 5") ou `none`. Com mais de 8 páginas, os pontos viram o
   * contador. Padrão: `"dots"`.
   */
  indicators?: CarouselIndicators;
  /** Classes da raiz. */
  className?: string;
  /**
   * Classes por parte (`carouselParts`). Cada parte aceita texto ou função
   * do estado (`CarouselClassState`):
   * `{ slide: ({ active }) => (active ? undefined : "opacity-60") }`.
   */
  classNames?: ClassNames<CarouselPart, CarouselClassState>;
  /**
   * Props das subpeças (`CarouselSlotProps`): `arrow` vai às duas setas e
   * `playButton` ao botão de pausar (`variant`, `color`, `rounded`,
   * `className`…).
   *
   * @example
   * <Carousel slotProps={{ arrow: { variant: "flat", color: "primary" } }}>…</Carousel>
   */
  slotProps?: SlotProps<CarouselSlotProps>;
  /**
   * Conteúdo trocável por parte, com `renderDefault` para embrulhar o do kit:
   * `arrow` desenha cada seta (`CarouselArrowSlot`) e `indicators`, o grupo
   * de pontos ou o contador (`CarouselIndicatorsSlot`). Aplique o `className`
   * recebido para manter a posição.
   *
   * @example
   * slots={{ indicators: ({ page, pageCount, className }) => <Progress className={className} value={page + 1} max={pageCount} /> }}
   */
  slots?: Slots<{ arrow: CarouselArrowSlot; indicators: CarouselIndicatorsSlot }>;
}

type PlayState = "auto" | "playing" | "paused";

/**
 * Carrossel: um slide por vez (ou alguns, com `slidesPerView`), com gesto
 * (dedo, trackpad e arraste do mouse), setas, indicadores, laço e troca
 * automática com pausa. Cada filho direto é um slide de mesma altura. A
 * rolagem é a nativa do navegador, com `scroll-snap`: funciona sem JS e no
 * servidor sai já na largura certa.
 *
 * Segue o padrão ARIA de carrossel: a raiz e cada slide têm papel e posição
 * ("2 de 5"), as setas e os pontos são botões com nome, os pontos são uma
 * parada de Tab (as setas do teclado andam entre eles) e a troca automática
 * para no hover, no foco e por um botão próprio.
 *
 * Para uma fileira livre de muitos itens (chips, capas, cards que não formam
 * páginas), use a `ScrollRow`; para logos que andam sozinhos, o `Marquee`.
 * `slidesPerView`, `step`, `gap`, `align`, `loop`, `autoplay`, `arrows` e
 * `indicators` aceitam padrão pelo `KitDefaults` (chave `Carousel`).
 *
 * @example
 * <Carousel label="Fotos do produto">{fotos.map((foto) => <Image key={foto.src} {...foto} />)}</Carousel>
 *
 * @example
 * <Carousel
 *   label="Mais vendidos"
 *   slidesPerView={{ base: 1.15, sm: 2, lg: 3 }}
 *   arrows="below"
 *   loop
 * >
 *   {produtos.map((produto) => <ProductCard key={produto.id} produto={produto} />)}
 * </Carousel>
 */
export function Carousel(allProps: CarouselProps) {
  const {
    children,
    label,
    value: valueProp,
    defaultValue = 0,
    onValueChange,
    slidesPerView = 1,
    step = "page",
    gap = "md",
    align = "start",
    loop = false,
    autoplay = false,
    arrows = { mobile: "none" },
    indicators = "dots",
    className,
    classNames,
    slotProps,
    slots,
    style,
    ref,
    onPointerEnter,
    onPointerLeave,
    onFocus,
    onBlur,
    ...rest
  } = useKitDefaults("Carousel", allProps, {
    slidesPerView: 1,
    gap: "md",
    arrows: "overlay",
  });
  const { messages, icons, display } = useKit();
  const { mobileBreakpoint } = display;
  const scope = useResponsiveScope();
  const announce = useAnnounce();
  const viewportId = useId();

  const slides = Children.toArray(children);
  const slideCount = slides.length;

  // Os slides por vez do breakpoint em vigor: decide as páginas (a árvore dos
  // pontos). A largura do slide sai do CSS, sem esperar a medida.
  const perViewNow = useResponsiveValue(slidesPerView, {
    fallback: 1,
    label: "Carousel.slidesPerView",
  });
  const perView = sanePerView(perViewNow ?? 1);
  const whole = Math.max(1, Math.floor(perView + 0.001));
  // No centro, todo slide tem a sua parada; no início, o último que alinha é
  // o que ainda enche a página.
  const maxIndex = Math.max(0, align === "center" ? slideCount - 1 : slideCount - whole);
  const stepSize = step === "page" ? whole : 1;
  const starts = useMemo(() => pageStarts(maxIndex, stepSize), [maxIndex, stepSize]);
  const pageCount = starts.length;
  const single = pageCount <= 1;

  const [rawIndex, setIndex] = useControllableState<number>({
    value: valueProp,
    defaultValue,
    onChange: onValueChange,
    name: "Carousel.value",
  });
  const index = clamp(Number.isFinite(rawIndex) ? Math.round(rawIndex) : 0, 0, maxIndex);
  const page = pageOf(starts, index);

  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [root, setRoot] = useState<HTMLDivElement | null>(null);
  const dragging = useDragScroll(viewport);
  // Estável entre renders: a ref que muda a cada render desmontaria e montaria a raiz.
  const rootRef = useCallback(
    (node: HTMLDivElement | null) => {
      setRoot(node);
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [ref],
  );

  // Sem nada focável nos slides (fotos), a caixa que rola vira parada de Tab:
  // o teclado precisa de um jeito de rolar o que o mouse rola. A varredura
  // roda depois do commit e a cada troca dos slides.
  const contentKey = slides.map(slideKey).join("|");
  const [viewportStop, setViewportStop] = useState(false);
  useLayoutEffect(() => {
    setViewportStop(viewport !== null && !single && tabbable(viewport).length === 0);
  }, [viewport, single, contentKey]);

  // O índice que a rolagem já mostra: a troca vinda do gesto não rola de novo.
  const shownIndex = useRef(0);
  // Rolagem pedida por código em andamento: o que passa pelo caminho não conta.
  const pending = useRef(false);
  const mounted = useRef(false);
  const indexRef = useRef(index);
  const limits = useRef({ maxIndex, align });
  useLayoutEffect(() => {
    indexRef.current = index;
    limits.current = { maxIndex, align };
  });

  useLayoutEffect(() => {
    if (!viewport) return;
    if (index !== shownIndex.current) {
      shownIndex.current = index;
      pending.current = scrollToSlide(viewport, index, align, !mounted.current);
    }
    mounted.current = true;
  }, [viewport, index, align]);

  useEffect(() => {
    if (!viewport) return;
    let frame = 0;
    let settle: ReturnType<typeof setTimeout> | undefined;
    const read = () => {
      const { maxIndex: last, align: snap } = limits.current;
      const found = detectIndex(viewport, last, snap);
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

  // Dito ao leitor de tela só na troca pedida pela pessoa (seta ou ponto): a
  // automática não interrompe a leitura.
  const say = (target: number | undefined) => {
    if (target === undefined) return;
    const first = target + 1;
    announce(messages.carouselPosition(first, Math.min(slideCount, target + whole), slideCount));
  };

  // A troca automática.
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
      move("next", true);
    }, interval);
    return () => clearTimeout(timer);
    // O `index` reinicia a contagem a cada troca, de quem quer que venha.
  }, [running, interval, move, index]);

  useCarouselWarnings({ arrows, indicators, slideCount, autoplay });

  const state: CarouselClassState = { playing, dragging, active: false, side: undefined };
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
      play: () => setPlayState("playing"),
      pause: () => setPlayState("paused"),
    }),
    [index, page, pageCount, slideCount, canPrevious, canNext, move, loop, goTo, playing],
  );

  // As classes e variáveis das props por breakpoint.
  const arrowModeClass = useResponsiveClasses(arrows, arrowTables, "overlay", "Carousel.arrows");
  const arrowDisplayClass = useResponsiveClasses(arrows, arrowDisplayTables, "overlay");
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
  const viewportVars = {
    ...gapStyle(gap, "cg", "md", gapOptions),
    ...perViewVars,
  } as CSSProperties;

  const showDots = indicators === "dots" && pageCount <= CAROUSEL_MAX_DOTS;
  const showCounter = indicators === "counter" || (indicators === "dots" && !showDots);

  const renderArrow = (side: "start" | "end") => {
    const atEdge = side === "start" ? !canPrevious : !canNext;
    const { className: lookClass, ...look } = mergeSlotProps<CarouselButtonProps>(
      { variant: "outlined", color: "neutral", rounded: "full" },
      slotProps?.arrow,
    );
    const vars: CarouselArrowSlot = {
      side,
      atEdge,
      label: side === "start" ? messages.carouselPrevious : messages.carouselNext,
      controls: viewportId,
      className: cn(arrowClass, arrowSideClass[side], arrowDisplayClass),
      go: () => {
        if (!atEdge) say(move(side === "start" ? "previous" : "next", loop));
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
  };

  const goToPage = (target: number) => {
    const start = starts[clamp(target, 0, pageCount - 1)];
    setIndex(start);
    say(start);
  };

  const positionOf = (target: number) => {
    const first = starts[target] + 1;
    return messages.carouselPosition(first, Math.min(slideCount, first - 1 + whole), slideCount);
  };

  // Com o foco na própria caixa (sem nada focável nos slides), as setas do
  // teclado andam um passo, e Home e End vão às pontas.
  const onViewportKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.target !== event.currentTarget) return;
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
    let target: number | undefined;
    if (event.key === forward) target = move("next", loop);
    else if (event.key === backward) target = move("previous", loop);
    else if (event.key === "Home") target = starts[0];
    else if (event.key === "End") target = starts[pageCount - 1];
    else return;
    event.preventDefault();
    if (target === undefined) return;
    setIndex(target);
    say(target);
  };

  const onIndicatorKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const rtl = getComputedStyle(event.currentTarget).direction === "rtl";
    const forward = rtl ? "ArrowLeft" : "ArrowRight";
    const backward = rtl ? "ArrowRight" : "ArrowLeft";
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

  const renderIndicators = () => {
    if (showDots) {
      return (
        <div
          role="group"
          aria-label={messages.carouselPages}
          data-slot="carousel-indicators"
          className={cn(indicatorsClass, resolvePartClass(classNames?.indicators, state))}
          onKeyDown={onIndicatorKeyDown}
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
    return (
      <p
        data-slot="carousel-counter"
        className={cn(counterClass, resolvePartClass(classNames?.counter, state))}
      >
        <span aria-hidden>{messages.carouselCounter(page + 1, pageCount)}</span>
        <span className="sr-only">{positionOf(page)}</span>
      </p>
    );
  };

  const playLook = mergeSlotProps<CarouselButtonProps>(
    { variant: "text", color: "neutral", rounded: "full" },
    slotProps?.playButton,
  );

  return (
    <CarouselContext.Provider value={api}>
      <div
        role="group"
        aria-roledescription={messages.carouselRole}
        aria-label={label}
        {...rest}
        ref={rootRef}
        data-slot="carousel"
        data-playing={playing || undefined}
        data-dragging={dragging || undefined}
        data-single={single || undefined}
        // Os mesmos nomes da `ScrollRow`: há conteúdo escondido de cada lado.
        data-scroll-start={(!single && page > 0) || undefined}
        data-scroll-end={(!single && page < pageCount - 1) || undefined}
        style={
          interval === undefined
            ? style
            : ({ ...style, "--carousel-interval": `${interval}ms` } as CSSProperties)
        }
        className={cn(rootClass, arrowModeClass, hasAutoplay && rootAutoplayClass, className)}
        onPointerEnter={(event) => {
          onPointerEnter?.(event);
          if (event.pointerType === "mouse") setHovered(true);
        }}
        onPointerLeave={(event) => {
          onPointerLeave?.(event);
          setHovered(false);
        }}
        onFocus={(event) => {
          onFocus?.(event);
          // Só o foco do teclado segura a troca: o clique numa seta não a deixa parada.
          if (event.target.matches(":focus-visible")) setFocused(true);
        }}
        onBlur={(event) => {
          onBlur?.(event);
          if (!event.currentTarget.contains(event.relatedTarget)) setFocused(false);
        }}
      >
        {/* Os controles vêm antes dos slides na ordem do Tab (padrão ARIA). */}
        {hasAutoplay && (
          <Button
            {...playLook}
            size="icon"
            aria-label={playing ? messages.carouselPause : messages.carouselPlay}
            className={cn(
              playButtonClass,
              playLook.className,
              resolvePartClass(classNames?.playButton, state),
            )}
            onClick={() => setPlayState(playing ? "paused" : "playing")}
          >
            {playing ? icons.pause : icons.play}
          </Button>
        )}
        {!single && renderArrow("start")}
        {!single && renderArrow("end")}
        <div
          ref={setViewport}
          id={viewportId}
          data-slot="carousel-viewport"
          // Parada de Tab só sem nada focável dentro; aí é um grupo com nome.
          role={viewportStop ? "group" : undefined}
          aria-label={viewportStop ? messages.carouselSlides : undefined}
          tabIndex={viewportStop ? 0 : undefined}
          onKeyDown={onViewportKeyDown}
          style={viewportVars}
          className={cn(
            viewportClass,
            gapClasses,
            perViewEntries.map(([name, , at]) => perViewTables[at][name]),
            resolvePartClass(classNames?.viewport, state),
          )}
        >
          <div
            data-slot="carousel-list"
            className={cn(listClass, resolvePartClass(classNames?.list, state))}
          >
            {slides.map((slide, position) => {
              const active = position >= index && position < index + whole;
              return (
                <div
                  key={slideKey(slide, position)}
                  role="group"
                  aria-roledescription={messages.carouselSlideRole}
                  aria-label={messages.carouselSlide(position + 1, slideCount)}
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
        {!single &&
          indicators !== "none" &&
          renderSlot(
            slots?.indicators,
            {
              page,
              pageCount,
              goToPage,
              className: showCounter ? counterClass : indicatorsClass,
            },
            renderIndicators,
          )}
      </div>
    </CarouselContext.Provider>
  );
}

function clamp(value: number, min: number, max: number): number {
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

function slideKey(slide: ReactNode, position: number): string | number {
  if (typeof slide === "object" && slide !== null && "key" in slide && slide.key != null) {
    return slide.key;
  }
  return position;
}

function useCarouselWarnings({
  arrows,
  indicators,
  slideCount,
  autoplay,
}: {
  arrows: Responsive<CarouselArrows>;
  indicators: CarouselIndicators;
  slideCount: number;
  autoplay: boolean | number;
}) {
  useEffect(() => {
    if (arrows === "none" && indicators !== "dots" && slideCount > 1) {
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
  }, [arrows, indicators, slideCount, autoplay]);
}
