import { useId, type ComponentProps, type MouseEvent, type ReactNode } from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";

import { Chip, type ChipClassState, type ChipPart, type ChipSize, type ChipVariant } from "./chip";
import { ReasonItem, reasonItemClass, reasonItemProps } from "../../actions/button/button-parts";
import { ToggleGroup } from "../../../primitives/toggle-group";
import { cn } from "../../../lib/utils";
import {
  mergeSlotProps,
  type ClassNames,
  type ItemDomProps,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { mergeItemProps } from "../../../lib/item-props";
import { actionName } from "../../actions/action-menu/action-config";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { disabledReasonText } from "../../../lib/disabled-reason";
import { useToggleGroupValue } from "../../../lib/use-toggle-group-value";
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import type { KitColor, KitDensity } from "../../../foundations/vocabulary";
import { SUBTREE_DENSITY } from "../../../lib/use-density-class";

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
   * Bloqueia o chip. `true` o tira das setas. Texto não vazio é o motivo: o
   * chip segue nas setas e não tem `aria-disabled` (o grupo o pularia); o
   * motivo abre num tooltip (mouse, foco e toque) e a descrição acessível
   * anuncia "Indisponível: <motivo>" (`unavailableReason` das mensagens).
   */
  disabled?: boolean | string;
}

/** As partes do ChipGroup que aceitam classe em `classNames`. A raiz (o grupo) é o `className`. */
export const chipGroupParts = ["chip"] as const;
export type ChipGroupPart = (typeof chipGroupParts)[number];

/**
 * Os atributos `data-*` estáveis do ChipGroup (`StateAttribute`), em cada
 * `chip`: os do Base UI e o `data-selected` do Chip (`chipStates`).
 */
export const chipGroupStates = [
  {
    part: "chip",
    attr: "data-variant",
    values: ["flat", "tonal", "outlined", "text", "plain", "stamp"],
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

export interface ChipGroupProps
  extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "color">, KitCommonProps {
  /** Os chips, na ordem em que aparecem. */
  items: ReadonlyArray<ChipGroupItem>;
  /** Valores marcados (controlado). */
  value?: ReadonlyArray<string>;
  /** Valores marcados no início (não controlado). Padrão: nenhum. */
  defaultValue?: ReadonlyArray<string>;
  /** Chamado com a lista nova a cada mudança. */
  onValueChange?: (value: string[]) => void;
  /** Marca vários chips ao mesmo tempo. Padrão: `false` (marcar um desmarca o outro). */
  multiple?: boolean;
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
  itemProps: ChipGroupProps["itemProps"];
  chipProps: ChipGroupSlotProps["chip"] | undefined;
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
export const chipGroupResponsiveProps = ["density", "size"] as const;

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
  itemProps,
  chipProps,
}: ChipGroupChipProps) {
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
        const appProps = itemProps?.(item, {
          pressed: state.pressed,
          disabled: state.disabled || reason !== undefined,
        });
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
        return (
          <Chip
            // O Base UI tipa as props como as de um elemento HTML qualquer;
            // elas vão para o `<button>` do chip clicável (tipado pelo
            // `onClick`, que escolhe o ramo do botão).
            {...(mergeItemProps(kit, appProps, chipOwnedKeys) as unknown as {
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
            {item.label}
          </Chip>
        );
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

/**
 * Grupo de chips que marcam: filtros de status, categorias, tamanhos. Uma
 * parada de Tab no grupo e as setas entre os chips; o marcado tem
 * `aria-pressed` e a superfície `tonal` no `color`, e o solto fica no
 * `variant` em neutro. Com `filter`, o marcado ganha o ✓. Sem `multiple`,
 * marcar um desmarca o outro; com `mandatory`, o último marcado não desmarca.
 * O chip com `disabled` em texto mostra o motivo, como o `Button`. Os chips
 * quebram de linha quando não cabem. O `label` aceita nó (com o `textValue`
 * como nome); `itemProps` põe props no botão de cada chip e `slotProps.chip`
 * ajusta o `Chip`.
 *
 * `variant`, `color`, `density`, `size` e `filter` aceitam padrão pelo `KitProvider`
 * e pelo `KitDefaults` (chave `ChipGroup`); `className` e `classNames` somam
 * às da instância.
 *
 * @example
 * <ChipGroup label="Status" items={statuses} multiple filter onValueChange={setStatus} />
 */
export function ChipGroup(allProps: ChipGroupProps) {
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    multiple = false,
    mandatory = false,
    filter = false,
    label,
    variant: variantProp,
    color: colorProp,
    density,
    size,
    disabled = false,
    itemProps,
    slotProps,
    className,
    classNames,
    ...rest
  } = useKitDefaults("ChipGroup", allProps, { density: SUBTREE_DENSITY, size: "md" });
  const accepted = chipGroupResponsiveProps;
  const variant = withoutBreakpoints(variantProp, "ChipGroup.variant", accepted) ?? "outlined";
  const color = withoutBreakpoints(colorProp, "ChipGroup.color", accepted) ?? "primary";
  const [selected, setSelected] = useToggleGroupValue({
    value,
    defaultValue,
    onValueChange,
    mandatory,
    items,
    name: "ChipGroup.value",
  });

  return (
    <ToggleGroup
      {...rest}
      aria-label={label}
      multiple={multiple}
      disabled={disabled}
      value={selected}
      onValueChange={(next) => setSelected(next)}
      data-slot="chip-group"
      // `w-auto` vence o `w-fit` do primitivo: o grupo ocupa a linha e quebra.
      className={cn("w-auto flex-wrap gap-x-2 gap-y-3 sm:gap-y-2", className)}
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
          itemProps={itemProps}
          chipProps={slotProps?.chip}
        />
      ))}
    </ToggleGroup>
  );
}

function noop() {}
