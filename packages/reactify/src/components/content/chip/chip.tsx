import type { ComponentProps, MouseEvent, ReactNode } from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import {
  surfaceProps,
  type KitColor,
  type KitDensity,
  type KitVariant,
} from "../../../foundations/vocabulary";
import { Button } from "../../actions/button/button";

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

interface ChipBaseProps
  extends Omit<ComponentProps<"span">, "children" | "color" | "onClick" | "ref">, KitCommonProps {
  /** Papel: um tom do kit ou uma cor livre. Padrão: `neutral`. */
  color?: KitColor;
  /** Altura e espaçamento. */
  density?: KitDensity;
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
   * `close`. A parte que não aparece não recebe classe.
   */
  classNames?: ClassNames<ChipPart>;
}

/** Chip estático: superfície sem ação; só o fechar é interativo. */
type ChipStatic = {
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
  /** Nome acessível do botão de fechar. Padrão: o `chipClose` das mensagens ("Remover"). */
  closeLabel?: string;
};

/**
 * Chip clicável: `onClick` desenha um botão e `href`, o link do
 * `linkRenderer`. Não fecha (botão dentro de botão). No link, as props nativas
 * seguem para o `linkRenderer`, que as espalha no elemento.
 */
type ChipClickable = {
  /** Estilo da superfície. Padrão: `tonal`. */
  variant?: ChipVariant;
  closable?: never;
  onClose?: never;
  closeLabel?: never;
  /**
   * Bloqueia o chip: o botão fica `disabled` (sem `onClick`) e o link vira um
   * `<span aria-disabled>` sem destino.
   */
  disabled?: boolean;
} & (
  | {
      /** Chamado no clique, com o evento; desenha um botão. */
      onClick: (event: MouseEvent<HTMLButtonElement>) => void;
      href?: never;
      /**
       * Marcado (filtro ligado): `aria-pressed`, o ✓ antes do rótulo e a
       * superfície `tonal` no `color`. `false` marca como solto (`aria-pressed="false"`).
       */
      selected?: boolean;
    }
  | {
      /** Destino; desenha o link do `linkRenderer`. */
      href: string;
      onClick?: never;
      selected?: never;
    }
);

export type ChipProps = ChipBaseProps & (ChipStatic | ChipClickable);

/** As partes do Chip que aceitam classe em `classNames`. */
export const chipParts = ["prependIcon", "appendIcon", "label", "close"] as const;
export type ChipPart = (typeof chipParts)[number];

// A altura de uma linha fica sempre em até 32px, o dobro do `--radius-xl`
// (16px). Com isso, o mesmo `rounded-xl` desenha a pílula numa linha (o
// navegador reduz o raio maior que meia altura até virar semicírculo) e os
// cantos de cartão quando o rótulo quebra: a troca de forma sai só do CSS, sem
// medir linhas em JS. `comfortable` é o teto: 20px de linha, 10px de padding
// e os 2px do fio (o `border` transparente que segura o `outlined`).
const densityClasses: Record<KitDensity, string> = {
  compact: "gap-1 px-2 py-0.5",
  default: "gap-1.5 px-2.5 py-1",
  comfortable: "gap-1.5 px-3 py-[calc(--spacing(1.5)-1px)]",
};

// Com o fechar, o lado final encolhe: o círculo do botão já dá o respiro.
const closableEnd: Record<KitDensity, string> = {
  compact: "pe-0.5",
  default: "pe-1",
  comfortable: "pe-1.5",
};

/**
 * Rótulo curto num tom: atributo, filtro aplicado, etiqueta, estado. Por
 * padrão é superfície estática (sem tinta no hover); só o botão de fechar é
 * interativo. Com `onClick` vira botão e com `href`, link (tinta no hover;
 * sem fechar). `variant="stamp"` é o carimbo de estado; `loading` gira o
 * ícone. `plain` só existe no clicável, e os padrões do Chip não o aceitam.
 * O botão aceita `selected` (filtro ligado, com ✓ e `aria-pressed`); o
 * clicável aceita `disabled`. Para um grupo de filtros, use o `ChipGroup`.
 *
 * Numa linha, é pílula. Sem espaço, o rótulo quebra e a pílula vira cantos
 * de cartão; o texto nunca é cortado. Os ícones ficam centrados na primeira
 * linha do rótulo.
 *
 * `variant`, `color` e `density` aceitam padrão pelo `KitProvider` e pelo
 * `KitDefaults` (chave `Chip`). A densidade não segue o `data-density` do
 * ancestral: sem prop nem padrão, fica em `default`. Na mesma chave,
 * `className` e `classNames` somam às da instância.
 *
 * Partes (`chipParts`): `prependIcon` e `appendIcon` (a casa de cada ícone),
 * `label` (o rótulo) e `close` (o botão de fechar, que vence o `className`
 * dos padrões do `Button`). A raiz segue no `className`.
 */
export function Chip(allProps: ChipProps) {
  // Os padrões nunca trazem `plain` (o tipo da chave `Chip` o exclui): só a
  // instância clicável o usa, então ele passa por fora de `useKitDefaults`.
  const defaults = useKitDefaults("Chip", {
    ...allProps,
    variant: allProps.variant === "plain" ? undefined : allProps.variant,
  });
  const {
    color = "neutral",
    density = "default",
    prependIcon,
    appendIcon,
    onClose,
    closable = onClose !== undefined,
    closeLabel,
    loading = false,
    onClick,
    href,
    selected,
    disabled = false,
    children,
    className,
    classNames,
    variant: _variant,
    ...rest
  } = defaults;
  const variant: ChipVariant = allProps.variant ?? defaults.variant ?? "tonal";
  const { messages, linkRenderer: renderLink } = useKit();
  const clickable = onClick !== undefined || href !== undefined;
  const stamp = variant === "stamp";
  const surface = surfaceProps(selected || stamp ? "tonal" : variant, color, {
    interactive: clickable && !disabled,
  });
  const rootClass = cn(
    "inline-flex max-w-full items-start rounded-xl border border-transparent text-ui",
    densityClasses[density],
    closable && closableEnd[density],
    surface.className,
    stamp && "border-current/60 text-caption uppercase",
    clickable && "cursor-pointer focus-visible:focus-outline",
    disabled && "cursor-not-allowed opacity-55",
    className,
  );
  const content = (
    <>
      {/* Marcado, o ✓ toma a casa do `prependIcon` (um ícone só à frente);
          carregando, o indicador vence o ✓. */}
      {selected && !loading ? (
        <IconSlot className={cn("h-lh", classNames?.prependIcon)}>
          <KitIcon name="check" />
        </IconSlot>
      ) : prependIcon || loading ? (
        <IconSlot
          className={cn(
            "h-lh",
            loading && "animate-spin motion-reduce:animate-none",
            classNames?.prependIcon,
          )}
        >
          {prependIcon ?? <KitIcon name="loading" />}
        </IconSlot>
      ) : null}
      <span className={cn("min-w-0 [overflow-wrap:anywhere]", classNames?.label)}>{children}</span>
      {appendIcon ? (
        <IconSlot className={cn("h-lh", classNames?.appendIcon)}>{appendIcon}</IconSlot>
      ) : null}
      {closable ? (
        <span className="inline-flex h-lh shrink-0 items-center">
          <Button
            variant="text"
            color="neutral"
            size="icon"
            rounded="full"
            aria-label={closeLabel ?? messages.chipClose}
            onClick={onClose}
            // O botão herda a tinta do chip (serve a qualquer variant e cor) e
            // cabe na linha; no celular, o `after` leva a área de toque a 44px.
            className={cn(
              "size-5 text-current after:absolute after:-inset-3 hover:not-data-disabled:bg-current/15 sm:size-5 sm:after:hidden",
              classNames?.close,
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
    "data-slot": "chip",
    "data-variant": variant,
    "data-color": color,
    className: rootClass,
    // A cor livre do kit (`--kit-color`) e o style de quem usa somam.
    style: { ...surface.style, ...rest.style },
  };
  if (onClick !== undefined) {
    return (
      // `aria-pressed` antes do `common`: dentro do `ChipGroup`, o do grupo vale.
      <button
        type="button"
        aria-pressed={selected}
        {...common}
        disabled={disabled}
        onClick={onClick}
      >
        {content}
      </button>
    );
  }
  if (href !== undefined && disabled) {
    // Link desabilitado: sem `href` (não navega), mas o papel fica (WAI-ARIA).
    return (
      <span role="link" aria-disabled="true" {...common}>
        {content}
      </span>
    );
  }
  if (href !== undefined) return renderLink(href, content, common);
  return <span {...common}>{content}</span>;
}
