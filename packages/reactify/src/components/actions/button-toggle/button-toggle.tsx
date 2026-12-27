import {
  useCallback,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type ReactNode,
  type Ref,
  type UIEventHandler,
  type ReactElement,
} from "react";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";

import { buttonStyle } from "../button/button";
import {
  buttonBlockTables,
  ReasonItem,
  reasonItemClass,
  reasonItemProps,
  type ReasonTooltipProps,
} from "../button/button-parts";
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { SUBTREE_DENSITY, useDensityClass } from "../../../lib/use-density-class";
import { useResponsiveValue } from "../../../lib/use-container-display";
import { ToggleGroup } from "../../../primitives/toggle-group";
import { Tooltip } from "../../overlay/tooltip/tooltip";
import { cn } from "../../../lib/utils";
import type {
  ClassNames,
  ItemDomProps,
  SlotProps,
  StateAttribute,
} from "../../../lib/customization";
import { mergeItemProps } from "../../../lib/item-props";
import { textOf } from "../../../lib/item-text";
import { actionName } from "../action-menu/action-config";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import { warnOnce } from "../../../lib/dev-warning";
import { disabledReasonText } from "../../../lib/disabled-reason";
import {
  useListSelection,
  useToggleGroupValue,
  type ToggleGroupListSelection,
  type ToggleGroupSingleSelection,
} from "../../../lib/use-toggle-group-value";
import { useFormat } from "../../../lib/use-format";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import {
  roundedClass,
  type KitColor,
  type KitDensity,
  type KitRounded,
} from "../../../foundations/vocabulary";

/** Um item do `ButtonToggle`: o valor, o rótulo, o ícone e o bloqueio. */
export interface ButtonToggleItem {
  /** Valor que entra na lista do grupo quando o item está marcado. Único no grupo. */
  value: string;
  /**
   * Rótulo do item: texto ou nó (um selo ao lado do nome). Com `iconOnly`,
   * o texto vira o nome acessível e a dica; com nó, passe o `textValue`.
   */
  label: ReactNode;
  /** O texto do `label` quando ele é um nó: o nome acessível e a dica do só ícone. */
  textValue?: string;
  /** Ícone antes do rótulo (decorativo). Obrigatório com `iconOnly`. */
  icon?: ReactNode;
  /**
   * Contagem ao lado do rótulo (quantos itens o filtro tem), em número
   * tabular. Entra no nome acessível ("Pendentes 12").
   */
  count?: number;
  /**
   * Bloqueia o item. `true` o tira das setas. Texto não vazio é o motivo: o
   * item segue nas setas e não tem `aria-disabled` (o grupo o pularia); o
   * motivo abre num tooltip (mouse, foco e toque) e a descrição acessível
   * anuncia "Indisponível: <motivo>" (`unavailableReason` das mensagens).
   */
  disabled?: boolean | string;
}

/**
 * As partes do ButtonToggle que aceitam classe em `classNames`. A raiz (a
 * moldura, com a borda e o raio) é o `className`; `track` é o trilho de dentro,
 * que rola e esmaece as pontas; `pressed` soma ao item marcado (sem
 * `data-pressed:` à mão).
 */
export const buttonToggleParts = ["track", "item", "pressed", "icon", "count"] as const;
export type ButtonTogglePart = (typeof buttonToggleParts)[number];

/** Os atributos `data-*` estáveis do ButtonToggle (`StateAttribute`), do Base UI. */
export const buttonToggleStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["outlined", "tonal", "solo", "text"],
    when: "O estilo do grupo em vigor (`variant`).",
  },
  {
    part: "root",
    attr: "data-color",
    when: "O papel em vigor (`color`): o tom do item escolhido.",
  },
  { part: "item", attr: "data-pressed", when: "Item escolhido." },
  { part: "item", attr: "data-disabled", when: "Item bloqueado (`disabled` do item ou do grupo)." },
  {
    part: ["root", "track"],
    attr: "data-scroll-start",
    when: "Os itens não cabem e há item escondido antes da vista (o trilho rola).",
  },
  {
    part: ["root", "track"],
    attr: "data-scroll-end",
    when: "Os itens não cabem e há item escondido depois da vista (o trilho rola).",
  },
] as const satisfies readonly StateAttribute<ButtonTogglePart>[];

/** Estilo do grupo: fio em volta, trilho tonal, trilho neutro sem fio (`solo`, no `muted`) ou só os botões. */
export type ButtonToggleVariant = "outlined" | "tonal" | "solo" | "text";

/** A subpeça do kit que o grupo desenha, para o `slotProps`. */
export interface ButtonToggleSlotProps {
  /** A dica do item com motivo ou só ícone: `side`, `align`, `className`, `classNames`. */
  tooltip: ReasonTooltipProps;
}

/** O estado de um item que o `itemProps` recebe. */
export interface ButtonToggleItemState {
  /** Escolhido (marcado). */
  pressed: boolean;
  /** Bloqueado (`disabled` do item, com ou sem motivo, ou do grupo). */
  disabled: boolean;
}

interface ButtonToggleBaseProps
  extends Omit<ComponentProps<"div">, "defaultValue" | "onChange" | "color">, KitCommonProps {
  /**
   * Ref da moldura do grupo, junto de `className` e das demais props nativas.
   * Quem rola é o trilho de dentro (`[data-slot=button-toggle-track]`), não a
   * moldura.
   */
  ref?: Ref<HTMLDivElement>;
  /**
   * Chamado quando o trilho rola. O `scrollLeft` e o `currentTarget` do evento
   * são do trilho (`[data-slot=button-toggle-track]`), não do `ref`.
   */
  onScroll?: UIEventHandler<HTMLDivElement>;
  /** Os itens, na ordem em que aparecem. */
  items: ReadonlyArray<ButtonToggleItem>;
  /** Sempre há um marcado: o último marcado não desmarca. Padrão: `false`. */
  mandatory?: boolean;
  /**
   * Só o ícone de cada item; o `label` vira o nome acessível e a dica. Aceita
   * valor por breakpoint (`{ mobile: true }`: só ícones no celular), resolvido
   * por JS: no servidor vale o da `base`, e a troca acontece na hidratação.
   */
  iconOnly?: Responsive<boolean>;
  /** Nome acessível do grupo ("Exibição", "Período"). */
  label: string;
  /** Estilo do grupo. Padrão: `outlined`. */
  variant?: ButtonToggleVariant;
  /**
   * Largura toda, com os itens iguais (`flex-1`). Aceita valor por breakpoint
   * (`block={{ mobile: true }}`), resolvido por CSS. Padrão: `false` (a largura
   * do conteúdo).
   */
  block?: Responsive<boolean>;
  /** Papel da cor do item marcado: um tom do kit ou uma cor livre. Padrão: `primary`. */
  color?: KitColor;
  /** Raio do grupo no lugar do raio do botão. */
  rounded?: KitRounded;
  /**
   * Altura: `compact` (32px), `default` (44px no celular, 36px na mesa) ou
   * `comfortable`. Sem a prop nem padrão (`KitDefaults`), segue a densidade da
   * subárvore (`data-density` num ancestral, `data-kit-density` do `<html>`;
   * `default` sem nenhum). Aceita valor por breakpoint (`{ base: "compact", md:
   * "default" }`), resolvido por CSS.
   */
  density?: Responsive<KitDensity>;
  /** Bloqueia o grupo todo. */
  disabled?: boolean;
  /**
   * Props do botão de cada item: marcar para teste, medir, pré-carregar. O
   * kit vence nos atributos que ele põe (`aria-pressed`, `aria-describedby`,
   * `data-*` dos `States`); `className` e `style` somam; os eventos
   * encadeiam, o do kit primeiro.
   *
   * @example
   * itemProps={(item) => ({ "data-testid": `periodo-${item.value}` })}
   */
  itemProps?: (item: ButtonToggleItem, state: ButtonToggleItemState) => ItemDomProps | undefined;
  /** Props da subpeça `tooltip` (`ButtonToggleSlotProps`). */
  slotProps?: SlotProps<ButtonToggleSlotProps>;
  /** Classes do grupo (a raiz). */
  className?: string;
  /**
   * Classes por parte (`buttonToggleParts`): `item` (cada botão), `pressed`
   * (só o item marcado) e `icon` (a casa do ícone).
   */
  classNames?: ClassNames<ButtonTogglePart>;
}

/**
 * As props do ButtonToggle que aceitam valor por breakpoint. As outras de
 * forma (`variant`, `color`, `disabled`) recebendo objeto geram
 * `console.error` em dev e ficam no padrão.
 */
export const buttonToggleResponsiveProps = ["density", "iconOnly", "block"] as const;

// O trilho e os itens dividem a largura por igual com o `block`, por breakpoint
// (texto inteiro no fonte: o Tailwind só gera o que lê).
const blockGrowTables: ResponsiveTables<boolean> = {
  screen: {
    base: { true: "flex-1", false: "" },
    sm: { true: "sm:flex-1", false: "sm:flex-none" },
    md: { true: "md:flex-1", false: "md:flex-none" },
    lg: { true: "lg:flex-1", false: "lg:flex-none" },
    xl: { true: "xl:flex-1", false: "xl:flex-none" },
  },
  container: {
    base: { true: "flex-1", false: "" },
    sm: { true: "@kit-sm:flex-1", false: "@kit-sm:flex-none" },
    md: { true: "@kit-md:flex-1", false: "@kit-md:flex-none" },
    lg: { true: "@kit-lg:flex-1", false: "@kit-lg:flex-none" },
    xl: { true: "@kit-xl:flex-1", false: "@kit-xl:flex-none" },
  },
};

// Props do `Button` que o grupo não tem: não vão ao DOM e avisam em dev.
const unsupportedProps = ["size", "fullWidth", "loading", "prependIcon", "appendIcon"] as const;

const sizeByDensity = { compact: "sm", default: "md", comfortable: "lg" } as const;

// O grupo: o fio em volta (os itens dividem o fio entre si), o trilho tonal
// (ou o neutro sem fio, no `solo`)
// com o marcado em relevo, ou só os botões lado a lado.
// A moldura leva a borda, o fundo e o raio; o trilho de dentro leva o espaço
// entre os itens, a rolagem e a máscara: a máscara nunca apaga a borda.
const frameClasses: Record<ButtonToggleVariant, string> = {
  outlined: "overflow-hidden rounded-md border border-input",
  tonal: "overflow-hidden rounded-md bg-secondary p-0.5",
  solo: "overflow-hidden rounded-md bg-muted p-0.5",
  text: "",
};
const trackGapClasses: Record<ButtonToggleVariant, string> = {
  outlined: "gap-0",
  tonal: "gap-0.5",
  solo: "gap-0.5",
  text: "gap-1",
};

// Quando os itens não cabem, o trilho rola na horizontal (como as Tabs e a
// Stepper), sem barra, e esmaece a ponta que esconde itens pelo mecanismo
// único (`useScrollRegion`): nada some em silêncio. Os `data-scroll-*` ficam
// no trilho e também na moldura (a raiz, estado público). A faixa que rola
// corta o que passa dela, então o foco de todo item entra para dentro.
const scrollClass = "no-scrollbar flex min-w-0 items-center overflow-x-auto overscroll-x-contain";

// O fio em volta corta o canto dos itens; cada item depois do primeiro
// desenha o divisor à esquerda.
const itemClasses: Record<ButtonToggleVariant, string> = {
  outlined: "rounded-none not-first:border-s-input",
  tonal: "",
  solo: "",
  text: "",
};

// No trilho (`tonal` e `solo`), o item fica 2px para dentro (o `p-0.5`): o raio dele é o
// do grupo menos 2px, para os cantos ficarem paralelos.
const tonalItemRadius: Record<KitRounded, string> = {
  none: "rounded-none",
  xs: "rounded-[calc(var(--radius-xs)_-_2px)]",
  sm: "rounded-[calc(var(--radius-sm)_-_2px)]",
  md: "rounded-[calc(var(--radius-md)_-_2px)]",
  lg: "rounded-[calc(var(--radius-lg)_-_2px)]",
  xl: "rounded-[calc(var(--radius-xl)_-_2px)]",
  full: "rounded-full",
};

interface ButtonToggleButtonProps {
  item: ButtonToggleItem;
  pressed: boolean;
  groupDisabled: boolean;
  iconOnly: boolean;
  variant: ButtonToggleVariant;
  color: KitColor;
  rounded: KitRounded | undefined;
  size: (typeof sizeByDensity)[KitDensity];
  /** As classes da `density` por breakpoint; `""` na densidade fixa. */
  sizeClassName: string;
  /** As classes do `block` por breakpoint para o item; `""` sem `block`. */
  growClassName: string;
  classNames: ClassNames<ButtonTogglePart> | undefined;
  itemProps: ButtonToggleProps["itemProps"];
  tooltipProps: Partial<ReasonTooltipProps> | undefined;
}

// Os atributos de estado do item são do kit: o `itemProps` não os troca.
const itemOwnedKeys = ["type", "aria-pressed", "data-color", "data-pressed"] as const;

// Um item: o botão desenhado pelo `buttonStyle`, com o motivo (tooltip e
// descrição, pelas peças do `Button`) ou, só ícone, a dica com o rótulo.
function ButtonToggleButton({
  item,
  pressed,
  groupDisabled,
  iconOnly,
  variant,
  color,
  rounded,
  size,
  sizeClassName,
  growClassName,
  classNames,
  itemProps,
  tooltipProps,
}: ButtonToggleButtonProps) {
  const reason = groupDisabled ? undefined : disabledReasonText(item.disabled);
  const reasonId = useId();
  const reasonProps = reasonItemProps(reason, reasonId);
  const { formatCount } = useFormat();
  // No trilho (`tonal` e `solo`), o marcado sobe em relevo sobre o fundo.
  const railed = variant === "tonal" || variant === "solo";
  const look = buttonStyle({
    variant: pressed && !railed ? "tonal" : "text",
    color: pressed ? color : "neutral",
    size,
    sizeClassName,
    rounded: variant === "text" ? rounded : undefined,
  });
  // O texto do rótulo: o nome e a dica do só ícone. Rótulo em nó sem
  // `textValue` avisa em dev e cai no `value`.
  const text = textOf(
    item.label,
    item.textValue,
    // Só o só ícone depende do texto (nome e dica); o rótulo em nó se lê pelo conteúdo.
    iconOnly ? `ButtonToggle (item "${item.value}")` : undefined,
  );
  // Só ícone, ou rótulo em nó com `textValue`: o nome é o texto, sem o selo.
  const name = iconOnly ? (text ?? item.value) : actionName(item);
  const appProps = itemProps?.(item, {
    pressed,
    disabled: groupDisabled || item.disabled === true || reason !== undefined,
  });
  const kit = {
    "aria-label": name,
    ...reasonProps,
    "data-slot": "button-toggle-item",
    style: look.style,
    className: cn(
      look.className,
      "focus-visible:focus-outline-inset",
      itemClasses[variant],
      railed && tonalItemRadius[rounded ?? "md"],
      // Com a densidade por breakpoint, o respiro e a proporção de cada
      // breakpoint viriam depois: o quadrado do só-ícone precisa vencê-los.
      iconOnly && (sizeClassName ? "aspect-square! px-0!" : "aspect-square px-0"),
      reason !== undefined && reasonItemClass(pressed),
      pressed && railed && "bg-card shadow-xs hover:not-data-disabled:bg-card",
      growClassName,
      classNames?.item,
      pressed && classNames?.pressed,
    ),
  };
  const toggle = (
    <TogglePrimitive
      value={item.value}
      // Com motivo, o item fica fora do `disabled` nativo para seguir
      // focável pelas setas; a mudança é recusada no `onPressedChange`.
      disabled={item.disabled === true}
      onPressedChange={(_next, details) => {
        if (reason !== undefined) details.cancel();
      }}
      {...mergeItemProps(kit, appProps, itemOwnedKeys)}
    >
      {item.icon ? <IconSlot className={classNames?.icon}>{item.icon}</IconSlot> : null}
      {iconOnly ? null : item.label}
      {/* O espaço separa as palavras do nome acessível ("Pendentes 12"). */}
      {!iconOnly && item.count !== undefined && " "}
      {!iconOnly && item.count !== undefined && (
        <span
          data-slot="button-toggle-count"
          className={cn("text-count opacity-70", classNames?.count)}
        >
          {formatCount(item.count)}
        </span>
      )}
    </TogglePrimitive>
  );
  if (reason !== undefined) {
    return (
      <ReasonItem reason={reason} reasonId={reasonId} tooltipProps={tooltipProps}>
        {toggle}
      </ReasonItem>
    );
  }
  return iconOnly ? (
    <Tooltip {...tooltipProps} content={text ?? item.value}>
      {toggle}
    </Tooltip>
  ) : (
    toggle
  );
}

/** As props do `ButtonToggle`, com a seleção em lista (o padrão). */
export interface ButtonToggleProps extends ButtonToggleBaseProps, ToggleGroupListSelection {}

/** As props do `ButtonToggle` com `single`: a seleção única em valor simples. */
export interface ButtonToggleSingleProps
  extends ButtonToggleBaseProps, ToggleGroupSingleSelection {}

/**
 * Grupo de botões de alternância: a exibição em lista ou grade, o período de
 * um relatório, a formatação do texto. Uma parada de Tab no grupo e as setas
 * entre os itens; o marcado tem `aria-pressed`. Sem `multiple`, marcar um
 * desmarca o outro; com `mandatory`, o último marcado não desmarca.
 *
 * Cada item é desenhado pelo `buttonStyle` do kit (o mesmo do `Button`): 44px
 * de altura no celular. O item com `disabled` em texto mostra o motivo como o
 * `Button`. `iconOnly` mostra só os ícones, com o `label` de cada item como
 * nome e dica.
 *
 * Quando os itens não cabem na largura, o trilho de dentro rola na horizontal
 * e esmaece a ponta que esconde itens (`data-scroll-start`, `data-scroll-end`,
 * na raiz e no trilho), sem apagar a borda da moldura; o
 * item marcado entra à vista ao montar e a cada troca.
 *
 * `variant`, `color`, `rounded` e `density` aceitam padrão pelo `KitProvider`
 * e pelo `KitDefaults` (chave `ButtonToggle`); `className` e `classNames`
 * somam às da instância. `density` e `iconOnly` aceitam valor por breakpoint
 * (`buttonToggleResponsiveProps`).
 *
 * @example
 * <ButtonToggle label="Período" items={periods} defaultValue={["30"]} mandatory />
 */
// A lista fica por último: `ComponentProps<typeof ButtonToggle>` lê a última assinatura,
// e quem embrulha a peça segue vendo as props de sempre.
export function ButtonToggle(props: ButtonToggleSingleProps): ReactElement;
export function ButtonToggle(props: ButtonToggleProps): ReactElement;
export function ButtonToggle(allProps: ButtonToggleProps | ButtonToggleSingleProps) {
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    multiple = false,
    single = false,
    mandatory = false,
    iconOnly: iconOnlyProp = false,
    label,
    variant: variantProp,
    color: colorProp,
    rounded,
    density,
    block = false,
    disabled: disabledProp,
    itemProps,
    slotProps,
    className,
    classNames,
    ref,
    onScroll,
    ...restWithUnsupported
  } = useKitDefaults("ButtonToggle", allProps, { density: SUBTREE_DENSITY });
  // Prop do `Button` que o grupo não tem não vaza para o DOM: avisa e some.
  const rest: Record<string, unknown> = { ...restWithUnsupported };
  for (const key of unsupportedProps) {
    if (!(key in rest)) continue;
    delete rest[key];
    warnOnce(
      `ButtonToggle: \`${key}\` não existe no grupo e foi ignorada` +
        (key === "size" ? "; a altura segue `density`." : "; veja as props do ButtonToggle."),
    );
  }
  const blockClassName = useResponsiveClasses(
    block,
    buttonBlockTables,
    false,
    "ButtonToggle.block",
  );
  const growClassName = useResponsiveClasses(block, blockGrowTables, false, "ButtonToggle.block");
  // O trilho é quem rola: a medida do estouro sai dele, e o `ref` de quem usa
  // fica na raiz (a moldura).
  // Não vira parada de Tab: os itens já são focáveis.
  const {
    regionProps: { ref: setRegion, className: regionClass, ...regionData },
    edges,
    overflows,
    reveal,
  } = useScrollRegion({ content: items, focusable: false });
  const [track, setTrackNode] = useState<HTMLDivElement | null>(null);
  const setTrack = useCallback(
    (node: HTMLDivElement | null) => {
      setTrackNode(node);
      setRegion(node);
    },
    [setRegion],
  );
  // As de forma sem breakpoint: objeto avisa em dev e fica no padrão.
  const accepted = buttonToggleResponsiveProps;
  const variant = withoutBreakpoints(variantProp, "ButtonToggle.variant", accepted) ?? "outlined";
  const color = withoutBreakpoints(colorProp, "ButtonToggle.color", accepted) ?? "primary";
  const disabled = withoutBreakpoints(disabledProp, "ButtonToggle.disabled", accepted) ?? false;
  // Por breakpoint ou sem densidade, a altura de controle da tabela comum da
  // densidade (sem ela, as variáveis da subárvore); o valor simples fica no
  // `size` do botão.
  const fixed = typeof density === "string";
  const responsiveDensity = useDensityClass(density, "control", "ButtonToggle.density");
  const densityClassName = fixed ? "" : responsiveDensity;
  const fixedDensity: KitDensity = fixed ? density : "default";
  // Só o objeto assina a tela (valor simples não renderiza de novo no breakpoint).
  const iconOnly =
    useResponsiveValue(iconOnlyProp, { fallback: false, label: "ButtonToggle.iconOnly" }) ?? false;
  const iconSomewhere =
    typeof iconOnlyProp === "object" ? Object.values(iconOnlyProp).includes(true) : iconOnlyProp;
  const selection = useListSelection({ single, value, defaultValue, onValueChange });
  if (single && multiple) {
    warnOnce(
      "ButtonToggle: `single` e `multiple` juntos; vale `single` (um valor só). Tire um dos dois.",
    );
  }
  const [selected, setSelected] = useToggleGroupValue({
    ...selection,
    mandatory,
    items,
    name: "ButtonToggle.value",
  });
  for (const item of items) {
    if (iconSomewhere && !item.icon) {
      warnOnce(
        `ButtonToggle: o item "${item.value}" não tem \`icon\` e o grupo é \`iconOnly\`; passe o ícone do item ou tire o \`iconOnly\`.`,
      );
    }
  }

  // O marcado entra à vista rolando só o trilho, nunca a página: na primeira
  // vez com estouro, de uma vez (`instant`) e, a cada troca, com a rolagem do
  // CSS (suave, ou sem animação com movimento reduzido). O trilho que só
  // estoura depois (fonte que carrega) também revela sem animar.
  const pressedKey = selected.join("\n");
  const revealed = useRef(false);
  useLayoutEffect(() => {
    const pressed = track?.querySelector("[data-pressed]");
    if (!pressed) return;
    reveal(pressed, { instant: !revealed.current });
    if (overflows) revealed.current = true;
  }, [track, pressedKey, reveal, overflows]);

  return (
    <ToggleGroup
      {...rest}
      ref={ref}
      data-scroll-start={edges.start || undefined}
      data-scroll-end={edges.end || undefined}
      aria-label={label}
      multiple={multiple && !single}
      disabled={disabled}
      value={selected}
      onValueChange={(next) => setSelected(next)}
      data-slot="button-toggle"
      data-variant={variant}
      data-color={color}
      className={cn(
        "inline-flex max-w-full items-center",
        blockClassName,
        frameClasses[variant],
        rounded && variant !== "text" && roundedClass(rounded),
        className,
      )}
    >
      <div
        {...regionData}
        ref={setTrack}
        data-slot="button-toggle-track"
        onScroll={onScroll}
        // O trilho segue o raio da moldura (a cor e o raio são dela).
        className={cn(
          regionClass,
          scrollClass,
          "rounded-[inherit]",
          growClassName,
          trackGapClasses[variant],
          classNames?.track,
        )}
      >
        {items.map((item) => (
          <ButtonToggleButton
            key={item.value}
            item={item}
            pressed={selected.includes(item.value)}
            groupDisabled={disabled}
            iconOnly={iconOnly}
            variant={variant}
            color={color}
            rounded={rounded}
            size={sizeByDensity[fixedDensity]}
            sizeClassName={densityClassName}
            growClassName={growClassName}
            classNames={classNames}
            itemProps={itemProps}
            tooltipProps={slotProps?.tooltip}
          />
        ))}
      </div>
    </ToggleGroup>
  );
}
