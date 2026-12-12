// Interno (fora do `src/index.ts`): a alça do sheet do `Dialog`.
import { useRef, type MouseEvent, type PointerEvent } from "react";

import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";

/** Distância (px) a partir da qual mexer a alça conta como arrasto, e não toque. */
const HANDLE_DRAG_THRESHOLD = 24;

/** Movimento (px) que ainda conta como toque na alça; além dele, é arrasto. */
const HANDLE_TAP_SLOP = 8;

interface SheetHandleProps {
  maximized: boolean;
  onToggle: () => void;
  onMaximize: () => void;
  onRestore: () => void;
  onDismiss: () => void;
  /** Avisa quando a subida pela alça começa (`true`) e quando termina (`false`). */
  onExpandingChange?: (expanding: boolean) => void;
  /** Classes extras na alça (`classNames.handle` do Dialog). */
  className?: string;
}

/** Arrasto em curso na alça. */
interface HandleDrag {
  startY: number;
  /** Altura do popup no início, de onde a altura ao vivo parte. */
  startHeight: number;
  /** A alça cuida das duas direções (maximizado ou mouse); senão, só da subida. */
  ownsBoth: boolean;
  popup: HTMLElement | null;
}

/** Escreve (ou limpa, com `null`) a altura ao vivo do popup durante o arrasto. */
function setLiveHeight(popup: HTMLElement | null, height: number | null) {
  if (!popup) return;
  if (height === null) {
    delete popup.dataset.sheetDragging;
    popup.style.removeProperty("--drawer-content-height");
    popup.style.removeProperty("--drawer-content-max-height");
    return;
  }
  // Estilo direto no elemento: a altura acompanha o ponteiro a cada quadro sem
  // passar por render. O `data-sheet-dragging` tira a transição enquanto isso.
  popup.dataset.sheetDragging = "";
  popup.style.setProperty("--drawer-content-height", `${height}px`);
  popup.style.setProperty("--drawer-content-max-height", "100dvh");
}

/**
 * Alça do sheet. É um botão de verdade (o equivalente do gesto): tocar,
 * Enter ou Espaço alternam maximizar, e o `aria-expanded` diz o estado.
 *
 * O sheet segue o dedo nas duas direções:
 * - **Subir**, no compacto, é da alça: a altura cresce com o ponteiro, e
 *   soltar além do limiar maximiza (aquém, volta).
 * - **Descer**, no compacto e no toque, é do arrasto do próprio Drawer (o mesmo
 *   do corpo do sheet), que fecha.
 * - **Maximizado**, a alça cuida das duas: descer encolhe com o ponteiro e,
 *   além do limiar, volta ao compacto, sem fechar.
 * - **Mouse:** o Drawer não arrasta por botão, então a alça cuida das duas;
 *   descer no compacto fecha ao soltar.
 */
export function SheetHandle({
  maximized,
  onToggle,
  onMaximize,
  onRestore,
  onDismiss,
  onExpandingChange,
  className,
}: SheetHandleProps) {
  const { messages } = useKit();
  const drag = useRef<HandleDrag | null>(null);
  const dragged = useRef(false);
  // A subida em curso (compacto, passada a folga de toque): avisada só na
  // troca, nunca a cada quadro do ponteiro.
  const expanding = useRef(false);
  const setExpanding = (next: boolean) => {
    if (expanding.current === next) return;
    expanding.current = next;
    onExpandingChange?.(next);
  };

  const handlePointerDown = (event: PointerEvent<HTMLButtonElement>) => {
    // O popup do sheet pelo eixo do gesto, que o primitivo sempre marca: o
    // `data-slot` dele é o da peça (`dialog`, ou o de quem o repassa).
    const popup = event.currentTarget.closest<HTMLElement>("[data-swipe-axis]");
    const ownsBoth = maximized || event.pointerType === "mouse";
    // Sem propagar, o arrasto do Drawer não começa; no compacto com toque,
    // ele começa e fica com a descida.
    if (ownsBoth) event.stopPropagation();
    drag.current = {
      startY: event.clientY,
      startHeight: popup?.offsetHeight ?? 0,
      ownsBoth,
      popup,
    };
    dragged.current = false;
    // Captura: o soltar chega à alça mesmo com o dedo já longe dela.
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current) return;
    const deltaY = event.clientY - current.startY;
    const followsPointer = maximized ? deltaY > 0 : deltaY < 0;
    setExpanding(!maximized && deltaY <= -HANDLE_TAP_SLOP);
    setLiveHeight(
      current.popup,
      followsPointer ? Math.min(window.innerHeight, current.startHeight - deltaY) : null,
    );
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    setLiveHeight(current.popup, null);
    setExpanding(false);
    const deltaY = event.clientY - current.startY;
    // Passou da folga de toque: foi arrasto, e o clique que vem depois não
    // alterna. Aquém do limiar, o sheet só volta para onde estava.
    if (Math.abs(deltaY) >= HANDLE_TAP_SLOP) dragged.current = true;
    if (Math.abs(deltaY) < HANDLE_DRAG_THRESHOLD) return;
    if (maximized) {
      if (deltaY > 0) onRestore();
    } else if (deltaY < 0) onMaximize();
    else if (current.ownsBoth) onDismiss();
  };

  const handlePointerCancel = () => {
    setLiveHeight(drag.current?.popup ?? null, null);
    setExpanding(false);
    drag.current = null;
  };

  // O clique que o navegador dispara ao soltar um arrasto não alterna de novo.
  // Clique de teclado (`detail === 0`) sempre alterna.
  const handleClick = (event: MouseEvent<HTMLButtonElement>) => {
    if (dragged.current && event.detail !== 0) {
      dragged.current = false;
      return;
    }
    onToggle();
  };

  return (
    <button
      type="button"
      data-slot="dialog-handle"
      aria-label={messages.dialogFullscreen}
      aria-expanded={maximized}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={handlePointerCancel}
      onTouchStart={(event) => {
        if (drag.current?.ownsBoth) event.stopPropagation();
      }}
      onClick={handleClick}
      className={cn(
        "relative flex h-6 w-full shrink-0 cursor-grab touch-none items-center justify-center rounded-t-xl active:cursor-grabbing",
        "focus-visible:focus-outline-inset",
        // Área de toque de 44px, maior que a faixa visível.
        "before:absolute before:inset-x-0 before:-inset-y-2.5",
        "after:block after:h-1.5 after:w-24 after:rounded-full after:bg-input",
        className,
      )}
    />
  );
}
