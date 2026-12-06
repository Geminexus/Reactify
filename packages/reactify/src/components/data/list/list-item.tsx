import type { ReactNode } from "react";

import type { KitDensity } from "../../../foundations/vocabulary";
import type { Responsive } from "../../../lib/breakpoints";
import { SUBTREE_DENSITY, useDensityClass } from "../../../lib/use-density-class";
import { IconSlot } from "../../../lib/icon-slot";
import { cn } from "../../../lib/utils";
import { resolvePartClass, type ClassNames, type StateAttribute } from "../../../lib/customization";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";

/** As props do ListItem que aceitam valor por breakpoint. */
export const listItemResponsiveProps = ["density"] as const;

export interface ListItemProps extends KitCommonProps {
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
  /**
   * Texto de apoio na linha de baixo: começa na coluna do título e vai até a
   * borda direita, por baixo do `meta` e das ações. Quebra inteiro: nunca
   * é cortado.
   */
  description?: ReactNode;
  /** Dado curto à direita do título (data, contagem, indicador), antes das ações. */
  meta?: ReactNode;
  /** Botões do item, na ponta direita. */
  actions?: ReactNode;
  /** Conteúdo extra sob a descrição, na mesma largura dela (linha de dados, carimbo). */
  children?: ReactNode;
  /**
   * Respiro vertical, na escala de linha. Sem a prop nem padrão (`KitDefaults`), segue o `data-density`
   * do ancestral (`default` sem nenhum). Aceita valor por breakpoint (`{ base:
   * "compact", md: "default" }`), resolvido por CSS; com `{ mobile: v }`,
   * acima do celular volta ao padrão.
   */
  density?: Responsive<KitDensity>;
  /**
   * Item escolhido: o título vai ao peso 600 e o ícone, à cor do texto. Só
   * isso não basta como sinal: o pai soma um segundo (o fundo e o fio da
   * linha da List, o visto à direita da opção do Autocomplete). O item
   * só marca o estado (`data-selected`) para o estilo; quem diz a escolha ao
   * leitor de tela é o pai (a opção do Autocomplete, a linha da List), dono
   * do papel.
   */
  selected?: boolean;
  /**
   * Item indisponível: esmaece a mídia, o título e as ações, e as ações ficam
   * inertes (fora do Tab e do ponteiro). A descrição, o `meta` e o
   * conteúdo extra (onde vai o motivo) ficam com o contraste normal,
   * legíveis. O bloqueio do resto da interação (link, clique, opção) é do pai.
   */
  disabled?: boolean;
  /** Classes extras na raiz do item. */
  className?: string;
  /**
   * Classes por parte (`listItemParts`): `media` (a casa da mídia ou do
   * ícone), `title`, `description`, `meta` e `actions`. A parte que não
   * aparece não recebe classe. Cada parte aceita texto ou função do estado
   * (`ListItemClassState`):
   * `{ title: ({ selected }) => (selected ? "text-primary" : undefined) }`.
   */
  classNames?: ClassNames<ListItemPart, ListItemClassState>;
}

/**
 * O estado que a função de cada parte em `classNames` recebe, com os mesmos
 * nomes dos `data-*` da raiz (`listItemStates`).
 */
export interface ListItemClassState {
  selected: boolean;
  disabled: boolean;
}

/** As partes do ListItem que aceitam classe em `classNames`. */
export const listItemParts = ["media", "title", "description", "meta", "actions"] as const;
export type ListItemPart = (typeof listItemParts)[number];

/** Os atributos `data-*` estáveis do ListItem (`StateAttribute`), na raiz. */
export const listItemStates = [
  { part: "root", attr: "data-selected", when: "Item escolhido (`selected`)." },
  { part: "root", attr: "data-disabled", when: "Item indisponível (`disabled`)." },
] as const satisfies readonly StateAttribute<ListItemPart>[];

/**
 * Conteúdo de um item de lista: ícone ou mídia, título, descrição, `meta`
 * e ações. É só apresentação, sem papel ARIA: a peça que o usa (opção do
 * Autocomplete, linha da List, comando da CommandPalette) dá o papel e o
 * comportamento.
 *
 * Duas linhas numa grade de três colunas (mídia | título | ponta). Na
 * primeira, a mídia, o título e, na ponta, o `meta` e as ações. Na
 * segunda, a descrição e o conteúdo extra, da coluna do título até a borda
 * direita, por baixo da ponta. O ícone e a mídia ficam no topo, na altura da
 * primeira linha do título, em qualquer largura, e a descrição longa quebra
 * quantas linhas precisar.
 *
 * Desabilitado (`disabled`) esmaece a mídia, o título e as ações, que ficam
 * inertes; a descrição, onde costuma ir o motivo, fica legível.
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
  } = useKitDefaults("ListItem", allProps, { density: SUBTREE_DENSITY });
  const densityClassName = useDensityClass(density, "row", "ListItem.density");
  // Desabilitado esmaece só estas partes: o motivo (na descrição) fica legível (AA).
  const faded = disabled && "opacity-50";
  // O estado das classes por função, com os nomes dos `data-*` da raiz.
  const state: ListItemClassState = { selected, disabled };
  const part = (name: ListItemPart) => resolvePartClass(classNames?.[name], state);
  return (
    // Sem `gap-x`: coluna vazia (sem mídia, sem ponta) não deixa vão. O
    // espaço entre as colunas é margem da mídia e da ponta.
    <div
      data-slot="list-item"
      data-selected={selected || undefined}
      data-disabled={disabled || undefined}
      className={cn(
        "grid w-full min-w-0 grid-cols-[auto_minmax(0,1fr)_auto] items-start",
        densityClassName,
        className,
      )}
    >
      {/* A mídia ocupa as duas linhas: a altura dela não empurra a descrição. */}
      {media ? (
        <div
          data-slot="list-item-media"
          className={cn("col-start-1 row-span-2 row-start-1 mr-3", faded, part("media"))}
        >
          {media}
        </div>
      ) : icon ? (
        <IconSlot
          className={cn(
            "col-start-1 row-span-2 row-start-1 mr-3 h-lh text-ui",
            selected ? "text-foreground" : "text-muted-foreground",
            faded,
            part("media"),
          )}
        >
          {icon}
        </IconSlot>
      ) : null}
      {/* Escolhido: o título vai ao peso 600, na cor do texto (a cor da marca
          num título leria como link). O fundo é do pai, que também pinta o
          destaque do teclado e não deve brigar com ele. */}
      <span
        data-slot="list-item-title"
        className={cn(
          "col-start-2 row-start-1 text-ui text-foreground [overflow-wrap:anywhere]",
          selected && "font-semibold",
          faded,
          part("title"),
        )}
      >
        {title}
      </span>
      {/* A ponta tem a altura de uma linha do título e centra nela o
          `meta` e as ações: o botão mais alto que a linha transborda para
          cima e para baixo, sem empurrar a descrição para longe do título. */}
      {meta || actions ? (
        <div
          data-slot="list-item-end"
          className="col-start-3 row-start-1 ml-3 flex h-lh items-center gap-3 text-ui"
        >
          {meta ? (
            <span
              data-slot="list-item-meta"
              className={cn(
                "flex h-lh shrink-0 items-center text-meta text-muted-foreground tabular-nums",
                part("meta"),
              )}
            >
              {meta}
            </span>
          ) : null}
          {actions ? (
            <div
              data-slot="list-item-actions"
              // Desabilitado: as ações ficam inertes (fora do Tab e do ponteiro)
              // e esmaecem uma vez só: o botão do kit já desabilitado não soma
              // a própria opacidade à da ponta.
              inert={disabled || undefined}
              className={cn(
                "flex shrink-0 items-center gap-1",
                disabled && "opacity-50 [&_[data-disabled]]:opacity-100!",
                part("actions"),
              )}
            >
              {actions}
            </div>
          ) : null}
        </div>
      ) : null}
      {/* A linha de baixo: da coluna do título até a borda direita, por baixo da ponta. */}
      {description || children ? (
        <div className="col-span-2 col-start-2 row-start-2 mt-0.5 flex min-w-0 flex-col gap-0.5">
          {description ? (
            <span
              data-slot="list-item-description"
              className={cn(
                "text-meta [overflow-wrap:anywhere] text-pretty text-muted-foreground",
                part("description"),
              )}
            >
              {description}
            </span>
          ) : null}
          {children}
        </div>
      ) : null}
    </div>
  );
}
