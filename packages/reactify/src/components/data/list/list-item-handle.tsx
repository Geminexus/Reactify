import { useContext, useEffect, useRef, type KeyboardEvent } from "react";

import { useAnnounce } from "../../../lib/announcer";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { ListItemContext } from "./list-item-parts";
import type { ListReorderStep, ListRowReorder } from "./use-list-reorder";

// A alça da linha reordenável: arrasta com o ponteiro e, pelo teclado, pega,
// anda e solta, com cada passo anunciado. Interna do `ListItem`.

const STEPS: Record<string, ListReorderStep> = {
  ArrowUp: "up",
  ArrowDown: "down",
  Home: "first",
  End: "last",
};

/** As classes da linha reordenável: o lugar da alça e os estados do mover. */
export const reorderItemClass = cn(
  // A alça ocupa o começo da linha; no toque, a casa dela tem 44px.
  "ps-10 pointer-coarse:ps-11",
  "data-dragging:opacity-50",
  // A cópia que segue o ponteiro passa por cima das linhas: precisa de fundo próprio.
  "data-list-ghost:rounded-md data-list-ghost:bg-card",
  "data-grabbed:bg-accent data-grabbed:ring-2 data-grabbed:ring-primary data-grabbed:ring-inset",
  // O fio que mostra onde a linha cai, por dentro: as vizinhas não saem do lugar.
  "data-[drop=before]:shadow-[inset_0_2px_0_0_var(--primary)] data-[drop=after]:shadow-[inset_0_-2px_0_0_var(--primary)]",
);

export function ListItemHandle({ reorder }: { reorder: ListRowReorder }) {
  const item = useContext(ListItemContext);
  const { messages } = useKit();
  const announce = useAnnounce();
  const name = item?.titleText ?? item?.textValue ?? "";
  // O estado mais recente, lido depois do quadro em que o foco saiu.
  const latest = useRef(reorder);
  useEffect(() => {
    latest.current = reorder;
  });

  const cancel = () => {
    if (!latest.current.grabbed) return;
    latest.current.cancel();
    announce(messages.listReorderCanceled(name));
  };
  const onKeyDown = (event: KeyboardEvent<HTMLButtonElement>) => {
    if (!reorder.grabbed || event.altKey || event.ctrlKey || event.metaKey) return;
    if (event.key === "Escape") {
      event.preventDefault();
      // O Esc é do movimento: não fecha o diálogo em volta.
      event.stopPropagation();
      cancel();
      return;
    }
    const step = STEPS[event.key];
    if (step === undefined) return;
    event.preventDefault();
    const moved = reorder.move(step);
    if (moved) announce(messages.listReorderMoved(name, moved.position, moved.total));
  };

  return (
    <button
      type="button"
      data-slot="list-item-handle"
      aria-label={messages.listReorderHandle(name)}
      aria-pressed={reorder.grabbed}
      onPointerDown={reorder.onHandlePointerDown}
      // O clique (mouse, toque, espaço ou Enter) pega a linha e, pega, solta.
      onClick={() => {
        const { grabbed, position, total } = reorder.toggle();
        announce(
          grabbed
            ? messages.listReorderGrabbed(name, position, total)
            : messages.listReorderDropped(name, position, total),
        );
      }}
      onKeyDown={onKeyDown}
      // O foco saiu da alça com a linha pega: o movimento é cancelado.
      onBlur={(event) => {
        const handle = event.currentTarget;
        requestAnimationFrame(() => {
          if (handle.ownerDocument.activeElement !== handle) cancel();
        });
      }}
      className={cn(
        // Acima do link esticado do título; `touch-none`: o dedo na alça arrasta, não rola.
        "absolute inset-y-0 start-0 z-10 flex w-10 cursor-grab touch-none items-center justify-center rounded-sm text-muted-foreground outline-none pointer-coarse:w-11",
        "transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline-inset aria-pressed:text-primary",
        // No toque, o alvo tem 44px de altura mesmo na linha baixa.
        "pointer-coarse:after:absolute pointer-coarse:after:inset-x-0 pointer-coarse:after:top-1/2 pointer-coarse:after:h-11 pointer-coarse:after:-translate-y-1/2",
        item?.partClass("handle"),
      )}
    >
      <KitIcon name="dragHandle" className="[&_svg]:size-4" />
    </button>
  );
}
