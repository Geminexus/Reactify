import type { KeyboardEvent, RefObject } from "react";

import { useAnnounce } from "../../../lib/announcer";
import { useKit } from "../../../lib/kit-provider";
import type { KanbanAccessors } from "./kanban";
import {
  moveCard,
  neighborColumn,
  placeOf,
  type KanbanLayout,
  type KanbanPlace,
} from "./kanban-model";

// O teclado do quadro: o foco entre os cartões e o mover (pegar, andar,
// soltar, cancelar). Interno da peça.

/** O cartão pego pelo teclado: o quadro provisório vale até soltar ou cancelar. */
export interface KanbanGrab {
  id: string;
  /** A assinatura dos dados na hora de pegar: se eles mudam, o movimento não vale mais. */
  signature: string;
  layout: KanbanLayout;
}

/** O nome do cartão, o da coluna, a posição (de 1) e o total da coluna, para o anúncio. */
export type CardDescription = [card: string, column: string, position: number, total: number];

interface KeysOptions<T> {
  rootRef: RefObject<HTMLElement | null>;
  columnIds: readonly string[];
  /** O quadro à vista (o provisório, com um cartão pego). */
  layout: KanbanLayout;
  signature: string;
  grab: KanbanGrab | null;
  setGrab: (grab: KanbanGrab | null) => void;
  readonly: boolean;
  itemsById: ReadonlyMap<string, T>;
  read: KanbanAccessors<T>;
  accepts: (columnId: string, cardId: string) => boolean;
  commit: (id: string, to: KanbanPlace) => boolean;
  cancel: (grab: KanbanGrab) => void;
  describe: (id: string, at: KanbanLayout) => CardDescription;
  focusCard: (id: string) => void;
  onItemClick: ((item: T) => void) | undefined;
}

// O cartão que tem o foco: só conta a tecla dada no próprio cartão, não num
// botão ou link de dentro dele.
function cardIdOf(target: EventTarget): string | undefined {
  return target instanceof HTMLElement ? target.dataset.kanbanId : undefined;
}

/** Acha o cartão no quadro pelo id. */
export function findCard(root: HTMLElement | null, id: string): HTMLElement | undefined {
  // O id é do app e pode ter qualquer caractere: compara o atributo, sem seletor montado.
  const cards = root?.querySelectorAll<HTMLElement>("[data-kanban-id]") ?? [];
  return [...cards].find((card) => card.dataset.kanbanId === id);
}

const isMoveKey = (key: string) => key.startsWith("Arrow") || key === "Home" || key === "End";

export function useKanbanKeys<T>(options: KeysOptions<T>) {
  const { rootRef, columnIds, layout, signature, grab, setGrab, readonly, itemsById, read } =
    options;
  const { accepts, commit, cancel, describe, focusCard, onItemClick } = options;
  const { messages } = useKit();
  const announce = useAnnounce();

  const step = (id: string, place: KanbanPlace, key: string): KanbanPlace | undefined => {
    const size = layout.get(place.column)?.length ?? 0;
    // Com o cartão pego, as posições contam com ele; sem ele, é só o foco que anda.
    const last = size - 1;
    if (key === "ArrowUp")
      return place.index > 0 ? { ...place, index: place.index - 1 } : undefined;
    if (key === "ArrowDown") {
      return place.index < last ? { ...place, index: place.index + 1 } : undefined;
    }
    if (key === "Home") return { ...place, index: 0 };
    if (key === "End") return { ...place, index: Math.max(last, 0) };
    if (key !== "ArrowLeft" && key !== "ArrowRight") return undefined;
    const rtl = rootRef.current ? getComputedStyle(rootRef.current).direction === "rtl" : false;
    const direction = (key === "ArrowRight") !== rtl ? 1 : -1;
    const column = neighborColumn(columnIds, place.column, direction, (candidate) =>
      // Pego: a coluna precisa aceitar o cartão. Solto: precisa ter cartão para focar.
      grab ? accepts(candidate, id) : (layout.get(candidate)?.length ?? 0) > 0,
    );
    if (column === undefined) return undefined;
    const length = layout.get(column)?.length ?? 0;
    return { column, index: Math.min(place.index, grab ? length : Math.max(length - 1, 0)) };
  };

  const onGrabbedKey = (event: KeyboardEvent<HTMLElement>, current: KanbanGrab) => {
    const place = placeOf(current.layout, current.id);
    if (!place) return;
    if (event.key === " " || event.key === "Enter") {
      event.preventDefault();
      setGrab(null);
      commit(current.id, place);
      announce(messages.kanbanDropped(...describe(current.id, current.layout)));
      return;
    }
    if (event.key === "Escape") {
      event.preventDefault();
      // O Esc é do movimento: não fecha o diálogo em volta.
      event.stopPropagation();
      cancel(current);
      focusCard(current.id);
      return;
    }
    const to = step(current.id, place, event.key);
    if (isMoveKey(event.key)) event.preventDefault();
    if (!to) return;
    const next = moveCard(current.layout, current.id, to);
    if (next === current.layout) return;
    setGrab({ ...current, layout: next });
    focusCard(current.id);
    announce(messages.kanbanMoved(...describe(current.id, next)));
  };

  const onIdleKey = (event: KeyboardEvent<HTMLElement>, id: string) => {
    const place = placeOf(layout, id);
    const item = itemsById.get(id);
    if (!place || item === undefined) return;
    const disabled = Boolean(read.disabled(item));
    if (event.key === " ") {
      event.preventDefault();
      if (readonly || disabled) return;
      setGrab({ id, signature, layout });
      announce(messages.kanbanGrabbed(...describe(id, layout)));
      return;
    }
    if (event.key === "Enter") {
      if (disabled) return;
      const link = findCard(rootRef.current, id)?.querySelector<HTMLElement>(
        "a[data-slot=kanban-card-label]",
      );
      if (link) link.click();
      else onItemClick?.(item);
      return;
    }
    const to = step(id, place, event.key);
    if (isMoveKey(event.key)) event.preventDefault();
    const targetId = to && layout.get(to.column)?.[to.index];
    if (targetId !== undefined) focusCard(targetId);
  };

  return (event: KeyboardEvent<HTMLElement>) => {
    if (event.defaultPrevented || event.altKey || event.ctrlKey || event.metaKey) return;
    const id = cardIdOf(event.target);
    if (id === undefined) return;
    if (grab && grab.id === id) onGrabbedKey(event, grab);
    else if (!grab) onIdleKey(event, id);
  };
}
