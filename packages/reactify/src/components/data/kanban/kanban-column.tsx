import { Fragment, useId, type PointerEvent, type ReactNode } from "react";

import { ActionButton } from "../../actions/action-bar/action-button";
import type { HeadingLevel } from "../../../foundations/vocabulary";
import { hasContent, renderSlot, type ClassNames, type Slots } from "../../../lib/customization";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";
import { useScrollRegion } from "../../../lib/use-scroll-region";
import { cn } from "../../../lib/utils";
import { Skeleton } from "../../../primitives/skeleton";
import type {
  KanbanAccessors,
  KanbanColumn,
  KanbanItem,
  KanbanItemState,
  KanbanPart,
  KanbanSlotMap,
} from "./kanban";

// A coluna e o cartão do `Kanban`. Interno da peça.

// A largura da coluna: divide o quadro e nunca fica menor que 17rem (ou 85%
// do quadro, no celular, para a próxima coluna aparecer na ponta).
const columnClass =
  "flex max-h-full min-w-0 shrink-0 grow basis-[min(17rem,85%)] snap-start flex-col gap-1.5 rounded-xl bg-muted p-1.5 [--surface:var(--muted)]";

interface CardProps<T> {
  item: T;
  state: KanbanItemState;
  read: KanbanAccessors<T>;
  readonly: boolean;
  tabStop: string | undefined;
  /** O id da dica de teclado; ausente no quadro somente leitura. */
  instructionsId: string | undefined;
  renderItem: ((item: T, state: KanbanItemState) => ReactNode) | undefined;
  onItemClick: ((item: T) => void) | undefined;
  onCardFocus: (id: string) => void;
  onCardPointerDown: (event: PointerEvent<HTMLElement>, id: string) => void;
  classNames: ClassNames<KanbanPart> | undefined;
}

// O conteúdo padrão do cartão: o nome (link, com `href`), a descrição, o
// motivo do desabilitado e o rodapé.
function CardContent<T>({
  item,
  read,
  reason,
  classNames,
}: Pick<CardProps<T>, "item" | "read" | "classNames"> & { reason: string | undefined }) {
  const { linkRenderer: renderLink } = useKit();
  const { description, meta } = item as Partial<KanbanItem>;
  const label = read.label(item);
  const href = reason === undefined ? read.href(item) : undefined;
  const labelClass = cn(
    "min-w-0 font-medium text-foreground [overflow-wrap:anywhere]",
    classNames?.cardLabel,
  );
  return (
    <>
      {href === undefined ? (
        <span data-slot="kanban-card-label" className={labelClass}>
          {label}
        </span>
      ) : (
        renderLink(href, label, {
          "data-slot": "kanban-card-label",
          // O cartão é a parada de Tab: o Enter nele segue o link.
          tabIndex: -1,
          draggable: false,
          className: cn(
            labelClass,
            "rounded-sm no-underline hover:underline focus-visible:focus-outline",
          ),
        })
      )}
      {hasContent(description) && (
        <span
          data-slot="kanban-card-description"
          className={cn(
            "min-w-0 text-meta text-pretty text-muted-foreground [overflow-wrap:anywhere]",
            classNames?.cardDescription,
          )}
        >
          {description}
        </span>
      )}
      {reason !== undefined && reason !== "" && (
        <span
          data-slot="kanban-card-reason"
          className={cn("text-meta text-muted-foreground", classNames?.cardReason)}
        >
          {reason}
        </span>
      )}
      {hasContent(meta) && (
        <span
          data-slot="kanban-card-meta"
          className={cn(
            "mt-1 flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1 text-meta text-muted-foreground tabular-nums",
            classNames?.cardMeta,
          )}
        >
          {meta}
        </span>
      )}
    </>
  );
}

function KanbanCard<T>(props: CardProps<T>) {
  const { item, state, read, readonly, tabStop, instructionsId, renderItem, onItemClick } = props;
  const { classNames } = props;
  const id = read.id(item);
  const disabledValue = read.disabled(item);
  const reason = state.disabled
    ? typeof disabledValue === "string"
      ? disabledValue
      : ""
    : undefined;
  const movable = !readonly && !state.disabled;
  const clickable = !state.disabled && onItemClick !== undefined;
  return (
    <li
      data-slot="kanban-card"
      data-kanban-id={id}
      tabIndex={tabStop === id ? 0 : -1}
      aria-describedby={movable ? instructionsId : undefined}
      data-dragging={state.dragging || undefined}
      data-grabbed={state.grabbed || undefined}
      data-disabled={state.disabled || undefined}
      onFocus={(event) => {
        if (event.target === event.currentTarget) props.onCardFocus(id);
      }}
      onPointerDown={movable ? (event) => props.onCardPointerDown(event, id) : undefined}
      // O arrasto é o do kit: o nativo (texto marcado, imagem, link) cancelaria o ponteiro.
      onDragStart={movable ? (event) => event.preventDefault() : undefined}
      onClick={
        clickable
          ? (event) => {
              // O clique num controle de dentro (link, botão) é dele.
              if ((event.target as HTMLElement).closest("a, button, input, select, textarea")) {
                return;
              }
              onItemClick(item);
            }
          : undefined
      }
      className={cn(
        "group/card relative flex min-w-0 flex-col gap-1 rounded-lg border border-border bg-card p-3 text-ui text-card-foreground shadow-xs outline-none [--surface:var(--card)]",
        "transition-[box-shadow,border-color,opacity] duration-(--duration-fast) ease-enter motion-reduce:transition-none",
        "focus-visible:focus-outline",
        // Sem marcar texto no cartão que arrasta: a seleção viraria arrasto nativo.
        movable && "select-none pointer-fine:cursor-grab pointer-coarse:pe-11",
        clickable && "cursor-pointer",
        movable && "hover:border-input hover:shadow-sm",
        // O original fica apagado no lugar enquanto a cópia segue o ponteiro.
        "data-dragging:opacity-40",
        "data-grabbed:border-primary data-grabbed:shadow-md data-grabbed:ring-2 data-grabbed:ring-primary/40",
        "data-disabled:bg-transparent data-disabled:shadow-none",
        classNames?.card,
      )}
    >
      {renderItem ? (
        renderItem(item, state)
      ) : (
        <CardContent item={item} read={read} reason={reason} classNames={classNames} />
      )}
      {movable && (
        // No toque, só a alça arrasta (44px): o resto do cartão rola a coluna.
        <KitIcon
          name="dragHandle"
          data-slot="kanban-card-handle"
          className={cn(
            "absolute end-0 top-0 hidden size-11 touch-none text-muted-foreground pointer-coarse:flex [&_svg]:size-4",
            classNames?.cardHandle,
          )}
        />
      )}
    </li>
  );
}

// O fio que mostra onde o cartão cai. A margem negativa compensa a altura
// dele e o vão da lista: os cartões não saem do lugar.
function DropIndicator({ className }: { className: string | undefined }) {
  return (
    <li
      aria-hidden
      data-slot="kanban-drop-indicator"
      className={cn("-my-[5px] h-0.5 shrink-0 rounded-full bg-primary", className)}
    />
  );
}

interface ColumnHeaderProps {
  column: KanbanColumn;
  count: number;
  overLimit: boolean;
  titleId: string;
  headingLevel: HeadingLevel;
  classNames: ClassNames<KanbanPart> | undefined;
}

function ColumnHeader({
  column,
  count,
  overLimit,
  titleId,
  headingLevel,
  classNames,
}: ColumnHeaderProps) {
  const { messages } = useKit();
  const { formatCount } = useFormat();
  const Heading = `h${headingLevel}` as const;
  const reason = typeof column.disabled === "string" ? column.disabled : undefined;
  return (
    <div
      data-slot="kanban-column-header"
      className={cn("flex min-w-0 flex-col gap-0.5 px-1.5 pt-1", classNames?.columnHeader)}
    >
      <div className="flex min-h-8 min-w-0 items-center gap-2">
        <Heading
          id={titleId}
          data-slot="kanban-column-title"
          className={cn(
            "m-0 min-w-0 text-ui font-semibold text-foreground [overflow-wrap:anywhere]",
            classNames?.columnTitle,
          )}
        >
          {column.title}
        </Heading>
        <span
          data-slot="kanban-column-count"
          role="img"
          aria-label={messages.kanbanColumnCount(count, column.limit)}
          className={cn(
            "shrink-0 rounded-full bg-background px-2 py-0.5 text-meta font-medium text-muted-foreground tabular-nums",
            overLimit && "bg-state-warning text-state-warning-foreground",
            classNames?.columnCount,
          )}
        >
          {column.limit === undefined
            ? formatCount(count)
            : `${formatCount(count)}/${formatCount(column.limit)}`}
        </span>
        {column.action && (
          <span
            data-slot="kanban-column-action"
            className={cn("ms-auto inline-flex shrink-0", classNames?.columnAction)}
          >
            <ActionButton action={column.action} variant="text" color="neutral" size="sm" />
          </span>
        )}
      </div>
      {reason !== undefined && (
        <p
          data-slot="kanban-column-reason"
          className={cn("m-0 text-meta text-muted-foreground", classNames?.columnReason)}
        >
          {reason}
        </p>
      )}
    </div>
  );
}

export interface KanbanColumnViewProps<T> extends Omit<CardProps<T>, "item" | "state"> {
  column: KanbanColumn;
  items: readonly T[];
  headingLevel: HeadingLevel;
  /** A coluna é o destino do cartão em movimento. */
  dropTarget: boolean;
  /** A posição do fio do arrasto nesta coluna (sem contar o cartão arrastado). */
  dropIndex: number | undefined;
  draggingId: string | undefined;
  grabbedId: string | undefined;
  slots: Slots<KanbanSlotMap> | undefined;
}

export function KanbanColumnView<T>(props: KanbanColumnViewProps<T>) {
  const { column, items, read, headingLevel, dropTarget, dropIndex, draggingId, grabbedId } = props;
  const { classNames, slots, ...cardProps } = props;
  const { messages } = useKit();
  const titleId = useId();
  const count = items.length;
  const overLimit = column.limit !== undefined && count > column.limit;
  // O fio conta sem o cartão arrastado: acha o cartão antes do qual ele entra.
  const others = items.filter((item) => read.id(item) !== draggingId);
  const indicatorBefore = dropIndex === undefined ? undefined : others[dropIndex];
  const indicator = <DropIndicator className={classNames?.dropIndicator} />;
  // Com altura fixa no quadro, a lista rola por dentro, com a ponta esmaecida.
  const { regionProps } = useScrollRegion<HTMLUListElement>({
    axis: "block",
    content: count,
    labelledBy: titleId,
  });
  return (
    <section
      aria-labelledby={titleId}
      data-slot="kanban-column"
      data-kanban-column={column.id}
      data-drop-target={dropTarget || undefined}
      data-over-limit={overLimit || undefined}
      data-disabled={column.disabled ? "" : undefined}
      className={cn(
        columnClass,
        "outline-2 -outline-offset-2 outline-transparent transition-[outline-color] duration-(--duration-fast) ease-enter motion-reduce:transition-none",
        "data-drop-target:outline-primary/50",
        classNames?.column,
      )}
    >
      {renderSlot(slots?.columnHeader, { column, count, overLimit }, () => (
        <ColumnHeader
          column={column}
          count={count}
          overLimit={overLimit}
          titleId={titleId}
          headingLevel={headingLevel}
          classNames={classNames}
        />
      ))}
      <ul
        {...regionProps}
        data-slot="kanban-column-body"
        className={cn(
          regionProps.className,
          "m-0 flex min-h-11 min-w-0 flex-1 list-none flex-col gap-2 overflow-y-auto overscroll-y-contain p-1",
          classNames?.columnBody,
        )}
      >
        {items.map((item, index) => {
          const id = read.id(item);
          return (
            <Fragment key={id}>
              {indicatorBefore === item && indicator}
              <KanbanCard
                {...cardProps}
                classNames={classNames}
                item={item}
                state={{
                  column: column.id,
                  index,
                  dragging: draggingId === id,
                  grabbed: grabbedId === id,
                  disabled: Boolean(read.disabled(item)),
                }}
              />
            </Fragment>
          );
        })}
        {dropIndex !== undefined && indicatorBefore === undefined && indicator}
        {count === 0 && (
          <li
            data-slot="kanban-column-empty"
            className={cn(
              "flex min-h-11 items-center justify-center rounded-lg border border-dashed border-border px-3 py-2 text-center text-meta text-muted-foreground",
              classNames?.columnEmpty,
            )}
          >
            {renderSlot(
              slots?.columnEmpty,
              { column },
              () => column.empty ?? messages.kanbanColumnEmpty,
            )}
          </li>
        )}
      </ul>
      {slots?.columnFooter !== undefined && (
        <div
          data-slot="kanban-column-footer"
          className={cn("min-w-0 px-1.5 pb-1", classNames?.columnFooter)}
        >
          {renderSlot(slots.columnFooter, { column, count }, () => null)}
        </div>
      )}
    </section>
  );
}

/** A coluna do esqueleto da primeira carga: o título real, se há colunas, e cartões que pulsam. */
export function KanbanSkeletonColumn({
  column,
  cards,
  headingLevel,
  classNames,
}: {
  column: KanbanColumn | undefined;
  cards: number;
  headingLevel: HeadingLevel;
  classNames: ClassNames<KanbanPart> | undefined;
}) {
  const Heading = `h${headingLevel}` as const;
  return (
    <section data-slot="kanban-column" className={cn(columnClass, classNames?.column)}>
      <div
        data-slot="kanban-column-header"
        className={cn("flex min-h-8 min-w-0 items-center px-1.5 pt-1", classNames?.columnHeader)}
      >
        {column ? (
          <Heading
            data-slot="kanban-column-title"
            className={cn(
              "m-0 min-w-0 text-ui font-semibold text-foreground [overflow-wrap:anywhere]",
              classNames?.columnTitle,
            )}
          >
            {column.title}
          </Heading>
        ) : (
          <Skeleton className="h-4 w-24 rounded-xs" />
        )}
      </div>
      <div aria-hidden className="flex flex-col gap-2 p-1">
        {Array.from({ length: cards }, (_, index) => (
          <div
            key={index}
            className="flex flex-col gap-2 rounded-lg border border-border bg-card p-3"
          >
            <Skeleton className="h-3.5 w-3/4 rounded-xs" />
            <Skeleton className="h-3 w-1/2 rounded-xs" />
          </div>
        ))}
      </div>
    </section>
  );
}
