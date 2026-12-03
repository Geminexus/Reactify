import type { ReactNode } from "react";

import { densityClass, type KitDensity } from "../../../foundations/vocabulary";
import { IconSlot } from "../../../lib/icon-slot";
import { cn } from "../../../lib/utils";
import type { ClassNames } from "../../../lib/customization";
import { useKitDefaults } from "../../../lib/kit-defaults";

export interface ListItemProps {
  /** Ícone antes do texto, alinhado à primeira linha do título. Decorativo. */
  icon?: ReactNode;
  /**
   * Mídia antes do texto (avatar, miniatura, placa com ícone), no topo do
   * item. Não é escondida do leitor de tela: um texto `sr-only` dentro dela é
   * lido. Com `media`, o `icon` não aparece.
   */
  media?: ReactNode;
  /** Título do item, em UI; quebra linha inteiro, sem corte. */
  title: ReactNode;
  /** Texto de apoio sob o título. Quebra inteiro: nunca é cortado. */
  description?: ReactNode;
  /** Dado curto à direita do texto (data, contagem, indicador). */
  meta?: ReactNode;
  /** Botões do item, na ponta direita. */
  actions?: ReactNode;
  /** Conteúdo extra sob a descrição (linha de dados, carimbo). */
  children?: ReactNode;
  /**
   * Respiro vertical, na escala de linha. Sem a prop nem padrão (`KitDefaults`), segue o `data-density`
   * do ancestral (`default` sem nenhum).
   */
  density?: KitDensity;
  /**
   * Item escolhido: o título vai ao peso 600 e o ícone, à cor do texto. Só
   * isso não basta como sinal: o pai soma um segundo (o fundo e o fio da
   * linha da List, o visto à direita da opção do Autocomplete). O item
   * só marca o estado (`data-selected`) para o estilo; quem diz a escolha ao
   * leitor de tela é o pai (a opção do Autocomplete, a linha da List), dono
   * do papel.
   */
  selected?: boolean;
  /** Item indisponível: esmaece. O bloqueio da interação também é do pai. */
  disabled?: boolean;
  /** Classes extras na raiz do item. */
  className?: string;
  /**
   * Classes por parte (`listItemParts`): `media` (a casa da mídia ou do
   * ícone), `title`, `description`, `meta` e `actions`. A parte que não
   * aparece não recebe classe.
   */
  classNames?: ClassNames<ListItemPart>;
}

/** As partes do ListItem que aceitam classe em `classNames`. */
export const listItemParts = ["media", "title", "description", "meta", "actions"] as const;
export type ListItemPart = (typeof listItemParts)[number];

/**
 * Conteúdo de um item de lista: ícone ou mídia, título, descrição, meta e
 * ações. É só apresentação, sem papel ARIA: a peça que o usa (opção do
 * Autocomplete, linha da List, comando da CommandPalette) dá o papel e o
 * comportamento.
 *
 * O ícone e a mídia ficam no topo, na altura da primeira linha do título, em
 * qualquer largura, e a descrição longa quebra quantas linhas precisar.
 *
 * `density` aceita padrão pelo `KitProvider` e pelo `KitDefaults` (chave
 * `ListItem`, ou a `global`); a prop ou o padrão vencem o `data-density` do
 * ancestral. Na mesma chave, `className` e `classNames` somam às da
 * instância.
 *
 * Partes (`listItemParts`): `media` (a casa da mídia ou, sem ela, do ícone),
 * `title`, `description`, `meta` e `actions`. A raiz segue no `className`.
 */
export function ListItem(allProps: ListItemProps) {
  const {
    icon,
    media,
    title,
    description,
    meta,
    actions,
    children,
    density,
    selected = false,
    disabled = false,
    className,
    classNames,
  } = useKitDefaults("ListItem", allProps);
  return (
    <div
      data-slot="list-item"
      data-selected={selected || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        "flex w-full min-w-0 items-start gap-3",
        densityClass(density, "row"),
        disabled && "opacity-50",
        className,
      )}
    >
      {media ? (
        <div data-slot="list-item-media" className={cn("shrink-0", classNames?.media)}>
          {media}
        </div>
      ) : icon ? (
        <IconSlot
          className={cn(
            "h-lh text-ui",
            selected ? "text-foreground" : "text-muted-foreground",
            classNames?.media,
          )}
        >
          {icon}
        </IconSlot>
      ) : null}
      <div className="flex min-w-0 flex-1 flex-col gap-0.5">
        {/* Escolhido: o título vai ao peso 600, na cor do texto (vermelho num
            título leria como erro). O fundo é do pai, que também pinta o
            destaque do teclado e não deve brigar com ele. */}
        <span
          data-slot="list-item-title"
          className={cn(
            "text-ui text-foreground [overflow-wrap:anywhere]",
            selected && "font-semibold",
            classNames?.title,
          )}
        >
          {title}
        </span>
        {description ? (
          <span
            className={cn(
              "text-meta [overflow-wrap:anywhere] text-pretty text-muted-foreground",
              classNames?.description,
            )}
          >
            {description}
          </span>
        ) : null}
        {children}
      </div>
      {meta ? (
        <span
          className={cn(
            "flex h-lh shrink-0 items-center text-meta text-muted-foreground tabular-nums",
            classNames?.meta,
          )}
        >
          {meta}
        </span>
      ) : null}
      {actions ? (
        <div
          data-slot="list-item-actions"
          className={cn("flex shrink-0 items-center gap-1", classNames?.actions)}
        >
          {actions}
        </div>
      ) : null}
    </div>
  );
}
