import { useCallback, useEffect, useRef, useState, type PointerEvent, type RefObject } from "react";

// O arrasto de um item pelo ponteiro, para as peças que reordenam (o cartão do
// `Kanban`, a linha da `List`): a cópia que segue o dedo, o lugar onde o item
// cairia e a rolagem junto das bordas. Interno. O motor de gesto público do kit
// (`useSwipeGesture`) decide um sentido só; aqui o item anda nos dois eixos.

/** Um lugar de soltar: o grupo (a coluna; `""` quando a raiz é o único) e a posição nele, de 0. */
export interface SortablePlace {
  group: string;
  index: number;
}

/** Como achar os itens, os grupos e a alça no DOM da peça. */
export interface SortableDom {
  /** O atributo que traz o id do item (`data-kanban-id`). */
  item: string;
  /** O atributo que traz o id do grupo. Sem ele, a raiz é o único grupo. */
  group?: string;
  /** O seletor da alça de arrasto, dentro do item. */
  handle: string;
  /** O seletor da área que rola dentro do grupo. Sem ele, rola o ancestral que rola. */
  groupBody?: string;
  /** O atributo que marca a cópia que segue o ponteiro. */
  ghost: string;
  /** Só a alça arrasta, com qualquer ponteiro. Sem isso, só o toque exige a alça. */
  handleOnly?: boolean;
  /** A cópia vai dentro de um contêiner de breakpoint da largura do item. */
  ghostContainer?: boolean;
}

interface SortableDragOptions {
  rootRef: RefObject<HTMLElement | null>;
  enabled: boolean;
  dom: SortableDom;
  /** O grupo aceita o item? */
  canDrop: (group: string, id: string) => boolean;
  /** O item foi solto num lugar válido. */
  onDrop: (id: string, place: SortablePlace) => void;
}

// Quanto o ponteiro anda (px) antes de o clique virar arrasto.
const DRAG_SLOP = 6;
// Faixa (px) junto das bordas onde a área rola sozinha.
const EDGE = 56;
// Passo máximo (px por quadro) da rolagem junto das bordas.
const SCROLL_SPEED = 14;
// Fora da raiz por mais que isto (px), o item não tem destino.
const OUTSIDE = 96;

// Controles de dentro do item: o clique é deles, não começa arrasto.
const INTERACTIVE = "a, button, input, select, textarea, [role=button], [contenteditable=true]";

interface Session {
  id: string;
  item: HTMLElement;
  pointerId: number;
  startX: number;
  startY: number;
  x: number;
  y: number;
  ghost: HTMLElement | null;
  /** O que sai do `body` no fim: a cópia ou o contêiner dela. */
  ghostRoot: HTMLElement | null;
  frame: number;
  restore: (() => void) | null;
}

function samePlace(a: SortablePlace | null, b: SortablePlace | null): boolean {
  return a === b || (a !== null && b !== null && a.group === b.group && a.index === b.index);
}

// A cópia do item que segue o ponteiro, fora de qualquer área que corta.
function createGhost(item: HTMLElement, dom: SortableDom): [ghost: HTMLElement, root: HTMLElement] {
  const box = item.getBoundingClientRect();
  const ghost = item.cloneNode(true) as HTMLElement;
  ghost.removeAttribute("id");
  ghost.removeAttribute(dom.item);
  ghost.removeAttribute("tabindex");
  ghost.setAttribute("aria-hidden", "true");
  ghost.setAttribute(dom.ghost, "");
  const fixed = {
    position: "fixed",
    left: `${box.left}px`,
    top: `${box.top}px`,
    width: `${box.width}px`,
    height: `${box.height}px`,
    margin: "0",
    pointerEvents: "none",
    zIndex: "2147483000",
  };
  const look = { boxShadow: "var(--shadow-lg)", cursor: "grabbing", listStyle: "none" };
  if (!dom.ghostContainer) {
    Object.assign(ghost.style, fixed, look);
    document.body.appendChild(ghost);
    return [ghost, ghost];
  }
  // As variantes de contêiner do item seguem valendo: o contêiner tem a largura dele.
  const root = document.createElement("div");
  root.setAttribute("aria-hidden", "true");
  Object.assign(root.style, fixed, { containerType: "inline-size" });
  Object.assign(ghost.style, look, { margin: "0", width: "100%", height: "100%" });
  root.appendChild(ghost);
  document.body.appendChild(root);
  return [root, root];
}

// O passo da rolagem junto da borda: cresce quanto mais perto dela.
function edgeStep(position: number, start: number, end: number): number {
  if (position < start + EDGE) return -SCROLL_SPEED * Math.min(1, (start + EDGE - position) / EDGE);
  if (position > end - EDGE) return SCROLL_SPEED * Math.min(1, (position - (end - EDGE)) / EDGE);
  return 0;
}

// O grupo mais próximo do ponteiro na horizontal; sem grupos, a raiz.
function groupAt(root: HTMLElement, x: number, dom: SortableDom): [HTMLElement, string] | null {
  if (dom.group === undefined) return [root, ""];
  let best: HTMLElement | null = null;
  let bestDistance = Infinity;
  for (const group of root.querySelectorAll<HTMLElement>(`[${dom.group}]`)) {
    const box = group.getBoundingClientRect();
    const distance = x < box.left ? box.left - x : x > box.right ? x - box.right : 0;
    if (distance < bestDistance) {
      best = group;
      bestDistance = distance;
    }
  }
  const id = best?.getAttribute(dom.group);
  return best && id !== null && id !== undefined ? [best, id] : null;
}

// O lugar onde o item cairia com o ponteiro em (x, y): o grupo mais próximo
// e, nele, a posição entre os itens pelo meio de cada um.
function placeAt(
  root: HTMLElement,
  x: number,
  y: number,
  id: string,
  dom: SortableDom,
): SortablePlace | null {
  const bounds = root.getBoundingClientRect();
  if (
    x < bounds.left - OUTSIDE ||
    x > bounds.right + OUTSIDE ||
    y < bounds.top - OUTSIDE ||
    y > bounds.bottom + OUTSIDE
  ) {
    return null;
  }
  const found = groupAt(root, x, dom);
  if (!found) return null;
  const [group, groupId] = found;
  let index = 0;
  for (const item of group.querySelectorAll<HTMLElement>(`[${dom.item}]`)) {
    if (item.getAttribute(dom.item) === id) continue;
    const box = item.getBoundingClientRect();
    if (y > box.top + box.height / 2) index += 1;
  }
  return { group: groupId, index };
}

// O ancestral que rola na vertical; sem nenhum, o documento.
function scrollParentOf(element: HTMLElement): HTMLElement | null {
  for (let node = element.parentElement; node; node = node.parentElement) {
    const { overflowY } = getComputedStyle(node);
    if ((overflowY === "auto" || overflowY === "scroll") && node.scrollHeight > node.clientHeight) {
      return node;
    }
  }
  return document.scrollingElement as HTMLElement | null;
}

// A área que rola para cima e para baixo: a do grupo sob o ponteiro ou, sem
// ela, o ancestral que rola.
function verticalScroller(
  root: HTMLElement,
  group: string | undefined,
  dom: SortableDom,
): HTMLElement | null {
  if (dom.group === undefined || dom.groupBody === undefined) return scrollParentOf(root);
  if (group === undefined) return null;
  const attribute = dom.group;
  return (
    [...root.querySelectorAll<HTMLElement>(`[${attribute}]`)]
      .find((each) => each.getAttribute(attribute) === group)
      ?.querySelector<HTMLElement>(dom.groupBody) ?? null
  );
}

// Rola a raiz (de lado) e a área do grupo sob o ponteiro (para cima e para baixo).
function scrollNearEdges(
  root: HTMLElement,
  x: number,
  y: number,
  group: string | undefined,
  dom: SortableDom,
) {
  const bounds = root.getBoundingClientRect();
  const dx = edgeStep(x, bounds.left, bounds.right);
  if (dx !== 0) root.scrollLeft += dx;
  const body = verticalScroller(root, group, dom);
  if (!body) return;
  // O documento rola pela janela: as bordas são as da tela.
  const page = body === document.scrollingElement;
  const box = page ? { top: 0, bottom: window.innerHeight } : body.getBoundingClientRect();
  const dy = edgeStep(y, box.top, box.bottom);
  if (dy !== 0) body.scrollTop += dy;
}

export function useSortableDrag({ rootRef, enabled, dom, canDrop, onDrop }: SortableDragOptions) {
  const [draggingId, setDraggingId] = useState<string | undefined>(undefined);
  const [over, setOver] = useState<SortablePlace | null>(null);
  const session = useRef<Session | null>(null);
  const overRef = useRef<SortablePlace | null>(null);
  // As funções do render mais recente, lidas pelos ouvintes do documento.
  const latest = useRef({ canDrop, onDrop, dom });
  useEffect(() => {
    latest.current = { canDrop, onDrop, dom };
  });

  const finish = useCallback((drop: boolean) => {
    const current = session.current;
    if (!current) return;
    session.current = null;
    cancelAnimationFrame(current.frame);
    current.restore?.();
    const started = current.ghost !== null;
    current.ghostRoot?.remove();
    const place = overRef.current;
    overRef.current = null;
    setOver(null);
    setDraggingId(undefined);
    if (!started) return;
    // O clique que o navegador dispara ao soltar não abre o item.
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
    const found = placeAt(root, current.x, current.y, current.id, latest.current.dom);
    const place = found && latest.current.canDrop(found.group, current.id) ? found : null;
    if (!samePlace(place, overRef.current)) {
      overRef.current = place;
      setOver(place);
    }
    scrollNearEdges(root, current.x, current.y, place?.group, latest.current.dom);
    current.frame = requestAnimationFrame(update);
  }, [rootRef]);

  const start = useCallback(
    (current: Session) => {
      [current.ghost, current.ghostRoot] = createGhost(current.item, latest.current.dom);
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

  /** No `onPointerDown` do item ou da alça dele: guarda o começo de um possível arrasto. */
  const onItemPointerDown = useCallback(
    (event: PointerEvent<HTMLElement>, id: string) => {
      if (!enabled || event.button !== 0 || session.current) return;
      const { dom: current } = latest.current;
      const target = event.target as HTMLElement;
      const onHandle = target.closest(current.handle) !== null;
      // No toque, só a alça arrasta: o resto do item rola a área em volta.
      if ((current.handleOnly || event.pointerType === "touch") && !onHandle) return;
      if (!onHandle && target.closest(INTERACTIVE)) return;
      const item = event.currentTarget.closest<HTMLElement>(`[${current.item}]`);
      if (!item) return;
      session.current = {
        id,
        item,
        pointerId: event.pointerId,
        startX: event.clientX,
        startY: event.clientY,
        x: event.clientX,
        y: event.clientY,
        ghost: null,
        ghostRoot: null,
        frame: 0,
        restore: null,
      };
    },
    [enabled],
  );

  return { draggingId, over, onItemPointerDown };
}
