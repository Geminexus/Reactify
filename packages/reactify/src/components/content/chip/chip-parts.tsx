import type { ComponentProps, ReactNode } from "react";

import { cn } from "../../../lib/utils";
import { IconSlot } from "../../../lib/icon-slot";
import type { Responsive } from "../../../lib/breakpoints";
import { useResponsiveClasses, type ResponsiveTables } from "../../../lib/responsive-classes";
import { KitIcon } from "../../../lib/kit-icon";
import type { DensityStep, KitDensity } from "../../../foundations/vocabulary";
import { Button } from "../../actions/button/button";
import { useChipSizeClasses, type ChipSize } from "./chip-sizes";

// As peças internas do Chip: as tabelas de classe da raiz e o conteúdo
// (ícones, rótulo e fechar). A API pública mora em `chip.tsx`.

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
export const touchTargetClass =
  "relative after:absolute after:inset-x-[min(0px,calc((100%_-_44px)/2_-_0.5px))] after:inset-y-[min(0px,calc((100%_-_44px)/2_-_0.5px))] sm:after:hidden";

// O link desabilitado desenha um `<span>`: as props só de `<a>` ficam de fora.
export function withoutAnchorAttributes(props: object): ComponentProps<"span"> {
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
export function useChipClasses(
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

/** As props do conteúdo do Chip: os ícones, o rótulo e o botão de fechar. */
interface ChipContentProps {
  selected: boolean;
  loading: boolean;
  prependIcon?: ReactNode;
  appendIcon?: ReactNode;
  closable: boolean;
  /** O nome acessível do fechar, já resolvido. */
  closeLabel: string;
  onClose?: () => void;
  /** A classe de cada parte (`chipParts`), já resolvida pelo estado. */
  part: (name: "prependIcon" | "appendIcon" | "label" | "close") => string | undefined;
  children: ReactNode;
}

// O conteúdo do Chip, igual nas três formas da raiz (botão, link e estático).
export function ChipContent({
  selected,
  loading,
  prependIcon,
  appendIcon,
  closable,
  closeLabel,
  onClose,
  part,
  children,
}: ChipContentProps) {
  return (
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
            aria-label={closeLabel}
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
}
