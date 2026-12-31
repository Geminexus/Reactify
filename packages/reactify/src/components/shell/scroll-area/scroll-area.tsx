import { useCallback, type ComponentPropsWithRef, type CSSProperties, type ReactNode } from "react";
import { ScrollArea as ScrollAreaPrimitive } from "@base-ui/react/scroll-area";

import { resolveCssLength } from "../../../lib/css-length";
import { type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import { ScrollBar } from "../../../primitives/scroll-area";

/**
 * As partes da `ScrollArea` que aceitam classe em `classNames`: `viewport` (a
 * caixa que rola) e `scrollbar` (cada barra). A raiz é o `className`.
 */
export const scrollAreaParts = ["viewport", "scrollbar"] as const;
export type ScrollAreaPart = (typeof scrollAreaParts)[number];

/** Os atributos `data-*` estáveis da `ScrollArea`. */
export const scrollAreaStates = [
  {
    part: "root",
    attr: "data-direction",
    values: ["vertical", "horizontal", "both"],
    when: "O sentido em que a área rola (`direction`).",
  },
  {
    part: "root",
    attr: "data-scrollbar",
    values: ["auto", "always"],
    when: "Quando a barra aparece (`scrollbar`).",
  },
  {
    part: ["root", "viewport", "scrollbar"],
    attr: "data-has-overflow-y",
    when: "Há conteúdo além da altura visível.",
  },
  {
    part: ["root", "viewport", "scrollbar"],
    attr: "data-has-overflow-x",
    when: "Há conteúdo além da largura visível.",
  },
  {
    part: ["root", "viewport", "scrollbar"],
    attr: "data-overflow-y-start",
    when: "Há conteúdo escondido acima.",
  },
  {
    part: ["root", "viewport", "scrollbar"],
    attr: "data-overflow-y-end",
    when: "Há conteúdo escondido abaixo.",
  },
  {
    part: ["root", "viewport", "scrollbar"],
    attr: "data-overflow-x-start",
    when: "Há conteúdo escondido antes do início da linha.",
  },
  {
    part: ["root", "viewport", "scrollbar"],
    attr: "data-overflow-x-end",
    when: "Há conteúdo escondido depois do fim da linha.",
  },
  {
    part: ["root", "viewport", "scrollbar"],
    attr: "data-scrolling",
    when: "A área está rolando agora.",
  },
  { part: "scrollbar", attr: "data-hovering", when: "O ponteiro está sobre a área." },
  {
    part: "viewport",
    attr: "data-scroll-start",
    when: "Há conteúdo escondido antes do começo, no eixo do esmaecimento.",
  },
  {
    part: "viewport",
    attr: "data-scroll-end",
    when: "Há conteúdo escondido depois do fim, no eixo do esmaecimento.",
  },
] as const satisfies readonly StateAttribute<ScrollAreaPart>[];

export interface ScrollAreaProps
  extends Omit<ComponentPropsWithRef<"div">, "children" | "className">, KitCommonProps {
  /** O conteúdo que rola. */
  children: ReactNode;
  /**
   * O sentido: `vertical` (padrão), `horizontal` ou `both`. Em `both` não há
   * esmaecimento (as duas barras fazem o sinal).
   */
  direction?: "vertical" | "horizontal" | "both" | undefined;
  /**
   * A altura máxima antes de rolar: número em texto (`"64"`) é token de
   * espaçamento; ou um valor CSS (`"20rem"`, `"50dvh"`). Sem ela, a altura vem
   * da raiz (`className="h-64"`) ou do contêiner (`flex-1 min-h-0`).
   */
  maxHeight?: string | undefined;
  /** Esmaece a ponta que tem conteúdo escondido. Padrão: `true`. */
  fade?: boolean | undefined;
  /**
   * Quando a barra aparece: `auto` (padrão) ao rolar, com o ponteiro sobre a
   * área ou com o foco nela; `always`, sempre que há o que rolar.
   */
  scrollbar?: "auto" | "always" | undefined;
  /**
   * O nome da região para o leitor de tela quando ela rola e recebe o foco
   * ("Histórico do pedido"). Sem ele, vale o texto do kit ("Área com rolagem").
   */
  label?: string | undefined;
  /** Classes da raiz (é onde vai a altura: `h-64`). */
  className?: string | undefined;
  /** Classes por parte (`scrollAreaParts`). */
  classNames?: ClassNames<ScrollAreaPart> | undefined;
}

// A barra some e volta pela opacidade, na duração rápida; `always` a deixa à vista.
const scrollbarClass = {
  auto: "opacity-0 transition-opacity duration-(--duration-fast) data-hovering:opacity-100 data-scrolling:opacity-100 group-has-focus-visible/scroll-area:opacity-100",
  always: "opacity-100",
} as const;

/**
 * Uma região que rola por dentro, com a barra fina do kit no lugar da nativa:
 * o histórico num painel, a lista longa dentro de um cartão, um trecho de
 * código largo. A rolagem é a do navegador (roda, toque, teclado e leitor de
 * tela seguem iguais); a peça desenha a barra, esmaece a ponta que tem mais
 * conteúdo e, quando rola, vira uma parada de Tab com nome.
 *
 * Dê a altura na raiz (`className="h-64"`) ou use `maxHeight`. Para uma fila
 * de cartões que rola de lado com botões, use a `ScrollRow`.
 *
 * @example
 * <ScrollArea className="h-64" label="Histórico do pedido">
 *   <HistoricoDoPedido />
 * </ScrollArea>
 */
export function ScrollArea(allProps: ScrollAreaProps) {
  const {
    children,
    direction = "vertical",
    maxHeight,
    fade = true,
    scrollbar = "auto",
    label,
    className,
    classNames,
    ...rest
  } = useKitDefaults("ScrollArea", allProps);
  const vertical = direction !== "horizontal";
  const horizontal = direction !== "vertical";
  // Um eixo por medida. O esmaecimento vale no sentido único (em `both` as
  // duas máscaras disputariam a mesma propriedade); o nome da região sai da
  // medida do eixo que rola.
  const block = useScrollRegion<HTMLDivElement>({
    axis: "block",
    fade: fade && direction === "vertical",
    focusable: vertical,
    ...(label === undefined ? {} : { label }),
  });
  const inline = useScrollRegion<HTMLDivElement>({
    axis: "inline",
    fade: fade && direction === "horizontal",
    focusable: horizontal,
    ...(label === undefined ? {} : { label }),
  });
  const { ref: blockRef, className: blockClass, ...blockProps } = block.regionProps;
  const { ref: inlineRef, className: inlineClass, ...inlineProps } = inline.regionProps;
  const setViewport = useCallback(
    (node: HTMLDivElement | null) => {
      blockRef(node);
      inlineRef(node);
    },
    [blockRef, inlineRef],
  );
  // Em `both`, o nome da região vem do eixo que de fato rola.
  const byInline = direction === "horizontal" || (direction === "both" && !block.overflows);
  const viewportStyle: CSSProperties | undefined =
    maxHeight === undefined
      ? undefined
      : { maxHeight: resolveCssLength(maxHeight, "ScrollArea: maxHeight") };
  const barClass = cn(scrollbarClass[scrollbar], classNames?.scrollbar);
  return (
    <ScrollAreaPrimitive.Root
      {...rest}
      data-slot="scroll-area"
      data-direction={direction}
      data-scrollbar={scrollbar}
      className={cn("group/scroll-area relative min-w-0", className)}
    >
      <ScrollAreaPrimitive.Viewport
        {...(byInline ? inlineProps : blockProps)}
        ref={setViewport}
        data-slot="scroll-area-viewport"
        style={viewportStyle}
        className={cn(
          "size-full rounded-[inherit] outline-none focus-visible:focus-outline-flush",
          // O eixo que não rola fica travado: o conteúdo quebra em vez de vazar.
          !horizontal && "overflow-x-hidden!",
          !vertical && "overflow-y-hidden!",
          direction === "horizontal" ? inlineClass : blockClass,
          classNames?.viewport,
        )}
      >
        {children}
      </ScrollAreaPrimitive.Viewport>
      {vertical && (
        <ScrollBar orientation="vertical" data-slot="scroll-area-scrollbar" className={barClass} />
      )}
      {horizontal && (
        <ScrollBar
          orientation="horizontal"
          data-slot="scroll-area-scrollbar"
          className={barClass}
        />
      )}
      {direction === "both" && <ScrollAreaPrimitive.Corner />}
    </ScrollAreaPrimitive.Root>
  );
}
