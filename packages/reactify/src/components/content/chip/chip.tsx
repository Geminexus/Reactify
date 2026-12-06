import type { ComponentProps, MouseEvent, ReactNode } from "react";

import { cn } from "../../../lib/utils";
import { resolvePartClass, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import { withoutBreakpoints, type Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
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
  /**
   * Altura e espaçamento. Aceita valor por breakpoint (`{ base: "compact", md:
   * "default" }`), resolvido por CSS; com `{ mobile: v }`, acima do celular
   * volta ao padrão.
   */
  density?: Responsive<KitDensity>;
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

/**
 * Os atributos `data-*` estáveis do Chip (`StateAttribute`), na raiz. São do
 * kit: o Chip os escreve por cima do `data-selected`, `data-disabled` ou
 * `data-loading` que vier nas props.
 */
export const chipStates = [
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
const chipDensityTables: ResponsiveTables<KitDensity> = {
  screen: {
    base: {
      compact: "gap-1 px-2 py-0.5",
      default: "gap-1.5 px-2.5 py-1",
      comfortable: "gap-1.5 px-3 py-[calc(--spacing(1.5)-1px)]",
    },
    sm: {
      compact: "sm:gap-1 sm:px-2 sm:py-0.5",
      default: "sm:gap-1.5 sm:px-2.5 sm:py-1",
      comfortable: "sm:gap-1.5 sm:px-3 sm:py-[calc(--spacing(1.5)-1px)]",
    },
    md: {
      compact: "md:gap-1 md:px-2 md:py-0.5",
      default: "md:gap-1.5 md:px-2.5 md:py-1",
      comfortable: "md:gap-1.5 md:px-3 md:py-[calc(--spacing(1.5)-1px)]",
    },
    lg: {
      compact: "lg:gap-1 lg:px-2 lg:py-0.5",
      default: "lg:gap-1.5 lg:px-2.5 lg:py-1",
      comfortable: "lg:gap-1.5 lg:px-3 lg:py-[calc(--spacing(1.5)-1px)]",
    },
    xl: {
      compact: "xl:gap-1 xl:px-2 xl:py-0.5",
      default: "xl:gap-1.5 xl:px-2.5 xl:py-1",
      comfortable: "xl:gap-1.5 xl:px-3 xl:py-[calc(--spacing(1.5)-1px)]",
    },
  },
  container: {
    base: {
      compact: "gap-1 px-2 py-0.5",
      default: "gap-1.5 px-2.5 py-1",
      comfortable: "gap-1.5 px-3 py-[calc(--spacing(1.5)-1px)]",
    },
    sm: {
      compact: "@kit-sm:gap-1 @kit-sm:px-2 @kit-sm:py-0.5",
      default: "@kit-sm:gap-1.5 @kit-sm:px-2.5 @kit-sm:py-1",
      comfortable: "@kit-sm:gap-1.5 @kit-sm:px-3 @kit-sm:py-[calc(--spacing(1.5)-1px)]",
    },
    md: {
      compact: "@kit-md:gap-1 @kit-md:px-2 @kit-md:py-0.5",
      default: "@kit-md:gap-1.5 @kit-md:px-2.5 @kit-md:py-1",
      comfortable: "@kit-md:gap-1.5 @kit-md:px-3 @kit-md:py-[calc(--spacing(1.5)-1px)]",
    },
    lg: {
      compact: "@kit-lg:gap-1 @kit-lg:px-2 @kit-lg:py-0.5",
      default: "@kit-lg:gap-1.5 @kit-lg:px-2.5 @kit-lg:py-1",
      comfortable: "@kit-lg:gap-1.5 @kit-lg:px-3 @kit-lg:py-[calc(--spacing(1.5)-1px)]",
    },
    xl: {
      compact: "@kit-xl:gap-1 @kit-xl:px-2 @kit-xl:py-0.5",
      default: "@kit-xl:gap-1.5 @kit-xl:px-2.5 @kit-xl:py-1",
      comfortable: "@kit-xl:gap-1.5 @kit-xl:px-3 @kit-xl:py-[calc(--spacing(1.5)-1px)]",
    },
  },
};

// Com o fechar, o lado final encolhe: o círculo do botão já dá o respiro.
const chipClosableTables: ResponsiveTables<KitDensity> = {
  screen: {
    base: {
      compact: "pe-0.5",
      default: "pe-1",
      comfortable: "pe-1.5",
    },
    sm: {
      compact: "sm:pe-0.5",
      default: "sm:pe-1",
      comfortable: "sm:pe-1.5",
    },
    md: {
      compact: "md:pe-0.5",
      default: "md:pe-1",
      comfortable: "md:pe-1.5",
    },
    lg: {
      compact: "lg:pe-0.5",
      default: "lg:pe-1",
      comfortable: "lg:pe-1.5",
    },
    xl: {
      compact: "xl:pe-0.5",
      default: "xl:pe-1",
      comfortable: "xl:pe-1.5",
    },
  },
  container: {
    base: {
      compact: "pe-0.5",
      default: "pe-1",
      comfortable: "pe-1.5",
    },
    sm: {
      compact: "@kit-sm:pe-0.5",
      default: "@kit-sm:pe-1",
      comfortable: "@kit-sm:pe-1.5",
    },
    md: {
      compact: "@kit-md:pe-0.5",
      default: "@kit-md:pe-1",
      comfortable: "@kit-md:pe-1.5",
    },
    lg: {
      compact: "@kit-lg:pe-0.5",
      default: "@kit-lg:pe-1",
      comfortable: "@kit-lg:pe-1.5",
    },
    xl: {
      compact: "@kit-xl:pe-0.5",
      default: "@kit-xl:pe-1",
      comfortable: "@kit-xl:pe-1.5",
    },
  },
};

// No celular, o `after` leva a área de toque do chip clicável a 44px de altura
// e de largura (o chip curto, como "P", também) sem mudar o desenho; a partir
// de `sm:` volta ao tamanho do chip. O ChipGroup usa o mesmo.
const touchTargetClass =
  "relative after:absolute after:inset-x-[min(0px,calc((100%_-_44px)/2))] after:inset-y-[min(0px,calc((100%_-_44px)/2))] sm:after:hidden";

/**
 * As props do Chip que aceitam valor por breakpoint. `variant` e `color`
 * recebendo objeto geram `console.error` em dev e ficam no padrão.
 */
export const chipResponsiveProps = ["density"] as const;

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
  const defaults = useKitDefaults(
    "Chip",
    { ...allProps, variant: allProps.variant === "plain" ? undefined : allProps.variant },
    { density: "default" },
  );
  const {
    color: colorProp,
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
  const accepted = chipResponsiveProps;
  const variant: ChipVariant =
    withoutBreakpoints(allProps.variant ?? defaults.variant, "Chip.variant", accepted) ?? "tonal";
  const color = withoutBreakpoints(colorProp, "Chip.color", accepted) ?? "neutral";
  const densityClassName = useResponsiveClasses(
    density,
    chipDensityTables,
    "default",
    "Chip.density",
  );
  const closableClassName = useResponsiveClasses(
    closable ? density : undefined,
    chipClosableTables,
    "default",
    "Chip.density",
  );
  const { messages, linkRenderer: renderLink } = useKit();
  const clickable = onClick !== undefined || href !== undefined;
  const stamp = variant === "stamp";
  const surface = surfaceProps(selected || stamp ? "tonal" : variant, color, {
    interactive: clickable && !disabled,
  });
  const rootClass = cn(
    "inline-flex max-w-full items-start rounded-xl border border-transparent text-ui",
    densityClassName,
    closableClassName,
    surface.className,
    stamp && "border-current/60 text-caption uppercase",
    clickable && ["cursor-pointer focus-visible:focus-outline", touchTargetClass],
    disabled && "cursor-not-allowed opacity-55",
    className,
  );
  // O estado das classes por função, com os nomes dos `data-*` da raiz.
  const state: ChipClassState = { selected: selected === true, disabled, loading };
  const part = (name: ChipPart) => resolvePartClass(classNames?.[name], state);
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
            aria-label={closeLabel ?? messages.chipClose}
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
  if (onClick !== undefined) {
    return (
      // `aria-pressed` antes do `common`: dentro do `ChipGroup`, o do grupo vale.
      <button
        type="button"
        aria-pressed={selected}
        {...common}
        {...marks}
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
      <span role="link" aria-disabled="true" {...common} {...marks}>
        {content}
      </span>
    );
  }
  // O link só pode estar em andamento (sem `selected`, e o desabilitado é o
  // `span` acima); as props do `linkRenderer` levam a marca em texto.
  if (href !== undefined) {
    return renderLink(href, content, { ...common, "data-loading": loading ? "" : undefined });
  }
  return (
    <span {...common} {...marks}>
      {content}
    </span>
  );
}
