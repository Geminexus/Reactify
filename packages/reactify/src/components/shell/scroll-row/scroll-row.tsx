import {
  Children,
  isValidElement,
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ComponentProps,
  type CSSProperties,
  type FocusEvent,
  type MouseEvent,
  type ReactNode,
} from "react";

import { Button, type ButtonProps } from "../../actions/button/button";
import {
  cssEntries,
  kitBreakpoints,
  resolveResponsive,
  type KitBreakpoint,
  type KitBreakpointName,
  type Responsive,
} from "../../../lib/breakpoints";
import {
  mergeSlotProps,
  resolvePartClass,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { gapStyle } from "../../../lib/flex-tables";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { observeResize } from "../../../lib/resize-store";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import { useResponsiveScope } from "../../../lib/responsive-scope";
import type { SpaceToken } from "../../../lib/space";
import { useControllableState } from "../../../lib/use-controllable-state";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import {
  arrowSpaceTables,
  arrowTables,
  bleedTables,
  gapTables,
  itemClass,
  itemSnapClass,
  listClass,
  rootClass,
  scrollButtonClass,
  scrollButtonSideClass,
  swipeTables,
  viewportClass,
  viewportSnapClass,
  type ScrollRowArrows,
} from "./scroll-row.styles";
import { useDragScroll } from "./use-drag-scroll";
import { useRovingItems } from "./use-roving-items";

export type { ScrollRowArrows } from "./scroll-row.styles";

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
export const scrollRowResponsiveProps = ["arrows", "swipe", "bleed", "gap"] as const;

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
   * esmaecimento bastam).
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
   * vista e o clique não rola).
   */
  centerActive?: boolean;
  /**
   * A fileira vaza até a borda da página (`--page-gutter` da `Page` e do
   * `Container`); o primeiro item segue alinhado ao conteúdo. Fora deles não
   * faz nada. Por breakpoint (`{ mobile: true }`). Padrão: `false`.
   */
  bleed?: Responsive<boolean>;
  /** Espaço entre os itens, da escala. Por breakpoint. Padrão: `"sm"`. */
  gap?: Responsive<SpaceToken>;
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
}

/** O estado de um item, para o conteúdo em função (regra 6). */
export interface ScrollRowItemState {
  value: string | undefined;
  selected: boolean;
  /** O motivo (`string`) ou `true`, para o controle de dentro mostrar. */
  disabled: boolean | string;
  /** Marca este item (sem efeito se desabilitado ou já marcado). */
  select: () => void;
  /** Traz este item à vista; `"center"` o centraliza. */
  reveal: (align?: "nearest" | "center") => void;
}

export interface ScrollRowItemProps extends Omit<ComponentProps<"li">, "children" | "value"> {
  /** Valor do item na seleção. Único na fileira. */
  value?: string;
  /**
   * Não se marca; `string` é o motivo, repassado ao conteúdo (o `Chip` ou o
   * `Button` de dentro o mostram com `disabled={disabled}`). `true` também
   * tira o item das setas do teclado; com motivo, ele fica.
   */
  disabled?: boolean | string;
  /** O conteúdo, ou uma função do estado (`selected`, `select`, `disabled`, `reveal`). */
  children: ReactNode | ((state: ScrollRowItemState) => ReactNode);
}

/**
 * Um item da `ScrollRow` com valor e estado. Ponha-o como **filho direto** da
 * fileira: ela o desenha como o `li` (a parte `item`), com as props nativas,
 * o `data-selected` e o estado para o conteúdo em função. Marcar é explícito,
 * pelo `select()`: o clique no item não marca sozinho, e um botão secundário
 * dentro do card não marca. O estado anunciado é do controle de dentro
 * (`selected` no `Chip`, `aria-current` no link).
 *
 * @example
 * <ScrollRowItem value="calcados">{({ selected, select }) => <Chip selected={selected} onClick={select}>Calçados</Chip>}</ScrollRowItem>
 */
export function ScrollRowItem(props: ScrollRowItemProps) {
  // A fileira desenha os filhos diretos; chegar aqui é uso fora dela.
  warnOnce(
    "ScrollRowItem fora de uma ScrollRow (ou embrulhado em outro componente): " +
      "ponha-o como filho direto da `ScrollRow`, que o desenha com valor e estado.",
  );
  const { value, disabled = false, children, ...rest } = props;
  const content =
    typeof children === "function"
      ? children({ value, selected: false, disabled, select: noop, reveal: noop })
      : children;
  return <li {...rest}>{content}</li>;
}

/** Um filho direto, já lido: as props do item e se veio de um `ScrollRowItem`. */
interface Entry {
  key: string;
  props: ScrollRowItemProps;
}

// Os filhos diretos (arrays achatados; um `Fragment` conta como um item).
function readEntries(children: ReactNode): Entry[] {
  return Children.toArray(children).map((child, index) => {
    const key = isValidElement(child) && child.key !== null ? child.key : String(index);
    if (isValidElement(child) && child.type === ScrollRowItem) {
      return { key, props: child.props as ScrollRowItemProps };
    }
    return { key, props: { children: child } };
  });
}

// Os avisos de uso (regra 5), lidos só dos filhos e das props.
function warnUsage(
  entries: readonly Entry[],
  given: { value: string | null | undefined; label: string | undefined },
) {
  const values = entries.map((entry) => entry.props.value).filter((v) => v !== undefined);
  const seen = new Set<string>();
  for (const value of values) {
    if (seen.has(value)) {
      warnOnce(`ScrollRow: \`value\` "${value}" repetido entre itens; cada item precisa do seu.`);
    }
    seen.add(value);
  }
  const { value, label } = given;
  if (value !== undefined && value !== null) {
    if (values.length === 0) {
      warnOnce(
        `ScrollRow: \`value\` "${value}" sem seleção possível: nenhum \`ScrollRowItem\` tem \`value\`. ` +
          "Embrulhe os itens em `ScrollRowItem` com `value`.",
      );
    } else if (!seen.has(value)) {
      warnOnce(
        `ScrollRow: o valor "${value}" não está nos itens (${values.map((v) => `"${v}"`).join(", ")}).`,
      );
    }
  }
  if (values.length > 0 && !label) {
    warnOnce(
      "ScrollRow com seleção e sem `label`: o grupo fica sem nome no leitor de tela. " +
        'Passe `label` ("Categorias de produto").',
    );
  }
}

const BREAKPOINTS: readonly KitBreakpointName[] = ["base", ...kitBreakpoints];

// `arrows` em `never` e `swipe` em `false` no mesmo breakpoint: nada rola pelo
// mouse nem pelo toque. A conta é pura, por breakpoint, sem DOM.
function warnUnreachable(
  arrows: Responsive<ScrollRowArrows>,
  swipe: Responsive<boolean>,
  mobileBreakpoint: KitBreakpoint,
) {
  const stuck = BREAKPOINTS.filter(
    (name) =>
      resolveResponsive(arrows, name, { mobileBreakpoint, fallback: "auto" }) === "never" &&
      resolveResponsive(swipe, name, { mobileBreakpoint, fallback: true }) === false,
  );
  if (stuck.length === 0) return;
  warnOnce(
    `ScrollRow: \`arrows\` "never" e \`swipe\` false em ${stuck.map((name) => `\`${name}\``).join(", ")}: ` +
      "o conteúdo escondido fica inalcançável no mouse e no toque. Ligue as setas ou o gesto nesse breakpoint.",
  );
}

// O estado anunciado do item marcado mora no controle de dentro.
const ANNOUNCED_STATE =
  '[aria-pressed]:not([aria-pressed="false"]), [aria-selected="true"], [aria-current]:not([aria-current="false"]), [aria-checked="true"]';
const CURRENT_LINK = '[aria-current]:not([aria-current="false"])';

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
 * `arrows`, `swipe`, `step`, `snap`, `centerActive` e `gap` aceitam padrão
 * pelo `KitDefaults` (chave `ScrollRow`).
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
 *         <Chip selected={selected} disabled={disabled} onClick={select}>
 *           {c.nome}
 *         </Chip>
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
    value: valueProp,
    defaultValue = null,
    onValueChange,
    className,
    classNames,
    slotProps,
    ...rest
  } = useKitDefaults("ScrollRow", allProps, {
    arrows: "auto",
    swipe: true,
    gap: "sm",
  });
  const { messages, icons, display } = useKit();
  const { mobileBreakpoint } = display;
  const scope = useResponsiveScope();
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
  // O item ativo: o marcado ou, sem seleção, o que tem o link da página atual.
  // O `contentKey` refaz a busca quando os itens mudam.
  const findActive = useCallback((): Element | undefined => {
    if (!list) return undefined;
    const items = Array.from(list.children);
    if (selectable) return selectedIndex >= 0 ? items[selectedIndex] : undefined;
    return items.find((item) => item.querySelector(CURRENT_LINK) !== null);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [list, selectable, selectedIndex, contentKey]);

  const align = centerActive ? "center" : "nearest";
  // O ativo entra à vista: na montagem, sem animação; a cada troca, suave.
  const revealedOnce = useRef(false);
  useLayoutEffect(() => {
    if (!viewport || !list) return;
    const active = findActive();
    if (active) reveal(active, { align, instant: !revealedOnce.current });
    revealedOnce.current = true;
  }, [viewport, list, findActive, reveal, align]);

  // Quando a largura da viewport muda (só a largura: a rolagem manual não é
  // desfeita), o ativo volta à vista.
  useEffect(() => {
    if (!viewport) return;
    let width: number | undefined;
    return observeResize(viewport, (entry) => {
      const next = entry.contentRect.width;
      const changed = width !== undefined && width !== next;
      width = next;
      if (!changed) return;
      const active = findActive();
      if (active) reveal(active, { align, instant: true });
    });
  }, [viewport, findActive, reveal, align]);

  // O item marcado sem estado anunciado: o leitor de tela não saberia qual é.
  useEffect(() => {
    if (!list || !selectable) return;
    const active = findActive();
    if (active && active.querySelector(ANNOUNCED_STATE) === null) {
      warnOnce(
        "ScrollRow: o item marcado não tem estado anunciado (aria-pressed, aria-selected, " +
          "aria-current ou aria-checked). Passe `selected` ao `Chip` ou `aria-current` ao link.",
      );
    }
  });

  // Foco itinerante, só com seleção: a parada no marcado ou no primeiro habilitado.
  const skipKey = entries.map((entry) => (entry.props.disabled === true ? "1" : "0")).join("");
  const skip = useMemo(() => Array.from(skipKey, (flag) => flag === "1"), [skipKey]);
  const stopIndex = selectedIndex >= 0 ? selectedIndex : Math.max(0, skip.indexOf(false));
  const onListKeyDown = useRovingItems(list, { enabled: selectable, stopIndex, skip });

  // O foco que chega pelo teclado traz o item à vista (o do mouse já está à vista).
  const pointerFocus = useRef(false);
  const onListPointerDown = () => {
    pointerFocus.current = true;
    setTimeout(() => (pointerFocus.current = false));
  };

  const state = {
    overflow: overflows,
    scrollStart: edges.start,
    scrollEnd: edges.end,
    selected: false,
    side: undefined,
  } satisfies ScrollRowClassState;

  const arrowClass = useResponsiveClasses(arrows, arrowTables, "auto", "ScrollRow.arrows");
  const arrowSpaceClass = useResponsiveClasses(arrows, arrowSpaceTables, "auto");
  const swipeClass = useResponsiveClasses(swipe, swipeTables, true, "ScrollRow.swipe");
  const bleedClass = useResponsiveClasses(bleed, bleedTables, false, "ScrollRow.bleed");
  const gapEntries = cssEntries<SpaceToken>(gap, {
    scope,
    mobileBreakpoint,
    fallback: "sm",
    label: "ScrollRow.gap",
  });
  const gapClasses = gapEntries.map(([name, , at]) => gapTables[at][name]);
  const gapVars = gapStyle(gap, "srg", "sm", { mobileBreakpoint, label: "ScrollRow.gap" });

  const renderArrow = (side: "start" | "end") => {
    const atEdge = side === "start" ? !edges.start : !edges.end;
    const look = mergeSlotProps<ScrollRowButtonProps>(
      { variant: "outlined", color: "neutral", rounded: "full" },
      slotProps?.scrollButton,
    );
    const { className: lookClass, ...lookRest } = look;
    return (
      <Button
        {...lookRest}
        size="icon"
        aria-label={side === "start" ? messages.scrollRowPrevious : messages.scrollRowNext}
        aria-controls={viewportId}
        aria-disabled={atEdge || undefined}
        tabIndex={-1}
        data-side={side}
        className={cn(
          scrollButtonClass,
          scrollButtonSideClass[side],
          arrowClass,
          lookClass,
          resolvePartClass(classNames?.scrollButton, { ...state, side }),
        )}
        onClick={() => {
          if (!atEdge) scrollStep(side === "start" ? "previous" : "next", step);
        }}
      >
        {side === "start" ? icons.prev : icons.next}
      </Button>
    );
  };

  return (
    <div
      {...rest}
      data-slot="scroll-row"
      data-overflow={overflows || undefined}
      data-scroll-start={edges.start || undefined}
      data-scroll-end={edges.end || undefined}
      data-dragging={dragging || undefined}
      className={cn(rootClass, arrowSpaceClass, className)}
    >
      {renderArrow("start")}
      <div
        {...regionProps}
        ref={viewportRef}
        id={viewportId}
        data-slot="scroll-row-viewport"
        style={gapVars as CSSProperties}
        className={cn(
          regionProps.className,
          viewportClass,
          swipeClass,
          bleedClass,
          snap && viewportSnapClass,
          resolvePartClass(classNames?.viewport, state),
        )}
      >
        <ul
          ref={setList}
          aria-label={label}
          data-slot="scroll-row-list"
          className={cn(listClass, gapClasses, resolvePartClass(classNames?.list, state))}
          onKeyDown={onListKeyDown}
          onPointerDownCapture={onListPointerDown}
        >
          {entries.map((entry, index) => {
            const {
              value: itemValue,
              disabled = false,
              children: content,
              ...itemRest
            } = entry.props;
            const selected = index === selectedIndex;
            const blocked = disabled !== false && disabled !== "";
            const itemState: ScrollRowItemState = {
              value: itemValue,
              selected,
              disabled,
              select: () => {
                if (itemValue !== undefined && !blocked) setValue(itemValue);
              },
              reveal: (to = "nearest") => {
                const item = list?.children[index];
                if (item) reveal(item, { align: to });
              },
            };
            const onClick = (event: MouseEvent<HTMLLIElement>) => {
              itemRest.onClick?.(event);
              if (centerActive) reveal(event.currentTarget, { align: "center" });
            };
            const onFocus = (event: FocusEvent<HTMLLIElement>) => {
              itemRest.onFocus?.(event);
              if (!pointerFocus.current) reveal(event.currentTarget);
            };
            return (
              <li
                key={entry.key}
                {...itemRest}
                data-slot="scroll-row-item"
                data-selected={selected || undefined}
                data-disabled={blocked || undefined}
                className={cn(
                  itemClass,
                  snap && itemSnapClass[snap],
                  resolvePartClass(classNames?.item, { ...state, selected }),
                  itemRest.className,
                )}
                onClick={onClick}
                onFocus={onFocus}
              >
                {typeof content === "function" ? content(itemState) : content}
              </li>
            );
          })}
        </ul>
      </div>
      {renderArrow("end")}
    </div>
  );
}

function noop() {}
