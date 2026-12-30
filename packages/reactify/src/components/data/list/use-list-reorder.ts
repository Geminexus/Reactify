import {
  useCallback,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type PointerEvent,
  type Ref,
} from "react";

import { assignRef } from "../../../lib/assign-ref";
import { warnOnce } from "../../../lib/dev-warning";
import type { ListLayout, ListProps } from "./list";

import { useSortableDrag, type SortableDom } from "../../../lib/use-sortable-drag";

// A ordem da lista reordenável: a dos dados ou, enquanto eles não mudam, a que
// a pessoa deixou; o mover pelo teclado (pegar, andar, soltar, cancelar) e o
// arrasto pela alça, no motor de arrasto do kit (o mesmo do `Kanban`).
// Interno da peça.

/** O que o `onReorder` recebe: o item, de onde saiu, onde ficou e a lista na ordem nova. */
export interface ListReorderChange<R> {
  item: R;
  /** A posição de antes, de 0. */
  from: number;
  /** A posição nova, de 0. */
  to: number;
  /** Todos os itens, na ordem nova: é o que o app grava. */
  items: R[];
}

/** Onde o item pego está agora: a posição (de 1) e o total, para o anúncio. */
export interface ListReorderPosition {
  position: number;
  total: number;
}

/** As teclas que movem o item pego. */
export type ListReorderStep = "up" | "down" | "first" | "last";

/** O que a `List` entrega a cada linha reordenável, pelo contexto da linha. */
export interface ListRowReorder {
  /** Os atributos do `li`: o id do arrasto e os estados (`data-dragging`, `data-grabbed`, `data-drop`). */
  itemAttrs: Record<`data-${string}`, string | undefined>;
  grabbed: boolean;
  /** Pega o item ou, se já está pego, solta no lugar novo. */
  toggle: () => { grabbed: boolean } & ListReorderPosition;
  /** Anda com o item pego; `undefined` quando não há para onde ir. */
  move: (step: ListReorderStep) => ListReorderPosition | undefined;
  /** Desfaz o movimento do item pego. */
  cancel: () => void;
  onHandlePointerDown: (event: PointerEvent<HTMLElement>) => void;
}

interface ReorderOptions<R> {
  /** O primeiro número da lista `ordered` (vai ao `render`, que dá o id sem `getItemId`). */
  start: number;
  layout: ListLayout;
  reorderable: boolean;
  onReorder: ((change: ListReorderChange<R>) => void) | undefined;
}

const ITEM_ATTR = "data-list-reorder-id";
const HANDLE = "[data-slot=list-item-handle]";

const LIST_DOM: SortableDom = {
  item: ITEM_ATTR,
  handle: HANDLE,
  ghost: "data-list-ghost",
  handleOnly: true,
  // O carimbo e a grade do item seguem a largura da lista (variantes de contêiner).
  ghostContainer: true,
};

const NO_IDS: string[] = [];

/** A ordem com o item na posição `to` (de 0, presa ao tamanho); a mesma lista quando nada muda. */
export function moveId(order: readonly string[], id: string, to: number): readonly string[] {
  const from = order.indexOf(id);
  if (from === -1) return order;
  const rest = order.filter((each) => each !== id);
  const index = Math.max(0, Math.min(to, rest.length));
  if (index === from) return order;
  return [...rest.slice(0, index), id, ...rest.slice(index)];
}

function targetIndex(step: ListReorderStep, at: number, last: number): number {
  if (step === "up") return at - 1;
  if (step === "down") return at + 1;
  return step === "first" ? 0 : last;
}

// Onde o fio de soltar aparece: antes do item que ficará logo abaixo ou,
// soltando no fim, depois do último.
function dropMark(
  order: readonly string[],
  draggingId: string | undefined,
  index: number | undefined,
  id: string,
): "before" | "after" | undefined {
  if (draggingId === undefined || index === undefined || id === draggingId) return undefined;
  const rest = order.filter((each) => each !== draggingId);
  if (rest[index] === id) return "before";
  return index >= rest.length && rest.at(-1) === id ? "after" : undefined;
}

// O id de cada item, na ordem dos dados: o `getItemId` ou, sem ele, o `id` do `render`.
function itemIds<R>(props: ListProps<R>, start: number, layout: ListLayout): string[] {
  const { items, getItemId, render } = props;
  return items.map(
    (item, index) =>
      getItemId?.(item) ??
      render?.(item, { index, position: start + index, layout }).id ??
      String(index),
  );
}

// A lista reordena? Só nas linhas e com tudo carregado; fora disso, avisa em dev.
function canReorder<R>(props: ListProps<R>, reorderable: boolean, layout: ListLayout): boolean {
  if (!reorderable) return false;
  if (layout === "grid") {
    warnOnce(
      'List: `reorderable` só vale nas linhas (`layout="simple"` ou `"media"`); na grade ele é ignorado.',
    );
    return false;
  }
  if (props.onEndReached !== undefined || props.onStartReached !== undefined) {
    warnOnce(
      "List: `reorderable` com rolagem infinita é ignorado: a ordem só faz sentido com a lista inteira carregada. Tire `onEndReached`/`onStartReached` ou `reorderable`.",
    );
    return false;
  }
  return true;
}

interface Grab {
  id: string;
  signature: string;
  order: readonly string[];
}

export function useListReorder<R>(props: ListProps<R>, options: ReorderOptions<R>) {
  const { items, ref } = props;
  const { start, layout, reorderable, onReorder } = options;
  const enabled = canReorder(props, reorderable, layout);
  const rootRef = useRef<HTMLDivElement | null>(null);
  const setRoot = useCallback(
    (node: HTMLDivElement | null) => {
      rootRef.current = node;
      assignRef(ref, node);
    },
    [ref],
  );
  // Os ids saem de novo a cada render: o `render` do app costuma ser uma função nova.
  const ids = enabled ? itemIds(props, start, layout) : NO_IDS;
  const signature = ids.join("\u0001");
  const byId = useMemo(() => {
    const idList = signature === "" ? NO_IDS : signature.split("\u0001");
    return new Map(idList.map((id, index) => [id, items[index] as R]));
  }, [signature, items]);

  // A ordem que a pessoa deixou vale até os dados mudarem.
  const [moved, setMoved] = useState<{ signature: string; order: readonly string[] } | null>(null);
  const committed = moved && moved.signature === signature ? moved.order : ids;
  const [grabState, setGrab] = useState<Grab | null>(null);
  // Os dados mudaram com o item pego: o movimento provisório não vale mais.
  const grab = grabState && grabState.signature === signature ? grabState : null;
  const order = grab ? grab.order : committed;

  const commit = (id: string, to: number) => {
    const from = committed.indexOf(id);
    const next = moveId(committed, id, to);
    const item = byId.get(id);
    if (from === -1 || next === committed || item === undefined) return;
    setMoved({ signature, order: next });
    onReorder?.({
      item,
      from,
      to: next.indexOf(id),
      items: next.map((each) => byId.get(each) as R),
    });
  };

  const drag = useSortableDrag({
    rootRef,
    enabled,
    dom: LIST_DOM,
    canDrop: () => true,
    onDrop: (id, place) => commit(id, place.index),
  });

  // A linha que anda é a mesma no DOM, mas o foco volta à alça depois do desenho.
  const pendingFocus = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = pendingFocus.current;
    if (id === null) return;
    pendingFocus.current = null;
    // O id é do app e pode ter qualquer caractere: compara o atributo, sem seletor montado.
    const rows = rootRef.current?.querySelectorAll<HTMLElement>(`[${ITEM_ATTR}]`) ?? [];
    const row = [...rows].find((each) => each.getAttribute(ITEM_ATTR) === id);
    row?.querySelector<HTMLElement>(HANDLE)?.focus();
  });

  const rowOf = (id: string): ListRowReorder | undefined => {
    if (!enabled) return undefined;
    const grabbed = grab?.id === id;
    const where = (at: readonly string[]): ListReorderPosition => ({
      position: at.indexOf(id) + 1,
      total: at.length,
    });
    return {
      itemAttrs: {
        [ITEM_ATTR]: id,
        "data-dragging": drag.draggingId === id ? "" : undefined,
        "data-grabbed": grabbed ? "" : undefined,
        "data-drop": dropMark(order, drag.draggingId, drag.over?.index, id),
      },
      grabbed,
      toggle: () => {
        if (grab && grabbed) {
          setGrab(null);
          commit(id, grab.order.indexOf(id));
          pendingFocus.current = id;
          return { grabbed: false, ...where(grab.order) };
        }
        setGrab({ id, signature, order: committed });
        return { grabbed: true, ...where(committed) };
      },
      move: (step) => {
        if (!grab || !grabbed) return undefined;
        const at = grab.order.indexOf(id);
        const next = moveId(grab.order, id, targetIndex(step, at, grab.order.length - 1));
        if (next === grab.order) return undefined;
        setGrab({ ...grab, order: next });
        pendingFocus.current = id;
        return where(next);
      },
      cancel: () => {
        if (grabbed) setGrab(null);
      },
      onHandlePointerDown: (event) => drag.onItemPointerDown(event, id),
    };
  };

  /** Os itens na ordem em vigor (a dos dados, sem `enabled`). */
  const ordered = enabled
    ? order.flatMap((id) => {
        const item = byId.get(id);
        return item === undefined ? [] : [item];
      })
    : items;
  return {
    /** O que vai na raiz da lista: a `ref` (com a do app) e o estado. */
    root: { ref: setRoot, "data-reorderable": enabled ? "" : undefined },
    ordered,
    /** A linha reordenável na posição dada da ordem em vigor. */
    rowAt: (index: number) => rowOf(order[index] ?? ""),
  };
}
