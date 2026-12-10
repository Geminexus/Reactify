import {
  useCallback,
  useId,
  useMemo,
  useState,
  type ComponentProps,
  type CSSProperties,
  type ReactNode,
} from "react";

import type { ButtonProps } from "../../actions/button/button";
import type { Responsive } from "../../../lib/breakpoints";
import {
  resolvePartClass,
  type ClassNames,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import type { SpaceToken } from "../../../lib/space";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import {
  listClass,
  rootClass,
  viewportClass,
  viewportSnapClass,
  type ScrollRowArrows,
} from "./scroll-row.styles";
import { readEntries, warnUnreachable, warnUsage } from "./scroll-row-item";
import {
  ScrollRowArrow,
  ScrollRowItemView,
  usePointerFocus,
  useScrollRowClasses,
} from "./scroll-row-parts";
import { useActiveItem } from "./use-active-item";
import { useDragScroll } from "./use-drag-scroll";
import { useRovingItems } from "./use-roving-items";

export type { ScrollRowArrows } from "./scroll-row.styles";
export { ScrollRowItem, type ScrollRowItemProps, type ScrollRowItemState } from "./scroll-row-item";

/** Quanto cada seta rola: a página visível alinhada a um item, ou um item. */
export type ScrollRowStep = "page" | "item";
/** Onde o item para ao fim do gesto (`scroll-snap`). */
export type ScrollRowSnap = "start" | "center";

/**
 * As partes da `ScrollRow` que aceitam classe em `classNames`: `viewport` (a
 * caixa que rola), `list` (a lista), `item` (cada item) e `scrollButton` (as
 * duas setas). A raiz é o `className`.
 */
export const scrollRowParts = ["viewport", "list", "item", "scrollButton"] as const;
export type ScrollRowPart = (typeof scrollRowParts)[number];

/** O estado que as classes recebem (os nomes seguem os `data-*`). */
export interface ScrollRowClassState {
  overflow: boolean;
  scrollStart: boolean;
  scrollEnd: boolean;
  /** Só na parte `item`. */
  selected: boolean;
  /** Só na parte `scrollButton`. */
  side: "start" | "end" | undefined;
}

/** Os atributos `data-*` estáveis da `ScrollRow`, para o CSS e os testes de quem usa. */
export const scrollRowStates = [
  { part: "root", attr: "data-overflow", when: "O conteúdo passa da largura visível." },
  {
    part: ["root", "viewport"],
    attr: "data-scroll-start",
    when: "Há itens escondidos antes do início.",
  },
  {
    part: ["root", "viewport"],
    attr: "data-scroll-end",
    when: "Há itens escondidos depois do fim.",
  },
  { part: "root", attr: "data-dragging", when: "Arraste com o mouse em andamento." },
  { part: "item", attr: "data-selected", when: "O item marcado (`value`)." },
  {
    part: "item",
    attr: "data-disabled",
    when: "Item que não se marca (`disabled` do `ScrollRowItem`).",
  },
  {
    part: "scrollButton",
    attr: "data-side",
    values: ["start", "end"],
    when: "O lado da seta, no sentido da leitura.",
  },
] as const satisfies readonly StateAttribute<ScrollRowPart>[];

/** As props da `ScrollRow` que aceitam valor por breakpoint. */
export const scrollRowResponsiveProps = ["arrows", "swipe", "bleed", "gap", "itemWidth"] as const;

/**
 * As props do `Button` que a seta aceita: as de estilo e as nativas do
 * `button`. A fileira guarda `size` ("icon"), `onClick`, `aria-label`,
 * `aria-controls`, `tabIndex` e o ícone.
 */
export type ScrollRowButtonProps = Partial<
  Pick<ButtonProps, "variant" | "color" | "rounded" | "className" | "classNames">
> &
  Omit<
    ComponentProps<"button">,
    "onClick" | "children" | "aria-label" | "aria-controls" | "tabIndex" | "color" | "disabled"
  >;

/** As subpeças do kit que a fileira desenha, para o `slotProps`. */
export interface ScrollRowSlotProps {
  /** As duas setas (`variant`, `color`, `rounded`, `className`…). */
  scrollButton: ScrollRowButtonProps;
}

export interface ScrollRowProps
  extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange">, KitCommonProps {
  /** Os itens. Cada filho direto é um item; `ScrollRowItem` dá valor e estado. */
  children: ReactNode;
  /** Nome acessível da fileira (a lista e, quando vira parada de Tab, a região). */
  label?: string;
  /**
   * Setas: `auto` só com estouro (a da ponta some), `always` sempre (a da
   * ponta fica desabilitada), `never` nunca. Por breakpoint, resolvido por
   * CSS. Padrão: `{ mobile: "never" }` sobre `auto` (no celular, o gesto e o
   * esmaecimento bastam). No `auto`, as setas ficam por cima das pontas
   * esmaecidas e não ocupam espaço; no `always`, a lista recua a largura da
   * seta nas duas pontas, para a seta fixa não cobrir o primeiro e o último
   * item.
   */
  arrows?: Responsive<ScrollRowArrows>;
  /**
   * Rola pelo gesto (dedo, trackpad, arraste do mouse). `false`: só as setas
   * e o foco rolam. Por breakpoint. Padrão: `true`.
   */
  swipe?: Responsive<boolean>;
  /**
   * Passo das setas: `page` leva o primeiro item cortado à ponta oposta;
   * `item` traz o próximo item cortado inteiro à vista. Padrão: `"page"`.
   */
  step?: ScrollRowStep;
  /** Onde o item para ao soltar o gesto. Padrão: `false` (sem snap). */
  snap?: ScrollRowSnap | false;
  /**
   * O item ativo (o marcado ou o link da página atual, `aria-current`) e o
   * item clicado vão para o centro. Padrão: `false` (o ativo só entra à
   * vista e o clique não rola). A fileira acha o link ativo a cada render
   * dela: a rota vem do `currentPath` do `KitProvider`, que a renderiza de
   * novo. Um link que marca `aria-current` sozinho, sem render da fileira,
   * não é trazido à vista.
   */
  centerActive?: boolean;
  /**
   * A fileira vaza até a borda da página (`--page-gutter` da `Page` e do
   * `Container`); o primeiro item segue alinhado ao conteúdo (com `arrows`
   * em `always`, recuado da largura da seta). Fora deles não faz nada. Por
   * breakpoint (`{ mobile: true }`). Padrão: `false`.
   */
  bleed?: Responsive<boolean>;
  /** Espaço entre os itens, da escala. Por breakpoint. Padrão: `"sm"`. */
  gap?: Responsive<SpaceToken>;
  /**
   * Largura de cada item: um token de espaço (`"44"`, 44 × `--spacing`), um
   * valor CSS (`"176px"`, `"11rem"`, `"var(--capa)"`) ou `"auto"`. Por
   * breakpoint (`{ base: "36", md: "44" }`); abaixo do primeiro breakpoint
   * dado, `auto`. O conteúdo do item ocupa a largura toda e encolhe com ela
   * (o texto quebra): cartões e capas saem do mesmo tamanho. `%` não vale (a
   * lista cresce com os itens); valor inválido avisa em dev e vale `auto`.
   * Padrão: sem largura (cada item mede o próprio conteúdo). Um item só muda
   * pelo `style={{ width }}` do `ScrollRowItem` (uma classe de largura perde
   * para a do breakpoint).
   */
  itemWidth?: Responsive<string>;
  /** Item marcado (controlado). `null`: nenhum. */
  value?: string | null;
  /** Item marcado no início (não controlado). Padrão: `null`. */
  defaultValue?: string | null;
  /** Chamado com o valor do item marcado pelo `select()` do item. */
  onValueChange?: (value: string) => void;
  /** Classes da raiz. */
  className?: string;
  /**
   * Classes por parte (`scrollRowParts`). Cada parte aceita texto ou função
   * do estado (`ScrollRowClassState`):
   * `{ item: ({ selected }) => (selected ? "font-medium" : undefined) }`.
   */
  classNames?: ClassNames<ScrollRowPart, ScrollRowClassState>;
  /**
   * Props das subpeças (`ScrollRowSlotProps`): `scrollButton` vai às duas
   * setas (`variant`, `color`, `rounded`, `className`…).
   *
   * @example
   * <ScrollRow label="Capas" slotProps={{ scrollButton: { variant: "flat", color: "primary" } }}>…</ScrollRow>
   */
  slotProps?: SlotProps<ScrollRowSlotProps>;
  /**
   * Conteúdo trocável por parte: `scrollButton` desenha cada seta
   * (`ScrollRowScrollButtonSlot`), com `renderDefault` para embrulhar a do
   * kit. Aplique o `className` recebido para manter a posição e o modo
   * (`arrows`), e chame `scroll` no clique. A seta própria leva
   * `tabIndex={-1}` (fica fora da ordem do Tab, como a do kit: o teclado
   * rola pelo foco), `aria-label={label}` e `aria-controls={controls}`.
   *
   * @example
   * slots={{ scrollButton: ({ side, label, controls, scroll, className, atEdge }) => <MinhaSeta lado={side} className={className} aria-label={label} aria-controls={controls} tabIndex={-1} aria-disabled={atEdge} onClick={scroll} /> }}
   */
  slots?: Slots<{ scrollButton: ScrollRowScrollButtonSlot }>;
}

/** As variáveis do slot `scrollButton` (cada seta). */
export interface ScrollRowScrollButtonSlot {
  side: "start" | "end";
  /** Na ponta: nada a rolar desse lado (`aria-disabled` na seta do kit). */
  atEdge: boolean;
  /** O nome acessível da seta ("Itens anteriores", "Próximos itens"). */
  label: string;
  /** O id da viewport, para o `aria-controls`. */
  controls: string;
  /** Posição sobre a ponta e visibilidade por `arrows`. */
  className: string;
  /** Rola um passo (`step`) para este lado; sem efeito na ponta. */
  scroll: () => void;
}

/**
 * Fileira que rola na horizontal: chips, avatares, cards e capas. Setas
 * sobrepostas às pontas (`arrows`, por breakpoint: só com estouro, sempre ou
 * nunca), gesto (dedo, trackpad e arraste do mouse; `swipe`), esmaecimento
 * nas pontas com conteúdo escondido, passo de uma página alinhada a um item
 * (`step`), snap opcional e sangria até a margem da página (`bleed`).
 *
 * Cada filho direto vira um item (`li`); `ScrollRowItem` dá valor e estado
 * para a seleção opcional (`value`/`defaultValue`/`onValueChange`, marcada
 * pelo `select()` do item). Com seleção, a fileira é uma parada de Tab e as
 * setas do teclado andam entre os itens. O item ativo (o marcado, ou o link
 * com `aria-current`) entra à vista na montagem, a cada troca e quando a
 * largura muda; com `centerActive`, vai ao centro, como o item clicado.
 *
 * Para um grupo de opções com papel próprio, use `ChipGroup`, `ButtonToggle`
 * ou `Tabs`; para uma faixa própria, o `useScrollRegion` de `helpers`.
 * `arrows`, `swipe`, `step`, `snap`, `centerActive`, `gap` e `itemWidth`
 * aceitam padrão pelo `KitDefaults` (chave `ScrollRow`).
 *
 * @example
 * <ScrollRow label="Categorias">{categorias.map((c) => <Chip key={c.id} href={c.href}>{c.nome}</Chip>)}</ScrollRow>
 *
 * @example
 * <ScrollRow
 *   label="Categorias de produto"
 *   value={categoria}
 *   onValueChange={setCategoria}
 *   centerActive
 *   snap="center"
 *   arrows={{ mobile: "never", md: "auto" }}
 *   bleed={{ mobile: true }}
 * >
 *   {categorias.map((c) => (
 *     <ScrollRowItem key={c.id} value={c.id} disabled={c.esgotada && "Sem estoque"}>
 *       {({ selected, select, disabled }) => (
 *         // O `Button` do kit mostra o motivo do `disabled` no foco e no toque.
 *         <Button variant={selected ? "tonal" : "outlined"} aria-pressed={selected} disabled={disabled} onClick={select}>
 *           {c.nome}
 *         </Button>
 *       )}
 *     </ScrollRowItem>
 *   ))}
 * </ScrollRow>
 */
export function ScrollRow(allProps: ScrollRowProps) {
  const {
    children,
    label,
    arrows = { mobile: "never" },
    swipe = true,
    step = "page",
    snap = false,
    centerActive = false,
    bleed = false,
    gap = "sm",
    itemWidth,
    value: valueProp,
    defaultValue = null,
    onValueChange,
    className,
    classNames,
    slotProps,
    slots,
    ...rest
  } = useKitDefaults("ScrollRow", allProps, {
    arrows: "auto",
    swipe: true,
    gap: "sm",
  });
  const { messages, icons, display } = useKit();
  const { mobileBreakpoint } = display;
  const viewportId = useId();

  const entries = readEntries(children);
  const selectable = entries.some((entry) => entry.props.value !== undefined);
  const [value, setValue] = useControllableState<string | null>({
    value: valueProp,
    defaultValue,
    onChange: (next) => {
      if (next !== null) onValueChange?.(next);
    },
    name: "ScrollRow.value",
  });

  warnUsage(entries, { value: valueProp ?? defaultValue, label });
  warnUnreachable(arrows, swipe, mobileBreakpoint);

  const contentKey = entries.map((entry) => entry.key).join("|");
  const region = useScrollRegion<HTMLDivElement>({
    content: contentKey,
    itemSelector: ':scope > [data-slot="scroll-row-list"] > li',
    focusable: "auto",
    label,
  });
  const { regionProps, edges, overflows, scrollStep, reveal } = region;
  const [viewport, setViewport] = useState<HTMLDivElement | null>(null);
  const [list, setList] = useState<HTMLUListElement | null>(null);
  const regionRef = regionProps.ref;
  const viewportRef = useCallback(
    (node: HTMLDivElement | null) => {
      regionRef(node);
      setViewport(node);
    },
    [regionRef],
  );
  const dragging = useDragScroll(viewport);

  const selectedIndex = entries.findIndex(
    (entry) => entry.props.value !== undefined && entry.props.value === value,
  );
  const align = centerActive ? "center" : "nearest";
  useActiveItem({ viewport, list, selectable, selectedIndex, reveal, align, overflows });

  // Foco itinerante, só com seleção: a parada no marcado ou no primeiro habilitado.
  const skipKey = entries.map((entry) => (entry.props.disabled === true ? "1" : "0")).join("");
  const skip = useMemo(() => Array.from(skipKey, (flag) => flag === "1"), [skipKey]);
  const stopIndex = selectedIndex >= 0 ? selectedIndex : Math.max(0, skip.indexOf(false));
  const onListKeyDown = useRovingItems(list, { enabled: selectable, stopIndex, skip });

  const pointerFocus = usePointerFocus();

  const state = {
    overflow: overflows,
    scrollStart: edges.start,
    scrollEnd: edges.end,
    selected: false,
    side: undefined,
  } satisfies ScrollRowClassState;

  const layout = useScrollRowClasses({ arrows, swipe, bleed, gap, itemWidth });

  const renderArrow = (side: "start" | "end") => (
    <ScrollRowArrow
      side={side}
      label={side === "start" ? messages.scrollRowPrevious : messages.scrollRowNext}
      icon={side === "start" ? icons.prev : icons.next}
      controls={viewportId}
      atEdge={side === "start" ? !edges.start : !edges.end}
      modeClass={layout.arrowClass}
      slotProps={slotProps?.scrollButton}
      slot={slots?.scrollButton}
      partClass={resolvePartClass(classNames?.scrollButton, { ...state, side })}
      onStep={() => scrollStep(side === "start" ? "previous" : "next", step)}
    />
  );

  return (
    <div
      {...rest}
      data-slot="scroll-row"
      data-overflow={overflows || undefined}
      data-scroll-start={edges.start || undefined}
      data-scroll-end={edges.end || undefined}
      data-dragging={dragging || undefined}
      className={cn(rootClass, layout.arrowSpaceClass, className)}
    >
      {renderArrow("start")}
      <div
        {...regionProps}
        ref={viewportRef}
        id={viewportId}
        data-slot="scroll-row-viewport"
        style={layout.viewportVars as CSSProperties}
        className={cn(
          regionProps.className,
          viewportClass,
          layout.swipeClass,
          layout.bleedClass,
          snap && viewportSnapClass,
          resolvePartClass(classNames?.viewport, state),
        )}
      >
        {/* `role="list"`: sem marcador (`list-style: none`), o Safari tira o papel do `ul`. */}
        <ul
          ref={setList}
          role="list"
          aria-label={label}
          data-slot="scroll-row-list"
          className={cn(listClass, layout.gapClasses, resolvePartClass(classNames?.list, state))}
          onKeyDown={onListKeyDown}
          onPointerDownCapture={pointerFocus.onPointerDown}
        >
          {entries.map((entry, index) => (
            <ScrollRowItemView
              key={entry.key}
              props={entry.props}
              selected={index === selectedIndex}
              snap={snap}
              centerActive={centerActive}
              classNames={classNames}
              widthClass={layout.itemWidthClass}
              state={state}
              reveal={reveal}
              onSelect={setValue}
              pointerFocus={pointerFocus.fromPointer}
            />
          ))}
        </ul>
      </div>
      {renderArrow("end")}
    </div>
  );
}
