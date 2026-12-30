import { useCallback, useMemo, type RefObject } from "react";

import {
  useSortableDrag,
  type SortableDom,
  type SortablePlace,
} from "../../../lib/use-sortable-drag";
import type { KanbanPlace } from "./kanban-model";

// O arrasto do cartão pelo ponteiro: o motor de arrasto do kit
// (`useSortableDrag`, que a `List` também usa) com o DOM do quadro. No toque,
// só a alça arrasta; a coluna sob o ponteiro rola para cima e para baixo, e o
// quadro, de lado. Interno da peça.

interface DragOptions {
  rootRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  /** A coluna aceita o cartão? */
  canDrop: (columnId: string, cardId: string) => boolean;
  /** O cartão foi solto num lugar válido. */
  onDrop: (cardId: string, place: KanbanPlace) => void;
}

const KANBAN_DOM: SortableDom = {
  item: "data-kanban-id",
  group: "data-kanban-column",
  handle: "[data-slot=kanban-card-handle]",
  groupBody: "[data-slot=kanban-column-body]",
  ghost: "data-kanban-ghost",
};

export function useKanbanDrag({ rootRef, enabled, canDrop, onDrop }: DragOptions) {
  const drop = useCallback(
    (cardId: string, place: SortablePlace) =>
      onDrop(cardId, { column: place.group, index: place.index }),
    [onDrop],
  );
  const { draggingId, over, onItemPointerDown } = useSortableDrag({
    rootRef,
    enabled,
    dom: KANBAN_DOM,
    canDrop,
    onDrop: drop,
  });
  const place = useMemo<KanbanPlace | null>(
    () => (over ? { column: over.group, index: over.index } : null),
    [over],
  );
  return { draggingId, over: place, onCardPointerDown: onItemPointerDown };
}
