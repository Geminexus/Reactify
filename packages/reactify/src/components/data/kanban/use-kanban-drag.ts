import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";

import type { KanbanPlace } from "./kanban-model";

// O arrasto do cartão pelo ponteiro: a cópia que segue o dedo, o lugar onde
// ele cairia e a rolagem do quadro e da coluna junto das bordas. Interno da
// peça. O motor de gesto público do kit (`useSwipeGesture`) decide um sentido
// só; aqui o cartão anda nos dois eixos.

interface DragOptions {
  rootRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  /** A coluna aceita o cartão? */
  canDrop: (columnId: string, cardId: string) => boolean;
  /** O cartão foi solto num lugar válido. */
  onDrop: (cardId: string, place: KanbanPlace) => void;
}

// Quanto o ponteiro anda (px) antes de o clique virar arrasto.
const DRAG_SLOP = 6;
// Faixa (px) junto das bordas onde o quadro e a coluna rolam sozinhos.
const EDGE = 56;
// Passo máximo (px por quadro) da rolagem junto das bordas.
const SCROLL_SPEED = 14;
// Fora do quadro por mais que isto (px), o cartão não tem destino.
const OUTSIDE = 96;

// Controles de dentro do cartão: o clique é deles, não começa arrasto.
const INTERACTIVE = "a, button, input, select, textarea, [role=button], [contenteditable=true]";

interface Session {
  id: string;
  card: HTMLElement;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  ghost: HTMLElement | null;
  frame: number;
  restore: (() => void) | null;
}

function samePlace(a: KanbanPlace | null, b: KanbanPlace | null): boolean {
  return a === b || (a !== null && b !== null && a.column === b.column && a.index === b.index);
}

// A cópia do cartão que segue o ponteiro, fora de qualquer área que corta.
function createGhost(card: HTMLElement): HTMLElement {
  const box = card.getBoundingClientRect();
  const ghost = card.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.removeAttribute("data-kanban-id");
  ghost.removeAttribute("tabindex");
  ghost.setAttribute("aria-hidden", "true");
  ghost.setAttribute("data-kanban-ghost", "");
  Object.assign(ghost.style, {
    position: "fixed",
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    margin: "0",
    pointerEvents: "none",
    zIndex: "2147483000",
    boxShadow: "var(--shadow-lg)",
    cursor: "grabbing",
    listStyle: "none",
  });
  document.body.appendChild(ghost);
  return ghost;
}

// O passo da rolagem junto da borda: cresce quanto mais perto dela.
function edgeStep(position: number, start: number, end: number): number {
  if (position < start + EDGE) return -SCROLL_SPEED * Math.min(1, (start + EDGE - position) / EDGE);
  if (position > end - EDGE) return SCROLL_SPEED * Math.min(1, (position - (end - EDGE)) / EDGE);
  return 0;
}

// O lugar onde o cartão cairia com o ponteiro em (x, y): a coluna mais
// próxima na horizontal e, nela, a posição entre os cartões pelo meio de cada um.
function placeAt(root: HTMLElement, x: number, y: number, cardId: string): KanbanPlace | null {
  const bounds = root.getBoundingClientRect();
  if (
    x < bounds.left - OUTSIDE ||
    x > bounds.right + OUTSIDE ||
    y < bounds.top - OUTSIDE ||
    y > bounds.bottom + OUTSIDE
  ) {
    return null;
  }
  let best: HTMLElement | null = null;
  let bestDistance = Infinity;
  for (const column of root.querySelectorAll<HTMLElement>("[data-kanban-column]")) {
    const box = column.getBoundingClientRect();
    const distance = x < box.left ? box.left - x : x > box.right ? x - box.right : 0;
    if (distance < bestDistance) {
      best = column;
      bestDistance = distance;
    }
  }
  const columnId = best?.dataset.kanbanColumn;
  if (!best || columnId === undefined) return null;
  let index = 0;
  for (const card of best.querySelectorAll<HTMLElement>("[data-kanban-id]")) {
    if (card.dataset.kanbanId === cardId) continue;
    const box = card.getBoundingClientRect();
    if (y > box.top + box.height / 2) index += 1;
  }
  return { column: columnId, index };
}

// Rola o quadro (de lado) e a coluna sob o ponteiro (para cima e para baixo).
function scrollNearEdges(root: HTMLElement, x: number, y: number, column: string | undefined) {
  const bounds = root.getBoundingClientRect();
  const dx = edgeStep(x, bounds.left, bounds.right);
  if (dx !== 0) root.scrollLeft += dx;
  if (column === undefined) return;
  const body = [...root.querySelectorAll<HTMLElement>("[data-kanban-column]")]
    .find((each) => each.dataset.kanbanColumn === column)
    ?.querySelector<HTMLElement>("[data-slot=kanban-column-body]");
  if (!body) return;
  const box = body.getBoundingClientRect();
  const dy = edgeStep(y, box.top, box.bottom);
  if (dy !== 0) body.scrollTop += dy;
}

export function useKanbanDrag({ rootRef, enabled, canDrop, onDrop }: DragOptions) {
  const [draggingId, setDraggingId] = useState<string | undefined>(undefined);
  const [over, setOver] = useState<KanbanPlace | null>(null);
  const session = useRef<Session | null>(null);
  const overRef = useRef<KanbanPlace | null>(null);
  // As funções do render mais recente, lidas pelos ouvintes do documento.
  const latest = useRef({ canDrop, onDrop });
  useEffect(() => {
    latest.current = { canDrop, onDrop };
  });

  const finish = useCallback((drop: boolean) => {
    const current = session.current;
    if (!current) return;
    session.current = null;
    cancelAnimationFrame(current.frame);
    current.restore?.();
    const started = current.ghost !== null;
    current.ghost?.remove();
    const place = overRef.current;
    overRef.current = null;
    setOver(null);
    setDraggingId(undefined);
    if (!started) return;
    // O clique que o navegador dispara ao soltar não abre o cartão.
    const swallow = (event: Event) => {
      event.stopPropagation();
      event.preventDefault();
    };
    window.addEventListener("click", swallow, { capture: true, once: true });
    setTimeout(() => window.removeEventListener("click", swallow, { capture: true }), 0);
    if (drop && place) latest.current.onDrop(current.id, place);
  }, []);

  const update = useCallback(() => {
    const current = session.current;
    const root = rootRef.current;
    if (!current || !current.ghost || !root) return;
    current.ghost.style.transform = `translate(${current.x - current.startX}px, ${current.y - current.startY}px)`;
    const found = placeAt(root, current.x, current.y, current.id);
    const place = found && latest.current.canDrop(found.column, current.id) ? found : null;
    if (!samePlace(place, overRef.current)) {
      overRef.current = place;
      setOver(place);
    }
    scrollNearEdges(root, current.x, current.y, place?.column);
    current.frame = requestAnimationFrame(update);
  }, [rootRef]);

  const start = useCallback(
    (current: Session) => {
      current.ghost = createGhost(current.card);
      const { cursor, userSelect } = document.body.style;
      // Durante o arrasto, o cursor e a seleção de texto valem para a página inteira.
      document.body.style.cursor = "grabbing";
      document.body.style.userSelect = "none";
      // A rolagem junto da borda anda quadro a quadro: sem a suave nem o encaixe,
      // que a segurariam no lugar.
      const root = rootRef.current;
      const scroll = root
        ? { behavior: root.style.scrollBehavior, snap: root.style.scrollSnapType }
        : null;
      if (root) {
        root.style.scrollBehavior = "auto";
        root.style.scrollSnapType = "none";
      }
      current.restore = () => {
        document.body.style.cursor = cursor;
        document.body.style.userSelect = userSelect;
        if (root && scroll) {
          root.style.scrollBehavior = scroll.behavior;
          root.style.scrollSnapType = scroll.snap;
        }
      };
      setDraggingId(current.id);
      current.frame = requestAnimationFrame(update);
    },
    [rootRef, update],
  );

  useEffect(() => {
    if (!enabled) return;
    const onMove = (event: globalThis.PointerEvent) => {
      const current = session.current;
      if (!current || event.pointerId !== current.pointerId) return;
      current.x = event.clientX;
      current.y = event.clientY;
      if (current.ghost) {
        event.preventDefault();
        return;
      }
      const distance = Math.hypot(current.x - current.startX, current.y - current.startY);
      if (distance >= DRAG_SLOP) start(current);
    };
    const onUp = (event: globalThis.PointerEvent) => {
      if (session.current?.pointerId === event.pointerId) finish(event.type === "pointerup");
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key !== "Escape" || !session.current?.ghost) return;
      // O Esc é do arrasto: não fecha o diálogo em volta.
      event.stopPropagation();
      finish(false);
    };
    document.addEventListener("pointermove", onMove);
    document.addEventListener("pointerup", onUp);
    document.addEventListener("pointercancel", onUp);
    document.addEventListener("keydown", onKey, true);
    return () => {
      document.removeEventListener("pointermove", onMove);
      document.removeEventListener("pointerup", onUp);
      document.removeEventListener("pointercancel", onUp);
      document.removeEventListener("keydown", onKey, true);
      finish(false);
    };
  }, [enabled, finish, start]);

  const onCardPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>, id: string) => {
      if (!enabled || event.button !== 0 || session.current) return;
      const target = event.target as HTMLElement;
      const onHandle = target.closest("[data-slot=kanban-card-handle]") !== null;
      // No toque, só a alça arrasta: o resto do cartão rola a coluna e o quadro.
      if (event.pointerType === "touch" && !onHandle) return;
      if (!onHandle && target.closest(INTERACTIVE)) return;
      session.current = {
        id,
        card: event.currentTarget,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        x: event.clientX,
        y: event.clientY,
        ghost: null,
        frame: 0,
        restore: null,
      };
    },
    [enabled],
  );

  return { draggingId, over, onCardPointerDown };
}
