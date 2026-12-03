import type { ReactNode } from "react";

import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";
import { IconSlot } from "../../../lib/icon-slot";
import { KitIcon } from "../../../lib/kit-icon";
import {
  surfaceProps,
  type KitColor,
  type KitDensity,
  type KitVariant,
} from "../../../foundations/vocabulary";
import { Button } from "../../actions/button/button";

export interface ChipProps {
  /** Estilo da superfície. Padrão: `tonal`. */
  variant?: KitVariant;
  /** Papel: um tom do kit ou uma cor livre. Padrão: `neutral`. */
  color?: KitColor;
  /** Altura e espaçamento. */
  density?: KitDensity;
  /** Ícone antes do rótulo. Decorativo: fica fora do nome acessível. */
  prependIcon?: ReactNode;
  /** Ícone depois do rótulo. Decorativo: fica fora do nome acessível. */
  appendIcon?: ReactNode;
  /** Mostra o botão de fechar, que chama `onClose`. */
  closable?: boolean;
  /** Chamado ao clicar no botão de fechar (com `closable`); quem usa remove o chip. */
  onClose?: () => void;
  /** Nome acessível do botão de fechar. Padrão: o `chipClose` das mensagens ("Remover"). */
  closeLabel?: string;
  /** Rótulo do chip: texto curto, quebra em qualquer ponto sem corte. */
  children: ReactNode;
  /** Classes extras no chip; vencem as do kit no merge. */
  className?: string;
  /**
   * Classes por parte (`chipParts`): `prependIcon`, `appendIcon`, `label` e
   * `close`. A parte que não aparece não recebe classe.
   */
  classNames?: ClassNames<ChipPart>;
}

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
 * Rótulo curto num tom: atributo, filtro aplicado, etiqueta. É superfície
 * estática (sem tinta no hover); só o botão de fechar é interativo.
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
  const {
    variant = "tonal",
    color = "neutral",
    density = "default",
    prependIcon,
    appendIcon,
    closable = false,
    onClose,
    closeLabel,
    children,
    className,
    classNames,
  } = useKitDefaults("Chip", allProps);
  const { messages } = useKit();
  const surface = surfaceProps(variant, color, { interactive: false });
  return (
    <span
      data-slot="chip"
      data-variant={variant}
      data-color={color}
      className={cn(
        "inline-flex max-w-full items-start rounded-xl border border-transparent text-ui",
        densityClasses[density],
        closable && closableEnd[density],
        surface.className,
        className,
      )}
      style={surface.style}
    >
      {prependIcon ? (
        <IconSlot className={cn("h-lh", classNames?.prependIcon)}>{prependIcon}</IconSlot>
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
    </span>
  );
}
