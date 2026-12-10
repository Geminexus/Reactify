import {
  useCallback,
  useEffect,
  useRef,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

import { Button } from "../../actions/button/button";
import { cssEntries, type KitBreakpoint, type Responsive } from "../../../lib/breakpoints";
import {
  mergeSlotProps,
  renderSlot,
  resolvePartClass,
  type ClassNames,
  type Slot,
} from "../../../lib/customization";
import { gapStyle } from "../../../lib/flex-tables";
import { resolveCssLength } from "../../../lib/css-length";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import { useResponsiveScope, type ResponsiveScope } from "../../../lib/responsive-scope";
import type { SpaceToken } from "../../../lib/space";
import type { ScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import type { ScrollRowItemProps, ScrollRowItemState } from "./scroll-row-item";
import {
  arrowSpaceTables,
  arrowTables,
  bleedTables,
  gapTables,
  itemClass,
  itemSizedClass,
  itemWidthTables,
  itemSnapClass,
  scrollButtonClass,
  scrollButtonSideClass,
  swipeTables,
  type ScrollRowArrows,
} from "./scroll-row.styles";
import type {
  ScrollRowButtonProps,
  ScrollRowClassState,
  ScrollRowPart,
  ScrollRowScrollButtonSlot,
  ScrollRowSnap,
} from "./scroll-row";

/*
 * As partes desenhadas da `ScrollRow`: a seta e o item. Moram fora do
 * `scroll-row.tsx` só pelo tamanho.
 */

interface LayoutValues {
  arrows: Responsive<ScrollRowArrows>;
  swipe: Responsive<boolean>;
  bleed: Responsive<boolean>;
  gap: Responsive<SpaceToken>;
  itemWidth: Responsive<string> | undefined;
}

/**
 * As classes das props por breakpoint, das tabelas estáticas no escopo em
 * vigor (tela ou contêiner), e as variáveis do `gap` e do `itemWidth`.
 */
export function useScrollRowClasses({ arrows, swipe, bleed, gap, itemWidth }: LayoutValues) {
  const scope = useResponsiveScope();
  const { mobileBreakpoint } = useKit().display;
  const gapOptions = { mobileBreakpoint, label: "ScrollRow.gap" };
  const width = itemWidthLayout(itemWidth, { mobileBreakpoint, scope });
  return {
    arrowClass: useResponsiveClasses(arrows, arrowTables, "auto", "ScrollRow.arrows"),
    arrowSpaceClass: useResponsiveClasses(arrows, arrowSpaceTables, "auto"),
    swipeClass: useResponsiveClasses(swipe, swipeTables, true, "ScrollRow.swipe"),
    bleedClass: useResponsiveClasses(bleed, bleedTables, false, "ScrollRow.bleed"),
    gapClasses: cssEntries<SpaceToken>(gap, { ...gapOptions, scope, fallback: "sm" }).map(
      ([name, , at]) => gapTables[at][name],
    ),
    viewportVars: { ...gapStyle(gap, "srg", "sm", gapOptions), ...width.vars } as CSSProperties,
    itemWidthClass: width.className,
  };
}

/**
 * Um valor do `itemWidth` em CSS. Inválido (ou com `%`, que não tem base: a
 * lista cresce com os itens) avisa em dev e vale `auto`, sem derrubar a tela.
 */
function itemWidthValue(value: string): string {
  if (value === "auto") return "auto";
  if (!value.includes("%")) {
    try {
      return resolveCssLength(value, "ScrollRow: itemWidth");
    } catch {
      // Cai no aviso abaixo.
    }
  }
  warnOnce(
    `ScrollRow: itemWidth inválido (${JSON.stringify(value)}); o item mede o próprio conteúdo. ` +
      'Use um token de espaço ("44") ou um valor CSS como "176px", "11rem" ou "var(--capa)"; ' +
      "`%` não vale, porque a lista cresce com os itens.",
  );
  return "auto";
}

/**
 * O `itemWidth` em variáveis por breakpoint (`--sriw-<bp>`, token de espaço
 * ou valor CSS, por `itemWidthValue`; `auto` mede o conteúdo) e nas classes
 * do item que as leem. Abaixo do primeiro breakpoint dado, `auto`.
 */
function itemWidthLayout(
  itemWidth: Responsive<string> | undefined,
  options: { mobileBreakpoint: KitBreakpoint; scope: ResponsiveScope },
): { vars: Record<string, string>; className: string | undefined } {
  if (itemWidth === undefined) return { vars: {}, className: undefined };
  const entries = cssEntries<string>(itemWidth, {
    ...options,
    fallback: "auto",
    label: "ScrollRow.itemWidth",
  });
  const vars: Record<string, string> = {};
  const classes = [itemSizedClass];
  for (const [name, value, at] of entries) {
    vars[`--sriw-${name}`] = itemWidthValue(value);
    classes.push(itemWidthTables[at][name]);
  }
  return { vars, className: cn(classes) };
}

interface ArrowProps {
  side: "start" | "end";
  label: string;
  icon: ReactNode;
  /** O id da viewport (`aria-controls`). */
  controls: string;
  /** Na ponta: `aria-disabled`, e o clique não rola. */
  atEdge: boolean;
  /** As classes de visibilidade por modo (`arrows`). */
  modeClass: string;
  slotProps: Partial<ScrollRowButtonProps> | undefined;
  partClass: string | undefined;
  /** O slot `scrollButton`: troca o desenho, com o da seta do kit em `renderDefault`. */
  slot: Slot<ScrollRowScrollButtonSlot> | undefined;
  onStep: () => void;
}

/**
 * A seta: `Button` de ícone sobre a ponta, fora da ordem do Tab (o teclado
 * rola pelo foco), com o nome e o `aria-controls` da viewport.
 */
export function ScrollRowArrow(props: ArrowProps) {
  const { side, label, icon, controls, atEdge, modeClass, slotProps, slot, partClass } = props;
  const { className, ...look } = mergeSlotProps<ScrollRowButtonProps>(
    { variant: "outlined", color: "neutral", rounded: "full" },
    slotProps,
  );
  const vars: ScrollRowScrollButtonSlot = {
    side,
    atEdge,
    label,
    controls,
    className: cn(scrollButtonClass, scrollButtonSideClass[side], modeClass),
    scroll: () => {
      if (!atEdge) props.onStep();
    },
  };
  return renderSlot(slot, vars, () => (
    <Button
      {...look}
      size="icon"
      aria-label={label}
      aria-controls={controls}
      aria-disabled={atEdge || undefined}
      tabIndex={-1}
      data-side={side}
      className={cn(vars.className, className, partClass)}
      onClick={vars.scroll}
    >
      {icon}
    </Button>
  ));
}

/**
 * O foco que chega pelo teclado traz o item à vista; o do mouse não (o item
 * clicado já está à vista, e o `centerActive` rola pelo clique).
 */
export function usePointerFocus() {
  const fromPointerRef = useRef(false);
  const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
  useEffect(() => () => clearTimeout(timer.current), []);
  return {
    onPointerDown: () => {
      fromPointerRef.current = true;
      clearTimeout(timer.current);
      timer.current = setTimeout(() => (fromPointerRef.current = false));
    },
    fromPointer: () => fromPointerRef.current,
  };
}

interface ItemViewProps {
  props: ScrollRowItemProps;
  selected: boolean;
  snap: ScrollRowSnap | false;
  centerActive: boolean;
  classNames: ClassNames<ScrollRowPart, ScrollRowClassState> | undefined;
  /** A largura de todos os itens (`itemWidth`), antes das classes da parte e do item. */
  widthClass: string | undefined;
  state: ScrollRowClassState;
  reveal: ScrollRegion["reveal"];
  /** Marca o valor (a fileira guarda o estado). */
  onSelect: (value: string) => void;
  /** O foco veio do mouse (já à vista): não rola. */
  pointerFocus: () => boolean;
}

/**
 * O item (`li`): as props nativas do `ScrollRowItem` antes do `data-slot` e
 * dos `data-*` do kit, o estado para o conteúdo em função e a rolagem do
 * clique (`centerActive`) e do foco pelo teclado.
 */
export function ScrollRowItemView(view: ItemViewProps) {
  const { props, selected, snap, centerActive, classNames, state, reveal, onSelect } = view;
  const { value, disabled = false, children, className, onClick, onFocus, ref, ...rest } = props;
  const blocked = disabled !== false && disabled !== "";
  const element = useRef<HTMLLIElement | null>(null);
  // A ref do `ScrollRowItem` junto com a interna, estável enquanto ela não muda.
  const itemRef = useCallback(
    (node: HTMLLIElement | null) => {
      element.current = node;
      if (typeof ref === "function") return ref(node);
      if (ref) ref.current = node;
    },
    [ref],
  );
  const itemState: ScrollRowItemState = {
    value,
    selected,
    disabled,
    select: () => {
      if (value !== undefined && !blocked) onSelect(value);
    },
    reveal: (align = "nearest") => {
      if (element.current) reveal(element.current, { align });
    },
  };
  return (
    <li
      {...rest}
      ref={itemRef}
      data-slot="scroll-row-item"
      data-selected={selected || undefined}
      data-disabled={blocked || undefined}
      className={cn(
        itemClass,
        view.widthClass,
        snap && itemSnapClass[snap],
        resolvePartClass(classNames?.item, { ...state, selected }),
        className,
      )}
      onClick={(event: MouseEvent<HTMLLIElement>) => {
        onClick?.(event);
        if (centerActive) reveal(event.currentTarget, { align: "center" });
      }}
      onFocus={(event: FocusEvent<HTMLLIElement>) => {
        onFocus?.(event);
        if (!view.pointerFocus()) reveal(event.currentTarget);
      }}
    >
      {typeof children === "function" ? children(itemState) : children}
    </li>
  );
}
