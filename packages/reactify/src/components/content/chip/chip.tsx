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
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import { textOf } from "../../../lib/item-text";
import { disabledReasonText } from "../../../lib/disabled-reason";
import {
  surfaceProps,
  type KitColor,
  type KitDensity,
  type KitVariant,
} from "../../../foundations/vocabulary";
import { ButtonSiblings, type ReasonTooltipProps } from "../../actions/button/button-parts";
import type { WithoutAnchorProps, WithoutFormProps } from "../../../lib/element-exclusive-props";
import type { ChipSize } from "./chip-sizes";
import {
  ChipContent,
  touchTargetClass,
  useChipClasses,
  withoutAnchorAttributes,
} from "./chip-parts";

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
    values: ["flat", "tonal", "outlined", "text", "plain", "solo", "stamp"],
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

/**
 * As props do Chip que aceitam valor por breakpoint. `variant` e `color`
 * recebendo objeto geram `console.error` em dev e ficam no padrão.
 */
export const chipResponsiveProps = ["density", "size"] as const;

// O movimento do chip clicável: a cor troca na duração rápida e a escala, na
// de toque (o `motion-press` afunda 3% e não age com movimento reduzido).
const chipMotionClass = [
  "motion-press transition-[background-color,border-color,color,scale] ease-enter",
  "duration-[var(--duration-fast),var(--duration-fast),var(--duration-fast),var(--duration-press)]",
].join(" ");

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
    // O chip que age troca de cor na duração rápida e afunda no toque, como o
    // `Button` (a lista repete a duração de toque para a escala).
    clickable && !disabled && chipMotionClass,
    disabled && "cursor-not-allowed opacity-55",
    className,
  );
  // O estado das classes por função, com os nomes dos `data-*` da raiz.
  const state: ChipClassState = { selected: selected === true, disabled, loading };
  const part = (name: ChipPart) => resolvePartClass(classNames?.[name], state);
  // O texto do chip compõe o nome do fechar; sem texto (nó), o nome é só o padrão.
  const text = textOf(children, undefined, undefined);
  const content = (
    <ChipContent
      selected={selected === true}
      loading={loading}
      prependIcon={prependIcon}
      appendIcon={appendIcon}
      closable={closable}
      closeLabel={
        closeLabel ?? (text !== undefined ? messages.chipCloseNamed(text) : messages.chipClose)
      }
      onClose={onClose}
      part={part}
    >
      {children}
    </ChipContent>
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
