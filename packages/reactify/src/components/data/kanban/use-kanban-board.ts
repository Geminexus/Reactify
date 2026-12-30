import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type KeyboardEvent,
} from "react";

import { useAnnounce } from "../../../lib/announcer";
import { useKit } from "../../../lib/kit-provider";
import type { KanbanAccessors, KanbanColumn, KanbanMove } from "./kanban";
import {
  buildLayout,
  layoutSignature,
  moveCard,
  neighborColumn,
  placeOf,
  type KanbanLayout,
  type KanbanPlace,
} from "./kanban-model";
import {
  findCard,
  useKanbanKeys,
  type CardDescription,
  type KanbanGrab,
} from "./use-kanban-keyboard";

// O estado do quadro: o lugar de cada cartão, o mover pelo teclado (pegar,
// andar, soltar, cancelar), o foco e os anúncios. Interno da peça.

interface BoardOptions<T> {
  columns: readonly KanbanColumn[];
  items: readonly T[];
  read: KanbanAccessors<T>;
  onItemMove: ((move: KanbanMove<T>) => void) | undefined;
  onItemClick?: ((item: T) => void) | undefined;
  readonly: boolean;
}

const EMPTY: readonly never[] = [];

function columnText(column: KanbanColumn): string {
  if (column.textValue !== undefined) return column.textValue;
  return typeof column.title === "string" || typeof column.title === "number"
    ? String(column.title)
    : column.id;
}

// O quadro em vigor: o dos dados ou, enquanto os dados não mudam, o que a
// pessoa deixou ao soltar um cartão.
function useCommittedLayout<T>({ columns, items, read }: BoardOptions<T>) {
  const columnIds = useMemo(() => columns.map((column) => column.id), [columns]);
  const signature = useMemo(
    () => layoutSignature(columnIds, items, read),
    [columnIds, items, read],
  );
  const base = useMemo(() => buildLayout(columnIds, items, read), [columnIds, items, read]);
  const [moved, setMoved] = useState<{ signature: string; layout: KanbanLayout } | null>(null);
  const committed = moved && moved.signature === signature ? moved.layout : base.layout;
  const keep = useCallback((layout: KanbanLayout) => setMoved({ signature, layout }), [signature]);
  return { columnIds, signature, committed, keep, unknown: base.unknown };
}

export function useKanbanBoard<T>(options: BoardOptions<T>) {
  const { columns, items, read, onItemMove, onItemClick, readonly } = options;
  const { messages } = useKit();
  const announce = useAnnounce();
  const rootRef = useRef<HTMLDivElement | null>(null);
  const { columnIds, signature, committed, keep, unknown } = useCommittedLayout(options);
  const itemsById = useMemo(
    () => new Map(items.map((item) => [read.id(item), item])),
    [items, read],
  );
  const columnsById = useMemo(
    () => new Map(columns.map((column) => [column.id, column])),
    [columns],
  );

  const [grabState, setGrab] = useState<KanbanGrab | null>(null);
  // Os dados mudaram com o cartão pego: o movimento provisório não vale mais.
  const grab = grabState && grabState.signature === signature ? grabState : null;
  const layout = grab ? grab.layout : committed;

  const [focusedId, setFocusedId] = useState<string | null>(null);
  const firstId = columnIds.flatMap((id) => layout.get(id) ?? EMPTY)[0];
  const tabStop = focusedId !== null && placeOf(layout, focusedId) ? focusedId : firstId;

  // O cartão que muda de coluna é montado de novo: o foco volta a ele depois do desenho.
  const pendingFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = pendingFocus.current;
    if (id === null) return;
    pendingFocus.current = null;
    findCard(rootRef.current, id)?.focus();
  });
  const focusCard = (id: string) => {
    setFocusedId(id);
    pendingFocus.current = id;
  };

  const accepts = useCallback(
    (columnId: string, cardId: string) => {
      const column = columnsById.get(columnId);
      if (!column) return false;
      // A coluna fechada não recebe cartão novo; os dela ainda trocam de ordem.
      return !column.disabled || placeOf(committed, cardId)?.column === columnId;
    },
    [columnsById, committed],
  );

  const describe = (id: string, at: KanbanLayout): CardDescription => {
    const place = placeOf(at, id);
    const item = itemsById.get(id);
    const column = place && columnsById.get(place.column);
    return [
      item === undefined ? id : read.text(item),
      column ? columnText(column) : "",
      (place?.index ?? 0) + 1,
      place ? (at.get(place.column)?.length ?? 0) : 0,
    ];
  };

  const commit = useCallback(
    (id: string, to: KanbanPlace) => {
      const from = placeOf(committed, id);
      const item = itemsById.get(id);
      const next = moveCard(committed, id, to);
      if (!from || item === undefined || next === committed) return false;
      keep(next);
      const ids = next.get(to.column) ?? EMPTY;
      const index = ids.indexOf(id);
      const neighbor = (at: number) => {
        const neighborId = ids[at];
        return neighborId === undefined ? undefined : itemsById.get(neighborId);
      };
      onItemMove?.({
        item,
        from: from.column,
        to: to.column,
        index,
        before: neighbor(index - 1),
        after: neighbor(index + 1),
      });
      return true;
    },
    [committed, itemsById, keep, onItemMove],
  );

  const cancel = (current: KanbanGrab) => {
    setGrab(null);
    announce(messages.kanbanCanceled(describe(current.id, committed)[0]));
  };

  // O foco saiu do quadro com um cartão pego: o movimento é cancelado.
  const grabRef = useRef(grab);
  useEffect(() => {
    grabRef.current = grab;
  });
  const onBlur = () => {
    requestAnimationFrame(() => {
      const current = grabRef.current;
      if (current && !rootRef.current?.contains(document.activeElement)) cancel(current);
    });
  };

  const onKeyDown = useKanbanKeys({
    rootRef,
    columnIds,
    layout,
    signature,
    grab,
    setGrab,
    readonly,
    itemsById,
    read,
    accepts,
    commit,
    cancel,
    describe,
    focusCard,
    onItemClick,
  });

  const itemsOf = (columnId: string): readonly T[] =>
    (layout.get(columnId) ?? EMPTY).flatMap((id) => {
      const item = itemsById.get(id);
      return item === undefined ? [] : [item];
    });

  const grabbedPlace = grab ? placeOf(grab.layout, grab.id) : undefined;
  return {
    rootRef,
    unknown,
    itemsOf,
    accepts,
    commit,
    grabbed: grab && grabbedPlace ? { id: grab.id, column: grabbedPlace.column } : undefined,
    tabStop,
    onCardFocus: (id: string) => setFocusedId(id),
    onKeyDown,
    onBlur,
  };
}
