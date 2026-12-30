import {
  Children,
  createContext,
  useCallback,
  useContext,
  useId,
  useState,
  type ComponentProps,
  type CSSProperties,
  type KeyboardEvent,
  type ReactNode,
} from "react";

import type { ButtonProps } from "../../actions/button/button";
import { useDragScroll } from "../../shell/scroll-row/use-drag-scroll";
import { useAnnounce } from "../../../lib/announcer";
import type { Responsive } from "../../../lib/breakpoints";
import {
  renderSlot,
  resolvePartClass,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import type { SpaceToken } from "../../../lib/space";
import { cn } from "../../../lib/utils";
import {
  CarouselArrow,
  CarouselIndicators as CarouselIndicatorsView,
  CarouselPlayButton,
  CarouselViewport,
  positionText,
  slideKey,
  type CarouselKeyTarget,
} from "./carousel-controls";
import {
  clamp,
  useCarouselApi,
  useCarouselAutoplay,
  useCarouselPages,
  useCarouselScroll,
  useCarouselViewportVars,
  useCarouselWarnings,
  useRootRef,
  useViewportStop,
} from "./carousel-hooks";
import {
  arrowDisplayTables,
  arrowTables,
  rootAutoplayClass,
  rootClass,
  type CarouselAlign,
  type CarouselArrows,
} from "./carousel.styles";

export { CAROUSEL_AUTOPLAY_MS } from "./carousel-hooks";
export type { CarouselAlign, CarouselArrows } from "./carousel.styles";

/** O que diz em que slide a pessoa está: pontos, contador ("2 / 5") ou nada. */
export type CarouselIndicators = "dots" | "counter" | "none";

/** Quanto cada seta (e a troca automática) anda: a página à vista, ou um slide. */
export type CarouselStep = "page" | "slide";

/** Acima disto, os pontos viram o contador: uma fila longa de pontos não cabe no celular nem diz onde se está. */
export const CAROUSEL_MAX_DOTS = 8;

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
    value,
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
  const { messages } = useKit();
  const announce = useAnnounce();
  const viewportId = useId();

  const slides = Children.toArray(children);
  const slideCount = slides.length;
  const pages = useCarouselPages({
    slideCount,
    slidesPerView,
    step,
    align,
    value,
    defaultValue,
    onValueChange,
  });
  const { whole, maxIndex, starts, pageCount, single, index, page, setIndex } = pages;

  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [root, rootRef] = useRootRef(ref);
  const dragging = useDragScroll(viewport);
  const viewportStop = useViewportStop(viewport, single, slides.map(slideKey).join("|"));
  const { goTo, move } = useCarouselScroll({ viewport, index, align, maxIndex, starts, setIndex });

  // Dito ao leitor de tela só na troca pedida pela pessoa (seta ou ponto): a
  // automática não interrompe a leitura.
  const say = (target: number | undefined) => {
    if (target !== undefined) announce(positionText(messages, target, whole, slideCount));
  };

  const advance = useCallback(() => void move("next", true), [move]);
  const auto = useCarouselAutoplay({ autoplay, single, root, dragging, index, advance });
  const { interval, hasAutoplay, playing, running, play, pause } = auto;
  useCarouselWarnings({ arrows, indicators, slideCount, autoplay });

  const state: CarouselClassState = { playing, dragging, active: false, side: undefined };
  const position = { index, page, pageCount, slideCount, single };
  const { api, canPrevious, canNext } = useCarouselApi(position, { move, goTo, loop }, auto);

  // As classes e variáveis das props por breakpoint.
  const arrowModeClass = useResponsiveClasses(arrows, arrowTables, "overlay", "Carousel.arrows");
  const arrowDisplayClass = useResponsiveClasses(arrows, arrowDisplayTables, "overlay");
  const viewportVars = useCarouselViewportVars(slidesPerView, gap);

  // A troca pedida por ponto ou tecla: vai ao slide e diz a posição.
  const show = (target: number | undefined) => {
    if (target === undefined) return;
    setIndex(target);
    say(target);
  };
  const goToPage = (target: number) => show(starts[clamp(target, 0, pageCount - 1)]);
  // As teclas na caixa que rola: um passo, ou a ponta (Home e End).
  const onNavigate = (to: CarouselKeyTarget) =>
    show(to === "home" ? starts[0] : to === "end" ? starts[pageCount - 1] : move(to, loop));

  const custom = { classNames, slotProps, slots };
  const arrow = (side: "start" | "end") => (
    <CarouselArrow
      {...custom}
      side={side}
      atEdge={side === "start" ? !canPrevious : !canNext}
      viewportId={viewportId}
      displayClass={arrowDisplayClass}
      state={state}
      onGo={() => say(move(side === "start" ? "previous" : "next", loop))}
    />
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
        {...auto.rootHandlers({ onPointerEnter, onPointerLeave, onFocus, onBlur })}
      >
        {/* Os controles vêm antes dos slides na ordem do Tab (padrão ARIA). */}
        {hasAutoplay && (
          <CarouselPlayButton
            {...custom}
            playing={playing}
            state={state}
            onToggle={playing ? pause : play}
          />
        )}
        {!single && arrow("start")}
        {!single && arrow("end")}
        <CarouselViewport
          ref={setViewport}
          id={viewportId}
          stop={viewportStop}
          vars={viewportVars}
          slides={slides}
          index={index}
          whole={whole}
          align={align}
          state={state}
          classNames={classNames}
          onNavigate={onNavigate}
        />
        {!single && indicators !== "none" && (
          <CarouselIndicatorsView
            {...custom}
            dots={indicators === "dots" && pageCount <= CAROUSEL_MAX_DOTS}
            starts={starts}
            page={page}
            index={index}
            whole={whole}
            slideCount={slideCount}
            viewportId={viewportId}
            running={running}
            state={state}
            goToPage={goToPage}
          />
        )}
      </div>
    </CarouselContext.Provider>
  );
}
