import {
  useCallback,
  useId,
  type ComponentProps,
  type CSSProperties,
  type MouseEvent,
  type ReactNode,
  type ReactElement,
} from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";

import { Chip, type ChipClassState, type ChipPart, type ChipSize, type ChipVariant } from "./chip";
import { ReasonItem, reasonItemClass, reasonItemProps } from "../../actions/button/button-parts";
import { ToggleGroup } from "../../../primitives/toggle-group";
import { cn } from "../../../lib/utils";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { useFormat } from "../../../lib/use-format";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import {
  mergeSlotProps,
  renderSlot,
  type ClassNames,
  type ItemDomProps,
  type SlotProps,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { mergeItemProps } from "../../../lib/item-props";
import { actionName } from "../../actions/action-menu/action-config";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { disabledReasonText } from "../../../lib/disabled-reason";
import {
  useListSelection,
  useToggleGroupValue,
  type ToggleGroupListSelection,
  type ToggleGroupSingleSelection,
} from "../../../lib/use-toggle-group-value";
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import type { KitColor, KitDensity } from "../../../foundations/vocabulary";
import { SUBTREE_DENSITY } from "../../../lib/use-density-class";
import { solidColor } from "../../../lib/solid-color";
import { textOf } from "../../../lib/item-text";
import { warnOnce } from "../../../lib/dev-warning";

/** Um chip do `ChipGroup`: o valor, o rótulo, o ícone e o bloqueio. */
export interface ChipGroupItem {
  /** Valor que entra na lista do grupo quando o chip está marcado. Único no grupo. */
  value: string;
  /**
   * Rótulo do chip: texto ou nó (um selo ao lado do nome). Com nó, passe o
   * `textValue`, que vira o nome acessível.
   */
  label: ReactNode;
  /**
   * O texto do `label` quando ele é um nó: o nome acessível do chip. Sem ele,
   * o nome sai do conteúdo do nó e não há aviso em dev: o chip sempre mostra o
   * rótulo (ao contrário do `ButtonToggle` só ícone, onde o nome depende do texto).
   */
  textValue?: string;
  /** Ícone antes do rótulo (decorativo). */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (quantos itens o filtro tem), em número
   * tabular. Entra no nome acessível ("Pendentes 12").
   */
  count?: number;
  /**
   * Amostra de cor: um ponto na cor exata antes do rótulo (o sólido do tom,
   * ou a cor livre como veio), também no chip marcado. Decorativo: o rótulo
   * diz a cor.
   */
  color?: KitColor;
  /**
   * Bloqueia o chip. `true` o tira das setas. Texto não vazio é o motivo: o
   * chip segue nas setas e não tem `aria-disabled` (o grupo o pularia); o
   * motivo abre num tooltip (mouse, foco e toque) e a descrição acessível
   * anuncia "Indisponível: <motivo>" (`unavailableReason` das mensagens).
   */
  disabled?: boolean | string;
}

/** As partes do ChipGroup que aceitam classe em `classNames`. A raiz (o grupo) é o `className`. */
export const chipGroupParts = ["chip", "count"] as const;
export type ChipGroupPart = (typeof chipGroupParts)[number];

/**
 * Os atributos `data-*` estáveis do ChipGroup (`StateAttribute`), em cada
 * `chip`: os do Base UI e o `data-selected` do Chip (`chipStates`).
 */
export const chipGroupStates = [
  {
    part: "chip",
    attr: "data-variant",
    values: ["flat", "tonal", "outlined", "text", "plain", "solo", "stamp"],
    when: "O estilo do chip em vigor: o do grupo, ou `tonal` quando escolhido.",
  },
  {
    part: "chip",
    attr: "data-color",
    when: "O papel do chip em vigor: `neutral` solto, o `color` do grupo quando escolhido.",
  },
  { part: "chip", attr: "data-pressed", when: "Chip escolhido." },
  { part: "chip", attr: "data-selected", when: "Chip escolhido num grupo `filter` (com o ✓)." },
  { part: "chip", attr: "data-disabled", when: "Chip bloqueado (`disabled` do item ou do grupo)." },
] as const satisfies readonly StateAttribute<ChipGroupPart>[];

/** As variáveis do slot `chip` (o chip inteiro). */
export interface ChipGroupChipSlotVars {
  item: ChipGroupItem;
  /** Escolhido (marcado). */
  pressed: boolean;
  /** Bloqueado (`disabled` do item, com ou sem motivo, ou do grupo). */
  disabled: boolean;
  /**
   * As props do botão do chip (papel, `aria-pressed`, foco das setas, clique,
   * nome, `itemProps`): o desenho próprio as espalha no seu `<button>` para
   * seguir marcando e navegando como o do kit.
   */
  props: ComponentProps<"button">;
}

/** O estado de um chip que o `itemProps` recebe. */
export interface ChipGroupItemState {
  /** Escolhido (marcado). */
  pressed: boolean;
  /** Bloqueado (`disabled` do item, com ou sem motivo, ou do grupo). */
  disabled: boolean;
}

/**
 * A subpeça do kit que o grupo desenha, para o `slotProps`. Soma às props do
 * grupo e vence os padrões do `Chip`.
 */
export interface ChipGroupSlotProps {
  /**
   * Cada chip: `variant` (o solto), `color` (o marcado), `density`,
   * `className` e `classNames` (as partes do `Chip`).
   */
  chip: {
    variant?: ChipVariant;
    color?: KitColor;
    density?: Responsive<KitDensity>;
    size?: Responsive<ChipSize>;
    className?: string;
    classNames?: ClassNames<ChipPart, ChipClassState>;
  };
}

interface ChipGroupBaseProps
  extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "color">, KitCommonProps {
  /** Os chips, na ordem em que aparecem. */
  items: ReadonlyArray<ChipGroupItem>;
  /** Sempre há um marcado: o último marcado não desmarca. Padrão: `false`. */
  mandatory?: boolean;
  /** Filtro: o chip marcado ganha o ✓ antes do rótulo. Padrão: `false`. */
  filter?: boolean;
  /** Nome acessível do grupo ("Status do pedido"). */
  label: string;
  /** Estilo do chip solto; o marcado é sempre `tonal` no `color`. Padrão: `outlined`. */
  variant?: ChipVariant;
  /** Papel da cor do chip marcado: um tom do kit ou uma cor livre. Padrão: `primary`. */
  color?: KitColor;
  /**
   * Altura e espaçamento de cada chip. Aceita valor por breakpoint (`{ base:
   * "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`,
   * acima do celular volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /**
   * Tamanho de cada chip: `md` (padrão) ou `lg`, a altura do `Button` `lg`, para
   * chips tocados no celular. Aceita valor por breakpoint (`{ base: "lg", md: "md" }`).
   */
  size?: Responsive<ChipSize>;
  /**
   * Quebra os chips em linhas (`true`, o padrão) ou os põe numa linha só que
   * rola de lado (`false`), com os chips no tamanho deles e as pontas
   * esmaecidas onde há chip escondido. Aceita valor por breakpoint, resolvido
   * por CSS: `{ mobile: false }` rola no celular e quebra acima dele. Para a
   * linha encostar nas bordas da tela, desfaça o respiro da página no
   * `className` (`-mx-4 px-4`): a rolagem vai até a borda e o primeiro chip
   * fica alinhado ao texto.
   *
   * @example
   * <ChipGroup label="Gênero" items={genres} wrap={{ mobile: false }} />
   */
  wrap?: Responsive<boolean> | undefined;
  /** Bloqueia o grupo todo. */
  disabled?: boolean;
  /**
   * Props do botão de cada chip: marcar para teste, medir, pré-carregar. O
   * kit vence nos atributos que ele põe (`aria-pressed`, `aria-describedby`,
   * `data-*` dos `States`); `className` e `style` somam; os eventos
   * encadeiam, o do kit primeiro.
   *
   * @example
   * itemProps={(item) => ({ "data-testid": `status-${item.value}` })}
   */
  itemProps?: (item: ChipGroupItem, state: ChipGroupItemState) => ItemDomProps | undefined;
  /** Props da subpeça `chip` (`ChipGroupSlotProps`), somadas às do grupo. */
  slotProps?: SlotProps<ChipGroupSlotProps>;
  /**
   * O chip inteiro (`chip`): recebe `{ item, pressed, disabled, props }` e o
   * `renderDefault`, o `Chip` do kit, para embrulhá-lo ou somar um selo. Sem
   * chamá-lo, o app desenha o dele: espalhe `props` no seu `<button>` para
   * ele seguir marcando, com o foco das setas e o nome do chip.
   *
   * @example
   * slots={{ chip: ({ item, props }) => <button {...props} className="size-8 rounded-full" style={{ background: cores[item.value] }} /> }}
   */
  slots?: Slots<{ chip: ChipGroupChipSlotVars }>;
  /** Classes do grupo (a raiz). */
  className?: string;
  /** Classes por parte (`chipGroupParts`): `chip` (cada chip). */
  classNames?: ClassNames<ChipGroupPart>;
}

interface ChipGroupChipProps {
  item: ChipGroupItem;
  groupDisabled: boolean;
  filter: boolean;
  variant: ChipVariant;
  color: KitColor;
  density: Responsive<KitDensity> | undefined;
  size: Responsive<ChipSize> | undefined;
  className: string | undefined;
  countClassName: string | undefined;
  itemProps: ChipGroupProps["itemProps"];
  chipProps: ChipGroupSlotProps["chip"] | undefined;
  slot: Slots<{ chip: ChipGroupChipSlotVars }>["chip"];
}

// Os atributos de estado do chip são do kit: o `itemProps` não os troca.
const chipOwnedKeys = [
  "type",
  "aria-pressed",
  "data-color",
  "data-pressed",
  "data-selected",
  "data-loading",
] as const;

/**
 * As props do ChipGroup que aceitam valor por breakpoint. `variant` e `color`
 * recebendo objeto geram `console.error` em dev e ficam no padrão.
 */
export const chipGroupResponsiveProps = ["density", "size", "wrap"] as const;

// A linha que quebra ou rola, por breakpoint (classes por extenso para o
// Tailwind). Rolando, os chips não encolhem e a barra some (as pontas
// esmaecidas dizem que há mais); voltando a quebrar, tudo se desfaz.
const WRAP = "flex-wrap overflow-x-visible *:shrink";
const SCROLL = "flex-nowrap overflow-x-auto [scrollbar-width:none] *:shrink-0";
const wrapTables: ResponsiveTables<boolean> = {
  screen: {
    base: { true: WRAP, false: SCROLL },
    sm: {
      true: "sm:flex-wrap sm:overflow-x-visible sm:*:shrink",
      false: "sm:flex-nowrap sm:overflow-x-auto sm:[scrollbar-width:none] sm:*:shrink-0",
    },
    md: {
      true: "md:flex-wrap md:overflow-x-visible md:*:shrink",
      false: "md:flex-nowrap md:overflow-x-auto md:[scrollbar-width:none] md:*:shrink-0",
    },
    lg: {
      true: "lg:flex-wrap lg:overflow-x-visible lg:*:shrink",
      false: "lg:flex-nowrap lg:overflow-x-auto lg:[scrollbar-width:none] lg:*:shrink-0",
    },
    xl: {
      true: "xl:flex-wrap xl:overflow-x-visible xl:*:shrink",
      false: "xl:flex-nowrap xl:overflow-x-auto xl:[scrollbar-width:none] xl:*:shrink-0",
    },
  },
  container: {
    base: { true: WRAP, false: SCROLL },
    sm: {
      true: "@kit-sm:flex-wrap @kit-sm:overflow-x-visible @kit-sm:*:shrink",
      false:
        "@kit-sm:flex-nowrap @kit-sm:overflow-x-auto @kit-sm:[scrollbar-width:none] @kit-sm:*:shrink-0",
    },
    md: {
      true: "@kit-md:flex-wrap @kit-md:overflow-x-visible @kit-md:*:shrink",
      false:
        "@kit-md:flex-nowrap @kit-md:overflow-x-auto @kit-md:[scrollbar-width:none] @kit-md:*:shrink-0",
    },
    lg: {
      true: "@kit-lg:flex-wrap @kit-lg:overflow-x-visible @kit-lg:*:shrink",
      false:
        "@kit-lg:flex-nowrap @kit-lg:overflow-x-auto @kit-lg:[scrollbar-width:none] @kit-lg:*:shrink-0",
    },
    xl: {
      true: "@kit-xl:flex-wrap @kit-xl:overflow-x-visible @kit-xl:*:shrink",
      false:
        "@kit-xl:flex-nowrap @kit-xl:overflow-x-auto @kit-xl:[scrollbar-width:none] @kit-xl:*:shrink-0",
    },
  },
};

// Um chip: o `Toggle` do Base UI desenha o `Chip` clicável (as props dele vão
// para o `<button>` do chip), com o motivo pelas peças do `Button`.
function ChipGroupChip({
  item,
  groupDisabled,
  filter,
  variant,
  color,
  density,
  size,
  className,
  countClassName,
  itemProps,
  chipProps,
  slot,
}: ChipGroupChipProps) {
  const { formatCount } = useFormat();
  const reason = groupDisabled ? undefined : disabledReasonText(item.disabled);
  const reasonId = useId();
  const reasonProps = reasonItemProps(reason, reasonId);
  const toggle = (
    <TogglePrimitive
      value={item.value}
      disabled={item.disabled === true}
      {...reasonProps}
      onPressedChange={(_next, details) => {
        if (reason !== undefined) details.cancel();
      }}
      render={(props, state) => {
        const { onClick, children: _children, color: _color, ...toggleProps } = props;
        const name = actionName(item);
        // O app vê o estado em vigor; o kit vence nos atributos dele.
        const disabled = state.disabled || reason !== undefined;
        const appProps = itemProps?.(item, { pressed: state.pressed, disabled });
        const chipLayer = mergeSlotProps<ChipGroupSlotProps["chip"]>(
          { variant, color, density, size },
          chipProps,
        );
        const kit = {
          ...toggleProps,
          "aria-label": name,
          onClick: onClick ?? noop,
          className: cn(
            // Com motivo, o chip só parece desabilitado: segue focável.
            reason !== undefined && reasonItemClass(state.pressed),
            className,
            chipLayer.className,
          ),
        };
        // O Base UI tipa as props como as de um elemento HTML qualquer;
        // elas vão para o `<button>` do chip clicável.
        const buttonProps = mergeItemProps(
          kit,
          appProps,
          chipOwnedKeys,
        ) as ComponentProps<"button">;
        const label = buttonProps["aria-label"] ?? textOf(item.label, item.textValue, undefined);
        // O espaço separa as palavras do nome acessível ("Pendentes 12").
        const count = item.count !== undefined && (
          <>
            {" "}
            <span
              data-slot="chip-group-count"
              className={cn("text-count opacity-70", countClassName)}
            >
              {formatCount(item.count)}
            </span>
          </>
        );
        let drewDefault = false;
        const drawDefault = () => {
          drewDefault = true;
          return (
            <Chip
              // Tipado pelo `onClick`, que escolhe o ramo do botão.
              {...(buttonProps as {
                onClick: (event: MouseEvent<HTMLButtonElement>) => void;
              })}
              disabled={state.disabled}
              selected={filter && state.pressed ? true : undefined}
              variant={state.pressed ? "tonal" : (chipLayer.variant ?? variant)}
              color={state.pressed ? (chipLayer.color ?? color) : "neutral"}
              density={chipLayer.density}
              size={chipLayer.size}
              classNames={chipLayer.classNames}
              prependIcon={item.icon}
            >
              {item.color === undefined ? (
                <>
                  {item.label}
                  {count}
                </>
              ) : (
                <>
                  <span
                    aria-hidden
                    data-slot="chip-group-dot"
                    className={dotClass}
                    style={{ "--chip-dot": solidColor(item.color) } as CSSProperties}
                  />
                  {item.label}
                  {count}
                </>
              )}
            </Chip>
          );
        };
        const drawn = renderSlot(
          slot,
          {
            item,
            pressed: state.pressed,
            disabled,
            // O desenho do app pode não ter texto (a amostra redonda): o nome
            // do chip vai no `aria-label`.
            props: { ...buttonProps, "aria-label": label },
          },
          drawDefault,
        );
        if (slot !== undefined && !drewDefault && label === undefined) {
          warnOnce(
            "ChipGroup: `slots.chip` sem `renderDefault` com `label` em nó e sem `textValue`: o chip fica sem nome acessível. Passe o `textValue` no item.",
          );
        }
        // O fragmento: o `render` do Base UI pede um elemento; o slot devolve um nó.
        return <>{drawn}</>;
      }}
    />
  );
  if (reason === undefined) return toggle;
  return (
    <ReasonItem reason={reason} reasonId={reasonId}>
      {toggle}
    </ReasonItem>
  );
}

/** As props do `ChipGroup`, com a seleção em lista (o padrão). */
export interface ChipGroupProps extends ChipGroupBaseProps, ToggleGroupListSelection {}

/** As props do `ChipGroup` com `single`: a seleção única em valor simples. */
export interface ChipGroupSingleProps extends ChipGroupBaseProps, ToggleGroupSingleSelection {}

/**
 * Grupo de chips que marcam: filtros de status, categorias, tamanhos. Uma
 * parada de Tab no grupo e as setas entre os chips; o marcado tem
 * `aria-pressed` e a superfície `tonal` no `color`, e o solto fica no
 * `variant` em neutro. Com `filter`, o marcado ganha o ✓. Sem `multiple`,
 * marcar um desmarca o outro; com `mandatory`, o último marcado não desmarca.
 * O chip com `disabled` em texto mostra o motivo, como o `Button`. Os chips
 * quebram de linha quando não cabem. O `label` aceita nó (com o `textValue`
 * como nome); `itemProps` põe props no botão de cada chip, `slotProps.chip`
 * ajusta o `Chip` e `slots.chip` troca o chip inteiro. O `color` do item
 * desenha a amostra (um ponto na cor exata).
 *
 * `variant`, `color`, `density`, `size`, `filter` e `slots` aceitam padrão
 * pelo `KitProvider` e pelo `KitDefaults` (chave `ChipGroup`); `className` e
 * `classNames` somam às da instância.
 *
 * @example
 * <ChipGroup label="Status" items={statuses} multiple filter onValueChange={setStatus} />
 */
// A lista fica por último: `ComponentProps<typeof ChipGroup>` lê a última assinatura,
// e quem embrulha a peça segue vendo as props de sempre.
export function ChipGroup(props: ChipGroupSingleProps): ReactElement;
export function ChipGroup(props: ChipGroupProps): ReactElement;
export function ChipGroup(allProps: ChipGroupProps | ChipGroupSingleProps) {
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    multiple = false,
    single = false,
    mandatory = false,
    filter = false,
    label,
    variant: variantProp,
    color: colorProp,
    density,
    size,
    disabled = false,
    wrap,
    itemProps,
    slotProps,
    slots,
    className,
    classNames,
    ...rest
  } = useKitDefaults("ChipGroup", allProps, { density: SUBTREE_DENSITY, size: "md", wrap: true });
  const wrapClass = useResponsiveClasses(wrap ?? true, wrapTables, true, "ChipGroup.wrap");
  // A linha que rola esmaece a ponta que esconde chip (sem rolar, nada muda).
  const { regionProps } = useScrollRegion<HTMLDivElement>({
    content: items,
    focusable: false,
  });
  // A `ref` do app e a da região no mesmo nó; estável, para a região não
  // medir de novo a cada render.
  const ownRef = rest.ref;
  const regionRef = regionProps.ref;
  const rootRef = useCallback(
    (node: HTMLDivElement | null) => {
      regionRef(node);
      if (typeof ownRef === "function") ownRef(node);
      else if (ownRef) ownRef.current = node;
    },
    [regionRef, ownRef],
  );
  const accepted = chipGroupResponsiveProps;
  const variant = withoutBreakpoints(variantProp, "ChipGroup.variant", accepted) ?? "outlined";
  const color = withoutBreakpoints(colorProp, "ChipGroup.color", accepted) ?? "primary";
  const selection = useListSelection({ single, value, defaultValue, onValueChange });
  if (single && multiple) {
    warnOnce(
      "ChipGroup: `single` e `multiple` juntos; vale `single` (um valor só). Tire um dos dois.",
    );
  }
  const [selected, setSelected] = useToggleGroupValue({
    ...selection,
    mandatory,
    items,
    name: "ChipGroup.value",
  });

  return (
    <ToggleGroup
      {...rest}
      aria-label={label}
      multiple={multiple && !single}
      disabled={disabled}
      value={selected}
      onValueChange={(next) => setSelected(next)}
      data-slot="chip-group"
      ref={rootRef}
      data-scroll-start={regionProps["data-scroll-start"]}
      data-scroll-end={regionProps["data-scroll-end"]}
      // `w-auto` vence o `w-fit` do primitivo: o grupo ocupa a linha e quebra.
      className={cn(
        "w-auto gap-x-2 gap-y-3 sm:gap-y-2",
        regionProps.className,
        wrapClass,
        className,
      )}
    >
      {items.map((item) => (
        <ChipGroupChip
          key={item.value}
          item={item}
          groupDisabled={disabled}
          filter={filter}
          variant={variant}
          color={color}
          density={density}
          size={size}
          className={classNames?.chip}
          countClassName={classNames?.count}
          itemProps={itemProps}
          chipProps={slotProps?.chip}
          slot={slots?.chip}
        />
      ))}
    </ToggleGroup>
  );
}

// O ponto da amostra: na altura da letra, com um fio de estrutura para a cor
// perto do fundo (branco no claro, quase preto no escuro) não sumir.
const dotClass =
  "me-1.5 inline-block size-[0.875em] shrink-0 rounded-full bg-(--chip-dot) align-[-0.0625em] ring-1 ring-foreground/30 ring-inset";

function noop() {}
