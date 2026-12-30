import { useId, useMemo, type ComponentPropsWithRef, type ReactNode } from "react";

import type { IdlessAction } from "../../actions/action-bar/action-button";
import type { HeadingLevel } from "../../../foundations/vocabulary";
import { assignRef } from "../../../lib/assign-ref";
import {
  hasContent,
  type ClassNames,
  type Slots,
  type StateAttribute,
} from "../../../lib/customization";
import { warnOnce } from "../../../lib/dev-warning";
import { useKitDefaults, type KitCommonProps } from "../../../lib/kit-defaults";
import { useKit } from "../../../lib/kit-provider";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import { KanbanColumnView, KanbanSkeletonColumn } from "./kanban-column";
import { useKanbanBoard } from "./use-kanban-board";
import { useKanbanDrag } from "./use-kanban-drag";

/**
 * As partes do `Kanban` que aceitam classe em `classNames`: `column` (a
 * coluna inteira), `columnHeader`, `columnTitle`, `columnCount`,
 * `columnAction`, `columnReason` (o motivo da coluna que não aceita cartão),
 * `columnBody` (a lista dos cartões, que rola quando o quadro tem altura
 * fixa), `columnEmpty`, `columnFooter`, `card`, `cardHandle` (a alça de
 * arrasto no toque), `cardLabel`, `cardDescription`, `cardReason` (o motivo
 * do cartão desabilitado), `cardMeta`, `dropIndicator` (o fio que mostra
 * onde o cartão cai) e `empty` (o vazio do quadro). A raiz é o `className`.
 */
export const kanbanParts = [
  "column",
  "columnHeader",
  "columnTitle",
  "columnCount",
  "columnAction",
  "columnReason",
  "columnBody",
  "columnEmpty",
  "columnFooter",
  "card",
  "cardHandle",
  "cardLabel",
  "cardDescription",
  "cardReason",
  "cardMeta",
  "dropIndicator",
  "empty",
] as const;

export type KanbanPart = (typeof kanbanParts)[number];

/** Os `data-*` de estado do `Kanban`, para estilo por CSS. */
export const kanbanStates = [
  { part: "root", attr: "data-dragging", when: "Um cartão está sendo arrastado pelo ponteiro." },
  { part: "root", attr: "data-readonly", when: "O quadro é somente leitura (`readonly`)." },
  { part: "root", attr: "data-loading", when: "A primeira carga (`loading` sem itens)." },
  {
    part: "column",
    attr: "data-drop-target",
    when: "A coluna é o destino do cartão arrastado ou pego pelo teclado.",
  },
  {
    part: "column",
    attr: "data-over-limit",
    when: "A coluna passou do limite (`limit`).",
  },
  { part: "column", attr: "data-disabled", when: "A coluna não aceita cartões (`disabled`)." },
  { part: "card", attr: "data-dragging", when: "O cartão está sendo arrastado pelo ponteiro." },
  { part: "card", attr: "data-grabbed", when: "O cartão foi pego pelo teclado." },
  { part: "card", attr: "data-disabled", when: "O cartão não pode ser movido nem aberto." },
] as const satisfies readonly StateAttribute<KanbanPart>[];

/** Uma coluna do quadro. */
export interface KanbanColumn {
  /** Chave estável: é o que o `getItemColumn` devolve para os cartões dela. */
  id: string;
  /** O título. Em título que não é texto, passe `textValue`. */
  title: ReactNode;
  /** O texto do `title` quando ele é nó: vai no anúncio ao leitor de tela. */
  textValue?: string | undefined;
  /**
   * Limite de cartões (trabalho em andamento). A contagem vira "3/5" e, ao
   * passar, a coluna ganha `data-over-limit` e a contagem a cor de aviso. O
   * limite avisa, não barra: quem decide é o app, com `disabled`.
   */
  limit?: number | undefined;
  /** A ação do cabeçalho (criar um cartão na coluna, por exemplo). */
  action?: IdlessAction | undefined;
  /** O que a coluna sem cartões mostra. Padrão: o `kanbanColumnEmpty` das mensagens. */
  empty?: ReactNode;
  /**
   * A coluna não aceita cartões novos (os dela continuam saindo). Um texto
   * diz o porquê, abaixo do título.
   */
  disabled?: boolean | string | undefined;
}

/** O formato padrão de um cartão. Com dados próprios, use os `getItem…` e o `renderItem`. */
export interface KanbanItem {
  /** Chave estável, única no quadro. */
  id: string;
  /** A coluna do cartão (o `id` dela). */
  column: string;
  /** O nome do cartão. Em nome que não é texto, passe `textValue`. */
  label: ReactNode;
  /** O texto do `label` quando ele é nó: vai no anúncio ao leitor de tela. */
  textValue?: string | undefined;
  /** O texto de apoio, abaixo do nome. */
  description?: ReactNode;
  /** O rodapé do cartão: selo, responsável, valor, prazo. */
  meta?: ReactNode;
  /** `true` desabilita (não move nem abre). Um texto desabilita e diz o porquê. */
  disabled?: boolean | string | undefined;
  /** Destino: o nome do cartão vira um link de verdade (pelo `linkRenderer`). */
  href?: string | undefined;
}

/** O estado de um cartão, para o `renderItem`. */
export interface KanbanItemState {
  /** O `id` da coluna em que o cartão está agora. */
  column: string;
  /** A posição na coluna, de 0. */
  index: number;
  /** Sendo arrastado pelo ponteiro. */
  dragging: boolean;
  /** Pego pelo teclado. */
  grabbed: boolean;
  disabled: boolean;
}

/** O que o `onItemMove` recebe quando um cartão muda de lugar. */
export interface KanbanMove<T = KanbanItem> {
  item: T;
  /** O `id` da coluna de origem. */
  from: string;
  /** O `id` da coluna de destino (igual a `from` quando só a ordem muda). */
  to: string;
  /** A posição final na coluna de destino, de 0. */
  index: number;
  /** O cartão que fica logo antes, na coluna de destino; `undefined` no topo. */
  before: T | undefined;
  /** O cartão que fica logo depois, na coluna de destino; `undefined` no fim. */
  after: T | undefined;
}

/** O que cada slot do `Kanban` recebe (`slots`). */
export interface KanbanSlotMap {
  /** O cabeçalho inteiro da coluna. */
  columnHeader: { column: KanbanColumn; count: number; overLimit: boolean };
  /** O vazio da coluna. */
  columnEmpty: { column: KanbanColumn };
  /** Depois dos cartões da coluna (um "Adicionar", um total). Sem padrão. */
  columnFooter: { column: KanbanColumn; count: number };
}

interface KanbanOwnProps<T> {
  /** O nome do quadro para o leitor de tela ("Pedidos por etapa"). */
  label: string;
  /** As colunas, na ordem em que aparecem. */
  columns: readonly KanbanColumn[];
  /**
   * Os cartões. A ordem dentro de cada coluna é a dos dados. No formato
   * padrão (`KanbanItem`), cada um traz `id`, `column` e `label`.
   */
  items: readonly T[];
  /** O `id` do cartão. Padrão: `item.id`. */
  getItemId?: ((item: T) => string) | undefined;
  /** O `id` da coluna do cartão. Padrão: `item.column`. */
  getItemColumn?: ((item: T) => string) | undefined;
  /** O nome do cartão. Padrão: `item.label`. */
  getItemLabel?: ((item: T) => ReactNode) | undefined;
  /** O nome em texto, para o anúncio. Padrão: `item.textValue`, ou o `label` quando é texto. */
  getItemText?: ((item: T) => string | undefined) | undefined;
  /** Cartão desabilitado (`true`) e o porquê (texto). Padrão: `item.disabled`. */
  isItemDisabled?: ((item: T) => boolean | string | undefined) | undefined;
  /** Destino do cartão: o nome vira link. Padrão: `item.href`. */
  itemHref?: ((item: T) => string | undefined) | undefined;
  /** Chamado no clique do cartão e no Enter (sem `href`). */
  onItemClick?: ((item: T) => void) | undefined;
  /**
   * O conteúdo do cartão inteiro, no lugar do padrão (nome, descrição e
   * rodapé). A moldura, o arrasto e o teclado seguem os do kit.
   */
  renderItem?: ((item: T, state: KanbanItemState) => ReactNode) | undefined;
  /**
   * Chamado quando um cartão muda de coluna ou de ordem (ao soltar). Atualize
   * os dados aqui: a coluna do item e, para guardar a ordem, a posição dele
   * (`index`, `before` e `after`). Sem atualizar, o quadro mantém o cartão no
   * lugar novo por conta própria até os dados mudarem.
   *
   * @example
   * onItemMove={({ item, to }) => updateOrder(item.id, { status: to })}
   */
  onItemMove?: ((move: KanbanMove<T>) => void) | undefined;
  /** Somente leitura: os cartões não mudam de lugar. */
  readonly?: boolean | undefined;
  /** Primeira carga: sem itens, desenha o esqueleto das colunas. */
  loading?: boolean | undefined;
  /** O vazio do quadro, no lugar das colunas, quando não há nenhum cartão. Sem ele, as colunas aparecem vazias. */
  empty?: ReactNode;
  /** O nível do título das colunas. Padrão: `3`. */
  headingLevel?: HeadingLevel | undefined;
  /**
   * Classes na raiz. Com altura fixa (`className="h-[32rem]"`), cada coluna
   * rola os cartões por dentro.
   */
  className?: string | undefined;
  /** Classes por parte (`kanbanParts`). */
  classNames?: ClassNames<KanbanPart> | undefined;
  /**
   * Conteúdo das partes, com o padrão em `renderDefault`: `columnHeader`,
   * `columnEmpty` e `columnFooter` (depois dos cartões; sem padrão).
   */
  slots?: Slots<KanbanSlotMap> | undefined;
}

export type KanbanProps<T = KanbanItem> = KanbanOwnProps<T> &
  KitCommonProps &
  Omit<ComponentPropsWithRef<"div">, keyof KanbanOwnProps<T> | "children" | "onChange">;

function asItem(item: unknown): Partial<KanbanItem> {
  return item as Partial<KanbanItem>;
}

/** Como ler o cartão: os `getItem…` dados ou, sem eles, os campos do formato padrão. */
export interface KanbanAccessors<T> {
  id: (item: T) => string;
  column: (item: T) => string;
  label: (item: T) => ReactNode;
  text: (item: T) => string;
  disabled: (item: T) => boolean | string | undefined;
  href: (item: T) => string | undefined;
}

function useAccessors<T>(props: KanbanOwnProps<T>): KanbanAccessors<T> {
  const { getItemId, getItemColumn, getItemLabel, getItemText, isItemDisabled, itemHref } = props;
  return useMemo(() => {
    const id = getItemId ?? ((item: T) => String(asItem(item).id));
    const label = getItemLabel ?? ((item: T) => asItem(item).label);
    return {
      id,
      column: getItemColumn ?? ((item: T) => String(asItem(item).column)),
      label,
      text: (item: T) => {
        const given = getItemText ? getItemText(item) : asItem(item).textValue;
        if (given !== undefined) return given;
        const name = label(item);
        return typeof name === "string" || typeof name === "number" ? String(name) : id(item);
      },
      disabled: isItemDisabled ?? ((item: T) => asItem(item).disabled),
      href: itemHref ?? ((item: T) => asItem(item).href),
    };
  }, [getItemId, getItemColumn, getItemLabel, getItemText, isItemDisabled, itemHref]);
}

/**
 * Quadro de colunas com cartões que mudam de coluna e de ordem: funil de
 * vendas, pedidos por etapa, tarefas por status. O cartão é arrastado com o
 * mouse (o cartão inteiro) ou com o dedo (pela alça) e movido pelo teclado:
 * uma parada de Tab no quadro, setas entre os cartões, espaço pega, as setas
 * movem, espaço ou Enter soltam e Esc cancela, com cada passo anunciado ao
 * leitor de tela.
 *
 * O app é dono dos dados: o `onItemMove` avisa a mudança ao soltar. As
 * colunas ficam lado a lado e dividem a largura; quando não cabem (cada uma
 * tem no mínimo 17rem, ou 85% do quadro no celular), o quadro rola de lado
 * com encaixe e a ponta esmaecida. Com altura fixa na raiz, cada coluna rola
 * os cartões por dentro.
 *
 * `readonly`, `headingLevel`, `className`, `classNames` e `slots` aceitam
 * padrão pelo `KitDefaults` (chave `Kanban`). Sem raias, sem reordenar
 * colunas e sem virtualização.
 *
 * @example
 * <Kanban
 *   label="Pedidos por etapa"
 *   columns={[
 *     { id: "novo", title: "Novos" },
 *     { id: "entregue", title: "Entregues" },
 *   ]}
 *   items={[{ id: "1042", column: "novo", label: "Pedido 1042" }]}
 *   onItemMove={({ item, to }) => moveOrder(item.id, to)}
 * />
 */
export function Kanban<T = KanbanItem>(allProps: KanbanProps<T>) {
  const props = useKitDefaults("Kanban", allProps as KanbanProps<unknown>) as KanbanProps<T>;
  const {
    label,
    columns,
    items,
    getItemId: _getItemId,
    getItemColumn: _getItemColumn,
    getItemLabel: _getItemLabel,
    getItemText: _getItemText,
    isItemDisabled: _isItemDisabled,
    itemHref: _itemHref,
    onItemClick,
    renderItem,
    onItemMove,
    readonly = false,
    loading = false,
    empty,
    headingLevel = 3,
    className,
    classNames,
    slots,
    ...rest
  } = props;
  const { messages } = useKit();
  const read = useAccessors(props);
  const instructionsId = useId();
  const board = useKanbanBoard({ columns, items, read, onItemMove, onItemClick, readonly });
  const drag = useKanbanDrag({
    rootRef: board.rootRef,
    enabled: !readonly,
    canDrop: board.accepts,
    onDrop: board.commit,
  });
  const { regionProps } = useScrollRegion<HTMLDivElement>({
    content: columns.length,
    itemSelector: "[data-slot=kanban-column]",
    label,
  });

  if (process.env.NODE_ENV !== "production" && board.unknown.length > 0) {
    warnOnce(
      `Kanban: ${board.unknown.length} item(ns) apontam para uma coluna que não está em \`columns\` (por exemplo o item "${board.unknown[0]}") e não aparecem. Confira o \`getItemColumn\` e os \`id\` das colunas.`,
    );
  }

  const busy = loading && items.length === 0;
  const blank = !busy && items.length === 0 && hasContent(empty);
  const target = drag.over?.column ?? board.grabbed?.column;

  return (
    <div
      role="group"
      aria-label={label}
      {...rest}
      {...regionProps}
      ref={(element) => {
        board.rootRef.current = element;
        regionProps.ref(element);
        assignRef(rest.ref, element);
      }}
      aria-busy={busy || undefined}
      data-slot="kanban"
      data-dragging={drag.draggingId !== undefined || undefined}
      data-readonly={readonly || undefined}
      data-loading={busy || undefined}
      onKeyDown={(event) => {
        rest.onKeyDown?.(event);
        board.onKeyDown(event);
      }}
      onBlur={(event) => {
        rest.onBlur?.(event);
        board.onBlur();
      }}
      className={cn(
        // Largura toda do pai: num pai que centra, o quadro rola por dentro em vez de vazar dos dois lados.
        "flex w-full max-w-full min-w-0 snap-x snap-proximity items-stretch gap-3 overflow-x-auto overscroll-x-contain pb-1 text-ui text-foreground",
        regionProps.className,
        className,
      )}
    >
      {blank ? (
        <div
          data-slot="kanban-empty"
          className={cn("w-full min-w-0 py-6 text-body text-muted-foreground", classNames?.empty)}
        >
          {empty}
        </div>
      ) : busy ? (
        <>
          {(columns.length > 0 ? columns : [undefined, undefined, undefined]).map(
            (column, position) => (
              <KanbanSkeletonColumn
                key={column?.id ?? position}
                column={column}
                cards={3 - (position % 3)}
                headingLevel={headingLevel}
                classNames={classNames}
              />
            ),
          )}
          <span className="sr-only">{messages.loading}</span>
        </>
      ) : (
        <>
          {columns.map((column) => (
            <KanbanColumnView
              key={column.id}
              column={column}
              items={board.itemsOf(column.id)}
              read={read}
              headingLevel={headingLevel}
              readonly={readonly}
              dropTarget={target === column.id}
              dropIndex={drag.over?.column === column.id ? drag.over.index : undefined}
              draggingId={drag.draggingId}
              grabbedId={board.grabbed?.id}
              tabStop={board.tabStop}
              instructionsId={readonly ? undefined : instructionsId}
              renderItem={renderItem}
              onItemClick={onItemClick}
              onCardFocus={board.onCardFocus}
              onCardPointerDown={drag.onCardPointerDown}
              classNames={classNames}
              slots={slots}
            />
          ))}
          {!readonly && (
            <span id={instructionsId} hidden>
              {messages.kanbanInstructions}
            </span>
          )}
        </>
      )}
    </div>
  );
}
