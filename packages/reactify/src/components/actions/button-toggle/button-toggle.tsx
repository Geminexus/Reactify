import { useId, type ComponentProps, type ReactNode } from "react";
import { ToggleGroup as ToggleGroupPrimitive } from "@base-ui/react/toggle-group";
import { Toggle as TogglePrimitive } from "@base-ui/react/toggle";

import { buttonStyle } from "../button/button";
import { ReasonTooltip } from "../button/button-parts";
import { Tooltip } from "../../overlay/tooltip/tooltip";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import { warnOnce } from "../../../lib/dev-warning";
import { disabledReasonText } from "../../../lib/disabled-reason";
import { useToggleGroupValue } from "../../../lib/use-toggle-group-value";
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
  /** Rótulo do item. Com `iconOnly`, vira o nome acessível e a dica. */
  label: string;
  /** Ícone antes do rótulo (decorativo). Obrigatório com `iconOnly`. */
  icon?: ReactNode;
  /**
   * Bloqueia o item. Texto não vazio é o motivo: o item segue focável pelas
   * setas, o motivo abre num tooltip (mouse, foco e toque) e vira a descrição
   * acessível, como no `Button`.
   */
  disabled?: boolean | string;
}

/** As partes do ButtonToggle que aceitam classe em `classNames`. A raiz (o grupo) é o `className`. */
export const buttonToggleParts = ["item", "icon"] as const;
export type ButtonTogglePart = (typeof buttonToggleParts)[number];

/** Estilo do grupo: fio em volta, trilho tonal ou só os botões. */
export type ButtonToggleVariant = "outlined" | "tonal" | "text";

export interface ButtonToggleProps extends Omit<
  ComponentProps<"div">,
  "defaultValue" | "onChange" | "color"
> {
  /** Os itens, na ordem em que aparecem. */
  items: ReadonlyArray<ButtonToggleItem>;
  /** Valores marcados (controlado). */
  value?: ReadonlyArray<string>;
  /** Valores marcados no início (não controlado). Padrão: nenhum. */
  defaultValue?: ReadonlyArray<string>;
  /** Chamado com a lista nova a cada mudança. */
  onValueChange?: (value: string[]) => void;
  /** Marca vários itens ao mesmo tempo. Padrão: `false` (marcar um desmarca o outro). */
  multiple?: boolean;
  /** Sempre há um marcado: o último marcado não desmarca. Padrão: `false`. */
  mandatory?: boolean;
  /** Só o ícone de cada item; o `label` vira o nome acessível e a dica. */
  iconOnly?: boolean;
  /** Nome acessível do grupo ("Exibição", "Período"). */
  label: string;
  /** Estilo do grupo. Padrão: `outlined`. */
  variant?: ButtonToggleVariant;
  /** Papel da cor do item marcado: um tom do kit ou uma cor livre. Padrão: `primary`. */
  color?: KitColor;
  /** Raio do grupo no lugar do raio do botão. */
  rounded?: KitRounded;
  /** Altura: `compact` (32px), `default` (44px no celular, 36px na mesa) ou `comfortable`. */
  density?: KitDensity;
  /** Bloqueia o grupo todo. */
  disabled?: boolean;
  /** Classes do grupo (a raiz). */
  className?: string;
  /** Classes por parte (`buttonToggleParts`): `item` (cada botão) e `icon` (a casa do ícone). */
  classNames?: ClassNames<ButtonTogglePart>;
}

const sizeByDensity = { compact: "sm", default: "md", comfortable: "lg" } as const;

// O grupo: o fio em volta (os itens dividem o fio entre si), o trilho tonal
// com o marcado em relevo, ou só os botões lado a lado.
const groupClasses: Record<ButtonToggleVariant, string> = {
  outlined: "rounded-md border border-input overflow-hidden",
  tonal: "gap-0.5 rounded-md bg-secondary p-0.5",
  text: "gap-1",
};

// O fio em volta corta o canto dos itens: o foco entra para dentro, e cada
// item depois do primeiro desenha o divisor à esquerda.
const itemClasses: Record<ButtonToggleVariant, string> = {
  outlined: "rounded-none focus-visible:focus-outline-inset not-first:border-s-input",
  tonal: "rounded-[calc(var(--radius-md)-2px)]",
  text: "",
};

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
 * `variant`, `color`, `rounded` e `density` aceitam padrão pelo `KitProvider`
 * e pelo `KitDefaults` (chave `ButtonToggle`); `className` e `classNames`
 * somam às da instância.
 *
 * @example
 * <ButtonToggle label="Período" items={periods} defaultValue={["30"]} mandatory />
 */
export function ButtonToggle(allProps: ButtonToggleProps) {
  const {
    items,
    value,
    defaultValue,
    onValueChange,
    multiple = false,
    mandatory = false,
    iconOnly = false,
    label,
    variant = "outlined",
    color = "primary",
    rounded,
    density = "default",
    disabled = false,
    className,
    classNames,
    ...rest
  } = useKitDefaults("ButtonToggle", allProps);
  const [selected, setSelected] = useToggleGroupValue({
    value,
    defaultValue,
    onValueChange,
    mandatory,
    name: "ButtonToggle.value",
  });
  const reasonBaseId = useId();
  const size = sizeByDensity[density];
  const descriptions: ReactNode[] = [];

  const toggles = items.map((item, index) => {
    if (iconOnly && !item.icon) {
      warnOnce(
        `ButtonToggle: o item "${item.value}" não tem \`icon\` e o grupo é \`iconOnly\`; passe o ícone do item ou tire o \`iconOnly\`.`,
      );
    }
    const pressed = selected.includes(item.value);
    const reason = disabled ? undefined : disabledReasonText(item.disabled);
    const reasonId = `${reasonBaseId}-${index}`;
    const look = buttonStyle({
      variant: pressed && variant !== "tonal" ? "tonal" : "text",
      color: pressed ? color : "neutral",
      size,
      rounded: variant === "text" ? rounded : undefined,
    });
    if (reason !== undefined) {
      descriptions.push(
        <span key={item.value} id={reasonId} className="sr-only">
          {reason}
        </span>,
      );
    }
    const toggle = (
      <TogglePrimitive
        key={item.value}
        value={item.value}
        // Com motivo, o item fica fora do `disabled` nativo para seguir
        // focável pelas setas; o clique e as teclas são recusados abaixo.
        disabled={item.disabled === true}
        aria-label={iconOnly ? item.label : undefined}
        aria-disabled={reason === undefined ? undefined : true}
        aria-describedby={reason === undefined ? undefined : reasonId}
        data-disabled={reason === undefined ? undefined : ""}
        onPressedChange={(_next, details) => {
          if (reason !== undefined) details.cancel();
        }}
        data-slot="button-toggle-item"
        className={cn(
          look.className,
          itemClasses[variant],
          rounded && variant === "tonal" && roundedClass(rounded),
          iconOnly && "aspect-square px-0",
          pressed && variant === "tonal" && "bg-card shadow-xs hover:not-data-disabled:bg-card",
          classNames?.item,
        )}
        style={look.style}
      >
        {item.icon ? <IconSlot className={classNames?.icon}>{item.icon}</IconSlot> : null}
        {iconOnly ? null : item.label}
      </TogglePrimitive>
    );
    if (reason !== undefined) {
      return (
        <ReasonTooltip key={item.value} reason={reason}>
          {toggle}
        </ReasonTooltip>
      );
    }
    if (iconOnly) {
      return (
        <Tooltip key={item.value} content={item.label}>
          {toggle}
        </Tooltip>
      );
    }
    return toggle;
  });

  return (
    <ToggleGroupPrimitive
      {...rest}
      aria-label={label}
      multiple={multiple}
      disabled={disabled}
      value={selected}
      onValueChange={(next) => setSelected(next)}
      data-slot="button-toggle"
      data-variant={variant}
      className={cn(
        "inline-flex max-w-full items-center",
        groupClasses[variant],
        rounded && variant !== "text" && roundedClass(rounded),
        className,
      )}
    >
      {toggles}
      {descriptions}
    </ToggleGroupPrimitive>
  );
}
