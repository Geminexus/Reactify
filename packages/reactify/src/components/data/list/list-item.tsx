import type { ReactNode } from "react";

import { densityClass, type KitDensity } from "../../../foundations/vocabulary";
import { IconSlot } from "../../../lib/icon-slot";
import { cn } from "../../../lib/utils";

export interface ListItemProps {
  /** Ícone antes do texto, alinhado à primeira linha do título. Decorativo. */
  icon?: ReactNode;
  title: ReactNode;
  /** Texto de apoio sob o título. Quebra inteiro: nunca é cortado. */
  description?: ReactNode;
  /** Dado curto à direita do texto (data, contagem, indicador). */
  meta?: ReactNode;
  /** Botões do item, na ponta direita. */
  actions?: ReactNode;
  /** Respiro vertical, na escala de linha. Padrão: `default`. */
  density?: KitDensity;
  /**
   * Item escolhido. Só marca o estado (`data-selected`) para o estilo; quem
   * diz a escolha ao leitor de tela é o pai (a opção do Autocomplete, a linha
   * da List), dono do papel.
   */
  selected?: boolean;
  /** Item indisponível: esmaece. O bloqueio da interação também é do pai. */
  disabled?: boolean;
}

/**
 * Conteúdo de um item de lista: ícone, título, descrição, meta e ações. É só
 * apresentação, sem papel ARIA: a peça que o usa (opção do Autocomplete,
 * linha da List, comando da CommandPalette) dá o papel e o comportamento.
 *
 * O ícone fica no topo, na altura da primeira linha do título, e a descrição
 * longa quebra quantas linhas precisar.
 */
export function ListItem({
  icon,
  title,
  description,
  meta,
  actions,
  density = "default",
  selected = false,
  disabled = false,
}: ListItemProps) {
  return (
    <div
      data-slot="list-item"
      data-selected={selected || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        "flex w-full min-w-0 items-start gap-3",
        densityClass(density, "row"),
        disabled && "opacity-50",
      )}
    >
      {icon ? <IconSlot className="h-lh text-ui text-muted-foreground">{icon}</IconSlot> : null}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {/* Escolhido: o título sobe ao peso 600. O fundo (papel batido) é do pai, que
            também pinta o destaque do teclado e não deve brigar com ele. */}
        <span
          className={cn(
            "text-ui [overflow-wrap:anywhere] text-foreground",
            selected && "font-semibold",
          )}
        >
          {title}
        </span>
        {description ? (
          <span className="text-meta [overflow-wrap:anywhere] text-pretty text-muted-foreground">
            {description}
          </span>
        ) : null}
      </div>
      {meta ? (
        <span className="flex h-lh shrink-0 items-center text-meta text-muted-foreground tabular-nums">
          {meta}
        </span>
      ) : null}
      {actions ? <div className="flex shrink-0 items-center gap-1">{actions}</div> : null}
    </div>
  );
}
