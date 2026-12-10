import { useId, type ComponentProps, type MouseEvent, type ReactNode, type Ref } from "react";

import { cn } from "../../../lib/utils";
import {
  resolvePartClass,
  type ClassNames,
  type SlotProps,
  type StateAttribute,
} from "../../../lib/customization";
import { useKit, type LinkRenderProps } from "../../../lib/kit-provider";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { textOf } from "../../../lib/item-text";
import { disabledReasonText } from "../../../lib/disabled-reason";
import { KitIcon } from "../../../lib/kit-icon";
import {
  surfaceProps,
  type KitColor,
  type DensityStep,
  type KitDensity,
  type KitVariant,
} from "../../../foundations/vocabulary";
import { Button } from "../../actions/button/button";
import { ButtonSiblings, type ReasonTooltipProps } from "../../actions/button/button-parts";
import type { WithoutAnchorProps, WithoutFormProps } from "../../../lib/element-exclusive-props";
import { useChipSizeClasses, type ChipSize } from "./chip-sizes";

export type { ChipSize };

/**
 * Estilo da superfície: os do kit mais `stamp` (carimbo: tinta tonal, fio em
 * volta, letra menor em caixa alta; para o estado de um pedido).
 */
export type ChipVariant = KitVariant | "stamp";

/** Como um estado aparece: rótulo, papel da cor, ícone e se está em andamento. */
export interface ChipAppearance {
  label: string;
  color: KitColor;
  icon?: ReactNode;
  loading?: boolean;
}

interface ChipBaseProps extends KitCommonProps {
  /** Papel: um tom do kit ou uma cor livre. Padrão: `neutral`. */
  color?: KitColor;
  /**
   * Altura e espaçamento. Aceita valor por breakpoint (`{ base: "compact", md:
   * "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular
   * volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /**
   * Alvo e escala do chip. `md`: o de hoje (a altura sai da densidade). `lg`:
   * a altura do `Button` `lg` (48px no celular, 40px de `sm:` em diante), com o
   * conteúdo centrado na linha; para chip tocado no celular. Aceita valor por
   * breakpoint (`{ base: "lg", md: "md" }`). Padrão: `md`.
   */
  size?: Responsive<ChipSize>;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  prependIcon?: ReactNode;
  /** Ícone depois do rótulo. Decorativo: fica fora do nome acessível. */
  appendIcon?: ReactNode;
  /**
   * Em andamento: o `prependIcon` gira; sem ele, gira o ícone `loading` do
   * `KitProvider`. Parado com movimento reduzido.
   */
  loading?: boolean;
  /** Rótulo do chip: texto curto, quebra em qualquer ponto sem corte. */
  children: ReactNode;
  /**
   * Classes por parte (`chipParts`): `prependIcon`, `appendIcon`, `label` e
   * `close`. A parte que não aparece não recebe classe. Cada parte aceita
   * texto ou função do estado (`ChipClassState`):
   * `{ label: ({ selected }) => (selected ? "font-semibold" : undefined) }`.
   */
  classNames?: ClassNames<ChipPart, ChipClassState>;
  /**
   * Props das subpeças do kit (`ChipSlotProps`): `tooltip`, a dica do motivo do
   * `disabled` em texto (lado, alinhamento e classes do balão).
   *
   * @example
   * <Chip onClick={filtrar} disabled="Sem estoque" slotProps={{ tooltip: { side: "bottom" } }}>Brinquedos</Chip>
   */
  slotProps?: SlotProps<ChipSlotProps>;
}

/** As subpeças do kit que o Chip desenha, para o `slotProps`. */
export interface ChipSlotProps {
  /** A dica do motivo do desabilitado (`disabled` em texto). */
  tooltip: ReasonTooltipProps;
}

/**
 * O estado que a função de cada parte em `classNames` recebe, com os mesmos
 * nomes dos `data-*` da raiz (`chipStates`): marcado (`selected`),
 * bloqueado (`disabled`) e em andamento (`loading`). Fora do chip clicável,
 * `selected` e `disabled` são sempre `false`.
 */
export interface ChipClassState {
  selected: boolean;
  disabled: boolean;
  loading: boolean;
}

// As props nativas do elemento desenhado, sem as que o Chip define ou fixa.
// As de `<a>` e as de formulário saem de todas; o link e o botão as devolvem.
type ChipNativeProps<T extends "span" | "button" | "a"> = Omit<
  ComponentProps<T>,
  | "children"
  | "color"
  | "onClick"
  | "ref"
  | "disabled"
  | "href"
  | keyof WithoutAnchorProps
  | keyof WithoutFormProps
>;

/** Chip estático: superfície sem ação; só o fechar é interativo. */
interface ChipStatic extends ChipNativeProps<"span">, WithoutAnchorProps, WithoutFormProps {
  /** A raiz: o elemento desenhado, `span`, `button` ou `a` (pela forma do chip). */
  ref?: Ref<HTMLSpanElement>;
  /** Estilo da superfície. Padrão: `tonal`. `plain` só vale em chip clicável. */
  variant?: Exclude<ChipVariant, "plain">;
  onClick?: never;
  href?: never;
  selected?: never;
  disabled?: never;
  /**
   * Mostra o botão de fechar, que chama `onClose`. Padrão: `true` quando há
   * `onClose`; `false` o esconde mesmo com `onClose`.
   */
  closable?: boolean;
  /** Chamado ao clicar no botão de fechar; quem usa remove o chip. Sozinho, já mostra o fechar. */
  onClose?: () => void;
  /** Nome acessível do botão de fechar. Padrão: o texto do chip junto do `chipCloseNamed` das mensagens ("Remover Pedidos atrasados"); sem texto, o `chipClose` ("Remover"). */
  closeLabel?: string;
}

/** O que o chip clicável (botão ou link) tem em comum. */
interface ChipClickableBase {
  /** Estilo da superfície. Padrão: `tonal`. */
  variant?: ChipVariant;
  closable?: never;
  onClose?: never;
  closeLabel?: never;
  /**
   * Bloqueia o chip: o botão não chama o `onClick` e o link vira um
   * `<span role="link" aria-disabled>` sem destino. Texto não vazio é o
   * motivo, como no `Button`: o chip segue focável, e o motivo abre num
   * tooltip (mouse, foco e toque) e vira a descrição acessível. Com motivo, o
   * Chip desenha um irmão `sr-only` (a descrição) ao lado da raiz.
   */
  disabled?: boolean | string;
}

/** Chip botão: `onClick` desenha um `<button type="button">`, com as props de `<button>`. */
interface ChipButton
  extends
    ChipClickableBase,
    ChipNativeProps<"button">,
    Pick<ComponentProps<"button">, "form" | "formAction">,
    WithoutAnchorProps {
  /** A raiz: o elemento desenhado, `span`, `button` ou `a` (pela forma do chip). */
  ref?: Ref<HTMLButtonElement>;
  /** Só vale com `onClick`, e sempre `button`: o chip não envia formulário. */
  type?: "button";
  /** Chamado no clique, com o evento; desenha um botão. */
  onClick: (event: MouseEvent<HTMLButtonElement>) => void;
  href?: never;
  /**
   * Marcado (filtro ligado): `aria-pressed`, o ✓ antes do rótulo e a
   * superfície `tonal` no `color`. `false` marca como solto (`aria-pressed="false"`).
   */
  selected?: boolean;
}

/**
 * Chip link: `href` desenha o link do `linkRenderer`, com as props de `<a>`
 * (`target`, `rel`, `download`), que ele espalha no elemento.
 */
interface ChipLink
  extends
    ChipClickableBase,
    ChipNativeProps<"a">,
    Pick<ComponentProps<"a">, "target" | "rel" | "download" | "hrefLang" | "referrerPolicy">,
    WithoutFormProps {
  /** A raiz: o elemento desenhado, `span`, `button` ou `a` (pela forma do chip). */
  ref?: Ref<HTMLAnchorElement>;
  /** Destino; desenha o link do `linkRenderer`. */
  href: string;
  onClick?: never;
  selected?: never;
}

/**
 * As props do Chip, pela forma: estático (`<span>`), botão (`onClick`) ou
 * link (`href`). Cada forma aceita as props nativas e o `ref` do elemento que
 * desenha. As de `<a>` (`target`, `download`, `hrefLang`, `referrerPolicy`)
 * só compilam no link (o `rel` é atributo global no React e vale em todas), e
 * as de formulário (`type`, `form`, `formAction`), só no botão. O link
 * desabilitado desenha um `<span>`, que é o que o `ref` recebe nele.
 */
export type ChipProps = ChipBaseProps & (ChipStatic | ChipButton | ChipLink);

/** As partes do Chip que aceitam classe em `classNames`. */
export const chipParts = ["prependIcon", "appendIcon", "label", "close"] as const;
export type ChipPart = (typeof chipParts)[number];

/**
 * Os atributos `data-*` estáveis do Chip (`StateAttribute`), na raiz. São do
 * kit: o Chip os escreve por cima do `data-selected`, `data-disabled` ou
 * `data-loading` que vier nas props.
 */
export const chipStates = [
  {
    part: "root",
    attr: "data-variant",
    values: ["flat", "tonal", "outlined", "text", "plain", "stamp"],
    when: "O estilo da superfície em vigor (`variant`).",
  },
  {
    part: "root",
    attr: "data-color",
    when: "O papel em vigor (`color`): um tom do kit ou a cor livre dada.",
  },
  { part: "root", attr: "data-selected", when: "Marcado: o filtro ligado (`selected`)." },
  { part: "root", attr: "data-disabled", when: "Bloqueado (`disabled`)." },
  { part: "root", attr: "data-loading", when: "Em andamento (`loading`)." },
] as const satisfies readonly StateAttribute<ChipPart>[];

// A altura de uma linha fica sempre em até 32px, o dobro do `--radius-xl`
// (16px). Com isso, o mesmo `rounded-xl` desenha a pílula numa linha (o
// navegador reduz o raio maior que meia altura até virar semicírculo) e os
// cantos de cartão quando o rótulo quebra: a troca de forma sai só do CSS, sem
// medir linhas em JS. `comfortable` é o teto: 20px de linha, 10px de padding
// e os 2px do fio (o `border` transparente que segura o `outlined`).
// Cada breakpoint repete a densidade com a variante dele (`md:`, `@kit-md:`):
// texto inteiro no fonte, para o Tailwind gerar. Os degraus são do Chip, não
// uma escala do `densityClass`.
const chipDensityTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit:
        "gap-(--density-chip-gap) px-(--density-chip-padding-x) [--chip-py:var(--density-chip-padding-y)]",
      compact:
        "gap-(--density-compact-chip-gap) px-(--density-compact-chip-padding-x) [--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "gap-(--density-default-chip-gap) px-(--density-default-chip-padding-x) [--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "gap-(--density-comfortable-chip-gap) px-(--density-comfortable-chip-padding-x) [--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
    sm: {
      inherit:
        "sm:gap-(--density-chip-gap) sm:px-(--density-chip-padding-x) sm:[--chip-py:var(--density-chip-padding-y)]",
      compact:
        "sm:gap-(--density-compact-chip-gap) sm:px-(--density-compact-chip-padding-x) sm:[--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "sm:gap-(--density-default-chip-gap) sm:px-(--density-default-chip-padding-x) sm:[--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "sm:gap-(--density-comfortable-chip-gap) sm:px-(--density-comfortable-chip-padding-x) sm:[--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
    md: {
      inherit:
        "md:gap-(--density-chip-gap) md:px-(--density-chip-padding-x) md:[--chip-py:var(--density-chip-padding-y)]",
      compact:
        "md:gap-(--density-compact-chip-gap) md:px-(--density-compact-chip-padding-x) md:[--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "md:gap-(--density-default-chip-gap) md:px-(--density-default-chip-padding-x) md:[--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "md:gap-(--density-comfortable-chip-gap) md:px-(--density-comfortable-chip-padding-x) md:[--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
    lg: {
      inherit:
        "lg:gap-(--density-chip-gap) lg:px-(--density-chip-padding-x) lg:[--chip-py:var(--density-chip-padding-y)]",
      compact:
        "lg:gap-(--density-compact-chip-gap) lg:px-(--density-compact-chip-padding-x) lg:[--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "lg:gap-(--density-default-chip-gap) lg:px-(--density-default-chip-padding-x) lg:[--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "lg:gap-(--density-comfortable-chip-gap) lg:px-(--density-comfortable-chip-padding-x) lg:[--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
    xl: {
      inherit:
        "xl:gap-(--density-chip-gap) xl:px-(--density-chip-padding-x) xl:[--chip-py:var(--density-chip-padding-y)]",
      compact:
        "xl:gap-(--density-compact-chip-gap) xl:px-(--density-compact-chip-padding-x) xl:[--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "xl:gap-(--density-default-chip-gap) xl:px-(--density-default-chip-padding-x) xl:[--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "xl:gap-(--density-comfortable-chip-gap) xl:px-(--density-comfortable-chip-padding-x) xl:[--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
  },
  container: {
    base: {
      inherit:
        "gap-(--density-chip-gap) px-(--density-chip-padding-x) [--chip-py:var(--density-chip-padding-y)]",
      compact:
        "gap-(--density-compact-chip-gap) px-(--density-compact-chip-padding-x) [--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "gap-(--density-default-chip-gap) px-(--density-default-chip-padding-x) [--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "gap-(--density-comfortable-chip-gap) px-(--density-comfortable-chip-padding-x) [--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
    sm: {
      inherit:
        "@kit-sm:gap-(--density-chip-gap) @kit-sm:px-(--density-chip-padding-x) @kit-sm:[--chip-py:var(--density-chip-padding-y)]",
      compact:
        "@kit-sm:gap-(--density-compact-chip-gap) @kit-sm:px-(--density-compact-chip-padding-x) @kit-sm:[--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "@kit-sm:gap-(--density-default-chip-gap) @kit-sm:px-(--density-default-chip-padding-x) @kit-sm:[--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "@kit-sm:gap-(--density-comfortable-chip-gap) @kit-sm:px-(--density-comfortable-chip-padding-x) @kit-sm:[--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
    md: {
      inherit:
        "@kit-md:gap-(--density-chip-gap) @kit-md:px-(--density-chip-padding-x) @kit-md:[--chip-py:var(--density-chip-padding-y)]",
      compact:
        "@kit-md:gap-(--density-compact-chip-gap) @kit-md:px-(--density-compact-chip-padding-x) @kit-md:[--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "@kit-md:gap-(--density-default-chip-gap) @kit-md:px-(--density-default-chip-padding-x) @kit-md:[--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "@kit-md:gap-(--density-comfortable-chip-gap) @kit-md:px-(--density-comfortable-chip-padding-x) @kit-md:[--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
    lg: {
      inherit:
        "@kit-lg:gap-(--density-chip-gap) @kit-lg:px-(--density-chip-padding-x) @kit-lg:[--chip-py:var(--density-chip-padding-y)]",
      compact:
        "@kit-lg:gap-(--density-compact-chip-gap) @kit-lg:px-(--density-compact-chip-padding-x) @kit-lg:[--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "@kit-lg:gap-(--density-default-chip-gap) @kit-lg:px-(--density-default-chip-padding-x) @kit-lg:[--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "@kit-lg:gap-(--density-comfortable-chip-gap) @kit-lg:px-(--density-comfortable-chip-padding-x) @kit-lg:[--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
    xl: {
      inherit:
        "@kit-xl:gap-(--density-chip-gap) @kit-xl:px-(--density-chip-padding-x) @kit-xl:[--chip-py:var(--density-chip-padding-y)]",
      compact:
        "@kit-xl:gap-(--density-compact-chip-gap) @kit-xl:px-(--density-compact-chip-padding-x) @kit-xl:[--chip-py:var(--density-compact-chip-padding-y)]",
      default:
        "@kit-xl:gap-(--density-default-chip-gap) @kit-xl:px-(--density-default-chip-padding-x) @kit-xl:[--chip-py:var(--density-default-chip-padding-y)]",
      comfortable:
        "@kit-xl:gap-(--density-comfortable-chip-gap) @kit-xl:px-(--density-comfortable-chip-padding-x) @kit-xl:[--chip-py:var(--density-comfortable-chip-padding-y)]",
    },
  },
};

// Com o fechar, o lado final encolhe: o círculo do botão já dá o respiro.
const chipClosableTables: ResponsiveTables<DensityStep> = {
  screen: {
    base: {
      inherit: "pe-(--density-chip-padding-end)",
      compact: "pe-(--density-compact-chip-padding-end)",
      default: "pe-(--density-default-chip-padding-end)",
      comfortable: "pe-(--density-comfortable-chip-padding-end)",
    },
    sm: {
      inherit: "sm:pe-(--density-chip-padding-end)",
      compact: "sm:pe-(--density-compact-chip-padding-end)",
      default: "sm:pe-(--density-default-chip-padding-end)",
      comfortable: "sm:pe-(--density-comfortable-chip-padding-end)",
    },
    md: {
      inherit: "md:pe-(--density-chip-padding-end)",
      compact: "md:pe-(--density-compact-chip-padding-end)",
      default: "md:pe-(--density-default-chip-padding-end)",
      comfortable: "md:pe-(--density-comfortable-chip-padding-end)",
    },
    lg: {
      inherit: "lg:pe-(--density-chip-padding-end)",
      compact: "lg:pe-(--density-compact-chip-padding-end)",
      default: "lg:pe-(--density-default-chip-padding-end)",
      comfortable: "lg:pe-(--density-comfortable-chip-padding-end)",
    },
    xl: {
      inherit: "xl:pe-(--density-chip-padding-end)",
      compact: "xl:pe-(--density-compact-chip-padding-end)",
      default: "xl:pe-(--density-default-chip-padding-end)",
      comfortable: "xl:pe-(--density-comfortable-chip-padding-end)",
    },
  },
  container: {
    base: {
      inherit: "pe-(--density-chip-padding-end)",
      compact: "pe-(--density-compact-chip-padding-end)",
      default: "pe-(--density-default-chip-padding-end)",
      comfortable: "pe-(--density-comfortable-chip-padding-end)",
    },
    sm: {
      inherit: "@kit-sm:pe-(--density-chip-padding-end)",
      compact: "@kit-sm:pe-(--density-compact-chip-padding-end)",
      default: "@kit-sm:pe-(--density-default-chip-padding-end)",
      comfortable: "@kit-sm:pe-(--density-comfortable-chip-padding-end)",
    },
    md: {
      inherit: "@kit-md:pe-(--density-chip-padding-end)",
      compact: "@kit-md:pe-(--density-compact-chip-padding-end)",
      default: "@kit-md:pe-(--density-default-chip-padding-end)",
      comfortable: "@kit-md:pe-(--density-comfortable-chip-padding-end)",
    },
    lg: {
      inherit: "@kit-lg:pe-(--density-chip-padding-end)",
      compact: "@kit-lg:pe-(--density-compact-chip-padding-end)",
      default: "@kit-lg:pe-(--density-default-chip-padding-end)",
      comfortable: "@kit-lg:pe-(--density-comfortable-chip-padding-end)",
    },
    xl: {
      inherit: "@kit-xl:pe-(--density-chip-padding-end)",
      compact: "@kit-xl:pe-(--density-compact-chip-padding-end)",
      default: "@kit-xl:pe-(--density-default-chip-padding-end)",
      comfortable: "@kit-xl:pe-(--density-comfortable-chip-padding-end)",
    },
  },
};

// No celular, o `after` leva a área de toque do chip clicável a 44px de altura
// e de largura (o chip curto, como "P", também) sem mudar o desenho; a partir
// de `sm:` volta ao tamanho do chip. O ChipGroup usa o mesmo. O `- 0.5px` de cada
// lado dá folga ao arredondamento do layout (1/64 px), que com a escala do
// celular (1,0667) deixava a área em 43,98px: o mínimo de 44px vale em qualquer escala.
const touchTargetClass =
  "relative after:absolute after:inset-x-[min(0px,calc((100%_-_44px)/2_-_0.5px))] after:inset-y-[min(0px,calc((100%_-_44px)/2_-_0.5px))] sm:after:hidden";

// O link desabilitado desenha um `<span>`: as props só de `<a>` ficam de fora.
function withoutAnchorAttributes(props: object): ComponentProps<"span"> {
  const {
    target: _target,
    rel: _rel,
    download: _download,
    hrefLang: _hrefLang,
    referrerPolicy: _referrerPolicy,
    ...rest
  } = props as ComponentProps<"a">;
  return rest as ComponentProps<"span">;
}

// As classes de densidade, fechar e tamanho da raiz, lidas das tabelas da peça.
function useChipClasses(
  density: Responsive<KitDensity> | undefined,
  size: Responsive<ChipSize> | undefined,
  closable: boolean,
) {
  const sizeClasses = useChipSizeClasses(size);
  return {
    density: useResponsiveClasses(
      density ?? "inherit",
      chipDensityTables,
      "inherit",
      "Chip.density",
    ),
    closable: useResponsiveClasses(
      closable ? (density ?? "inherit") : undefined,
      chipClosableTables,
      "inherit",
      "Chip.density",
    ),
    box: sizeClasses.box,
    text: sizeClasses.text,
  };
}

/**
 * As props do Chip que aceitam valor por breakpoint. `variant` e `color`
 * recebendo objeto geram `console.error` em dev e ficam no padrão.
 */
export const chipResponsiveProps = ["density", "size"] as const;

/**
 * Rótulo curto num tom: atributo, filtro aplicado, etiqueta, estado. Por
 * padrão é superfície estática (sem tinta no hover); só o botão de fechar é
 * interativo. Com `onClick` vira botão e com `href`, link (tinta no hover;
 * sem fechar). `variant="stamp"` é o carimbo de estado; `loading` gira o
 * ícone. `plain` só existe no clicável, e os padrões do Chip não o aceitam.
 * O botão aceita `selected` (filtro ligado, com ✓ e `aria-pressed`); o
 * clicável aceita `disabled`, com o motivo em texto como no `Button`. Para um
 * grupo de filtros, use o `ChipGroup`.
 *
 * Numa linha, é pílula. Sem espaço, o rótulo quebra e a pílula vira cantos
 * de cartão; o texto nunca é cortado. Os ícones ficam centrados na primeira
 * linha do rótulo.
 *
 * `variant`, `color` e `density` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `Chip`). Sem prop nem padrão, a densidade é a da subárvore
 * (`data-density` do ancestral, ou o `data-kit-density` do `<html>`; `default` sem
 * nenhum). Na mesma chave,
 * `className` e `classNames` somam às da instância.
 *
 * Partes (`chipParts`): `prependIcon` e `appendIcon` (a casa de cada ícone),
 * `label` (o rótulo) e `close` (o botão de fechar, que vence o `className`
 * dos padrões do `Button`). A raiz segue no `className`.
 */
export function Chip(allProps: ChipProps) {
  // Os padrões nunca trazem `plain` (o tipo da chave `Chip` o exclui): só a
  // instância clicável o usa, então ele passa por fora de `useKitDefaults`.
  const defaults = useKitDefaults(
    "Chip",
    { ...allProps, variant: allProps.variant === "plain" ? undefined : allProps.variant },
    { size: "md" },
  );
  const {
    color: colorProp,
    density,
    size,
    prependIcon,
    appendIcon,
    onClose,
    closable = onClose !== undefined,
    closeLabel,
    loading = false,
    onClick,
    href,
    selected,
    disabled: disabledValue = false,
    children,
    className,
    classNames,
    variant: _variant,
    "aria-describedby": describedBy,
    slotProps,
    ...rest
  } = defaults;
  const disabled = Boolean(disabledValue);
  const reason = disabledReasonText(disabledValue);
  const reasonId = useId();
  const accepted = chipResponsiveProps;
  const variant: ChipVariant =
    withoutBreakpoints(allProps.variant ?? defaults.variant, "Chip.variant", accepted) ?? "tonal";
  const color = withoutBreakpoints(colorProp, "Chip.color", accepted) ?? "neutral";
  const classes = useChipClasses(density, size, closable);
  const { messages, linkRenderer: renderLink } = useKit();
  const clickable = onClick !== undefined || href !== undefined;
  const stamp = variant === "stamp";
  const surface = surfaceProps(selected || stamp ? "tonal" : variant, color, {
    interactive: clickable && !disabled,
  });
  const rootClass = cn(
    "inline-flex max-w-full items-start border border-transparent",
    classes.box,
    stamp ? "text-label" : classes.text,
    classes.density,
    classes.closable,
    surface.className,
    stamp && "border-current/60",
    clickable && ["cursor-pointer focus-visible:focus-outline", touchTargetClass],
    disabled && "cursor-not-allowed opacity-55",
    className,
  );
  // O estado das classes por função, com os nomes dos `data-*` da raiz.
  const state: ChipClassState = { selected: selected === true, disabled, loading };
  const part = (name: ChipPart) => resolvePartClass(classNames?.[name], state);
  // O texto do chip compõe o nome do fechar; sem texto (nó), o nome é só o padrão.
  const text = textOf(children, undefined, undefined);
  const content = (
    <>
      {/* Marcado, o ✓ toma a casa do `prependIcon` (um ícone só à frente);
          carregando, o indicador vence o ✓. */}
      {selected && !loading ? (
        <IconSlot className={cn("h-lh", part("prependIcon"))}>
          <KitIcon name="check" />
        </IconSlot>
      ) : prependIcon || loading ? (
        <IconSlot
          className={cn(
            "h-lh",
            loading && "animate-spin motion-reduce:animate-none",
            part("prependIcon"),
          )}
        >
          {prependIcon ?? <KitIcon name="loading" />}
        </IconSlot>
      ) : null}
      <span className={cn("min-w-0 [overflow-wrap:anywhere]", part("label"))}>{children}</span>
      {appendIcon ? (
        <IconSlot className={cn("h-lh", part("appendIcon"))}>{appendIcon}</IconSlot>
      ) : null}
      {closable ? (
        <span className="inline-flex h-lh shrink-0 items-center">
          <Button
            variant="text"
            color="neutral"
            size="icon"
            rounded="full"
            aria-label={
              closeLabel ??
              (text !== undefined ? messages.chipCloseNamed(text) : messages.chipClose)
            }
            onClick={onClose}
            // O botão herda a tinta do chip (serve a qualquer variant e cor) e
            // cabe na linha; no celular, o `after` leva a área de toque a 44px.
            className={cn(
              "size-5 text-current after:absolute after:-inset-3 hover:not-data-disabled:bg-current/15 sm:size-5 sm:after:hidden",
              part("close"),
            )}
          >
            <KitIcon name="close" className="[&_svg]:size-3.5!" />
          </Button>
        </span>
      ) : null}
    </>
  );
  const common = {
    ...rest,
    // Com motivo, a descrição do motivo soma à de quem usa.
    "aria-describedby":
      [describedBy, reason === undefined ? undefined : reasonId].filter(Boolean).join(" ") ||
      undefined,
    "data-slot": "chip",
    "data-variant": variant,
    "data-color": color,
    className: rootClass,
    // A cor livre do kit (`--kit-color`) e o style de quem usa somam.
    style: { ...surface.style, ...rest.style },
  };
  // Os `data-*` de estado (`chipStates`): presentes só quando verdadeiros.
  const marks = {
    "data-selected": selected || undefined,
    "data-disabled": disabled || undefined,
    "data-loading": loading || undefined,
  };
  const root = chipRoot();
  if (reason === undefined) return root;
  // O motivo, como no `Button`: tooltip (mouse, foco e toque) e descrição `sr-only`.
  return (
    <ButtonSiblings
      button={root}
      reason={reason}
      reasonId={reasonId}
      tooltipProps={slotProps?.tooltip}
    />
  );

  // A raiz pela forma. Cada forma recebe as props nativas do próprio elemento
  // (o tipo `ChipProps` já as separa; aqui o `rest` é a união das três).
  function chipRoot() {
    if (onClick !== undefined) {
      return (
        // `aria-pressed` antes do `common`: dentro do `ChipGroup`, o do grupo vale.
        <button
          type="button"
          aria-pressed={selected}
          {...(common as ComponentProps<"button">)}
          {...marks}
          // Com motivo, segue focável (`aria-disabled`): o motivo abre no
          // teclado, e o clique não chega ao `onClick`.
          disabled={disabled && reason === undefined}
          aria-disabled={reason === undefined ? undefined : true}
          onClick={disabled ? undefined : onClick}
        >
          {content}
        </button>
      );
    }
    if (href !== undefined && disabled) {
      // Link desabilitado: sem `href` (não navega), mas o papel fica (WAI-ARIA);
      // com motivo, segue na ordem do Tab para o motivo abrir no teclado.
      return (
        <span
          role="link"
          aria-disabled="true"
          tabIndex={reason === undefined ? undefined : 0}
          {...withoutAnchorAttributes(common)}
          {...marks}
        >
          {content}
        </span>
      );
    }
    // O link só pode estar em andamento (sem `selected`, e o desabilitado é o
    // `span` acima); as props do `linkRenderer` levam a marca em texto.
    if (href !== undefined) {
      // O `ref` vai junto nas props (o tipo do `LinkRenderProps` não o lista).
      return renderLink(href, content, {
        ...(common as LinkRenderProps),
        "data-loading": loading ? "" : undefined,
      });
    }
    return (
      <span {...(common as ComponentProps<"span">)} {...marks}>
        {content}
      </span>
    );
  }
}
