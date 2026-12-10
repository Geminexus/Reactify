import { Children, type ComponentProps, type ReactNode } from "react";

import { cn } from "../../../lib/utils";
import { renderSlot, type ClassNames, type Slots } from "../../../lib/customization";
import type { Responsive } from "../../../lib/breakpoints";
import { warnOnce } from "../../../lib/dev-warning";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useResponsiveClasses } from "../../../lib/responsive-classes";
import { useFormat } from "../../../lib/use-format";
import { AvatarGroupSizeContext, InAvatarGroupContext } from "./avatar-context";
import {
  avatarGroupClass,
  avatarGroupMoreClass,
  avatarSizeTables,
  type AvatarSize,
} from "./avatar.styles";

/** As partes do AvatarGroup que aceitam classe em `classNames`. */
export const avatarGroupParts = ["more"] as const;
export type AvatarGroupPart = (typeof avatarGroupParts)[number];

/**
 * As variáveis que o slot `more` recebe: quantos não aparecem (`count`), o
 * nome por extenso (`label`, da mensagem `avatarMore`) e os avatares ocultos
 * (`hidden`), para listá-los num popover.
 */
export interface AvatarGroupMoreVars {
  count: number;
  label: string;
  hidden: ReactNode[];
}

/** As partes do AvatarGroup que aceitam conteúdo em `slots`. */
export interface AvatarGroupSlots {
  more: AvatarGroupMoreVars;
}

/** As props do AvatarGroup que aceitam valor por breakpoint. */
export const avatarGroupResponsiveProps = ["size"] as const;

export interface AvatarGroupProps extends ComponentProps<"div">, KitCommonProps {
  /**
   * Quantos avatares aparecem; o resto vira "+N", com o nome por extenso
   * ("Mais 3 pessoas", a mensagem `avatarMore`). Padrão: todos.
   */
  max?: number;
  /**
   * Tamanho de todos os avatares do grupo (e do "+N"); o do avatar vence.
   * Aceita valor por breakpoint.
   *
   * @default "md"
   */
  size?: Responsive<AvatarSize>;
  /** Nome acessível do grupo ("Responsáveis"). */
  label?: string;
  /** Os `Avatar` do grupo, na ordem em que aparecem. */
  children: ReactNode;
  /** Classes por parte (`avatarGroupParts`): `more` (o "+N"). A raiz segue no `className`. */
  classNames?: ClassNames<AvatarGroupPart>;
  /**
   * Conteúdo do "+N" (`more`). O kit mantém a casa redonda no tamanho do
   * grupo; o padrão (`renderDefault`) é o texto "+N" lido por extenso. Para
   * torná-lo acionável, embrulhe o padrão num botão: o nome dele vem do
   * anúncio. Dê ao botão `size-full rounded-full` para ele ocupar a casa
   * inteira: a área de toque passa a ser o círculo, não só o texto "+N".
   *
   * @example
   * slots={{ more: ({ hidden }, renderDefault) => (
   *   <button
   *     type="button"
   *     className="size-full rounded-full"
   *     onClick={() => abrir(hidden)}
   *   >
   *     {renderDefault()}
   *   </button>
   * ) }}
   */
  slots?: Slots<AvatarGroupSlots>;
}

/**
 * Avatares lado a lado, cada um entrando um quarto do lado sobre o anterior,
 * separados por um fio da cor da superfície (num `Card`, a do cartão). Com
 * `max`, os que sobram viram "+N". É só composição: os filhos são `Avatar`.
 * No `xs` e no `sm`, as iniciais ficam numa letra só: a sobreposição cobriria
 * a segunda.
 *
 * `max` e `size` aceitam padrão pelo `KitDefaults` (chave `AvatarGroup`),
 * junto de `className` e `classNames`.
 *
 * @example
 * <AvatarGroup max={3} label="Responsáveis">
 *   {equipe.map((p) => <Avatar key={p.id} name={p.nome} src={p.foto} />)}
 * </AvatarGroup>
 */
export function AvatarGroup(allProps: AvatarGroupProps) {
  const { max, size, label, children, className, classNames, slots, ...rest } = useKitDefaults(
    "AvatarGroup",
    allProps,
    { size: "md" },
  );
  const { messages } = useKit();
  const { formatCount } = useFormat();
  // O "+N" segue o mesmo padrão dos avatares: o do grupo e, sem ele, o do Avatar.
  const moreSize = useKitDefaults("Avatar", { size }, { size: "md" }).size;
  const sizeClass = useResponsiveClasses(
    moreSize ?? "md",
    avatarSizeTables,
    "md",
    "AvatarGroup.size",
  );
  const items = Children.toArray(children);
  const validMax = max === undefined || (Number.isInteger(max) && max >= 1);
  if (!validMax) {
    warnOnce(
      `AvatarGroup: \`max\` ${String(max)} não é um inteiro a partir de 1; todos os avatares aparecem. Use \`max={3}\`, por exemplo.`,
    );
  }
  const shown = validMax && max !== undefined ? items.slice(0, max) : items;
  const hiddenItems = items.slice(shown.length);
  const hidden = hiddenItems.length;
  const moreLabel = hidden > 0 ? messages.avatarMore(formatCount(hidden), hidden) : "";
  return (
    <div
      role="group"
      aria-label={label}
      {...rest}
      data-slot="avatar-group"
      className={cn(avatarGroupClass, className)}
    >
      <InAvatarGroupContext.Provider value>
        <AvatarGroupSizeContext.Provider value={size}>{shown}</AvatarGroupSizeContext.Provider>
      </InAvatarGroupContext.Provider>
      {hidden > 0 ? (
        <span
          data-slot="avatar-group-more"
          className={cn(avatarGroupMoreClass, sizeClass, classNames?.more)}
        >
          {renderSlot(slots?.more, { count: hidden, label: moreLabel, hidden: hiddenItems }, () => (
            <span role="img" aria-label={moreLabel}>
              <span aria-hidden>+{formatCount(hidden)}</span>
            </span>
          ))}
        </span>
      ) : null}
    </div>
  );
}
