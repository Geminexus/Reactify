import { useCallback, useEffect, useRef, useState, type CSSProperties } from "react";

import type { KitBreakpoint } from "../../../lib/breakpoints";
import type { ClassNames } from "../../../lib/customization";
import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { capturePointer } from "../../../lib/pointer-capture";
import { useElementSize } from "../../../lib/use-container-display";
import { cn } from "../../../lib/utils";

// A divisa do `SplitLayout` (a alça de largura e o botão de recolher), a
// medida do arraste e a largura lembrada entre visitas. Interno da peça.

/** A variável CSS com a largura da lateral, que a grade e a divisa leem. */
export const WIDTH_VAR = "--split-aside-width";
export const DEFAULT_MIN_SIZE = 200;
const MAX_SHARE = 0.6;
const KEY_STEP = 16;
const KEY_STEP_LARGE = 64;
// Metade do vão entre os painéis (`gap-8`, 2rem): a divisa fica no meio dele.
const HALF_GAP_PX = 16;

const handleShowClass = {
  sm: "sm:block",
  md: "md:block",
  lg: "lg:block",
  xl: "xl:block",
} as const;

interface StoredSplit {
  size?: number;
  collapsed?: boolean;
}

function readStored(key: string | undefined): StoredSplit | null {
  if (!key) return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed: unknown = JSON.parse(raw);
    if (typeof parsed !== "object" || parsed === null) return null;
    const { size, collapsed } = parsed as StoredSplit;
    return {
      size: typeof size === "number" && Number.isFinite(size) ? size : undefined,
      collapsed: typeof collapsed === "boolean" ? collapsed : undefined,
    };
  } catch {
    return null;
  }
}

function writeStored(key: string | undefined, value: StoredSplit): void {
  if (!key) return;
  try {
    window.localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Sem `localStorage` (modo privado, cota): a largura só não é lembrada.
  }
}

interface StoredSplitOptions {
  storageKey: string | undefined;
  size: number | null;
  collapsed: boolean;
  /** Ausente no modo controlado: o lembrado não entra. */
  restoreSize: ((size: number) => void) | undefined;
  restoreCollapsed: ((collapsed: boolean) => void) | undefined;
}

/**
 * Lembra a largura e o recolhido em `storageKey`. O lembrado entra depois de
 * montar (no servidor e na hidratação vale o padrão) e só no modo não
 * controlado.
 */
export function useStoredSplit({
  storageKey,
  size,
  collapsed,
  restoreSize,
  restoreCollapsed,
}: StoredSplitOptions): void {
  const restored = useRef(false);
  useEffect(() => {
    const stored = readStored(storageKey);
    restored.current = true;
    if (!stored) return;
    if (stored.size !== undefined) restoreSize?.(stored.size);
    if (stored.collapsed !== undefined) restoreCollapsed?.(stored.collapsed);
    // Só na montagem: depois, quem manda é a pessoa.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);
  useEffect(() => {
    if (!restored.current || !storageKey) return;
    writeStored(storageKey, { size: size ?? undefined, collapsed });
  }, [storageKey, size, collapsed]);
}

interface SplitResizeOptions {
  /** A raiz e a lateral, só com `resizable` (sem ele, nada é medido). */
  root: HTMLElement | null;
  aside: HTMLElement | null;
  asideSide: "start" | "end";
  size: number | null;
  minSize: number;
  maxSize: number | undefined;
}

/** A medida da alça: os limites, a largura atual em px e o estado do arraste. */
export interface SplitResize {
  maxSize: number;
  currentSize: number;
  clampSize: (value: number) => number;
  /** A largura da lateral com o ponteiro em `clientX`. */
  sizeAt: (clientX: number) => number;
  resizing: boolean;
  setResizing: (resizing: boolean) => void;
}

export function useSplitResize({
  root,
  aside,
  asideSide,
  size,
  minSize,
  maxSize: maxSizeOption,
}: SplitResizeOptions): SplitResize {
  const rootSize = useElementSize(root);
  const measuredAside = useElementSize(aside);
  const maxSize = Math.max(
    minSize,
    maxSizeOption ?? (rootSize ? Math.round(rootSize.width * MAX_SHARE) : Number.MAX_SAFE_INTEGER),
  );
  const clampSize = useCallback(
    (value: number) => Math.round(Math.min(Math.max(value, minSize), maxSize)),
    [minSize, maxSize],
  );
  const currentSize = size !== null ? clampSize(size) : Math.round(measuredAside?.width ?? minSize);

  const [resizing, setResizing] = useState(false);
  // Durante o arraste, o cursor e a seleção de texto valem para a página
  // inteira: o ponteiro sai de cima da alça sem trocar de cursor nem marcar texto.
  useEffect(() => {
    if (!resizing) return;
    const { cursor, userSelect } = document.body.style;
    document.body.style.cursor = "col-resize";
    document.body.style.userSelect = "none";
    return () => {
      document.body.style.cursor = cursor;
      document.body.style.userSelect = userSelect;
    };
  }, [resizing]);
  const sizeAt = (clientX: number) => {
    if (!root) return currentSize;
    const box = root.getBoundingClientRect();
    return clampSize(
      asideSide === "end" ? box.right - clientX - HALF_GAP_PX : clientX - box.left - HALF_GAP_PX,
    );
  };
  return { maxSize, currentSize, clampSize, sizeAt, resizing, setResizing };
}

interface SplitLayoutHandleProps {
  asideId: string;
  asideSide: "start" | "end";
  stackBelow: KitBreakpoint;
  resizable: boolean;
  collapsible: boolean;
  collapsed: boolean;
  resize: SplitResize;
  minSize: number;
  /** A largura do duplo clique: `null` volta à do `asideWidth`. */
  defaultSize: number | null;
  onSizeChange: (size: number | null) => void;
  onCollapsedChange: (collapsed: boolean) => void;
  classNames: ClassNames<"handle" | "separator" | "toggle"> | undefined;
}

/** A divisa entre os painéis: a alça de largura e o botão de recolher. */
export function SplitLayoutHandle({
  asideId,
  asideSide,
  stackBelow,
  resizable,
  collapsible,
  collapsed,
  resize,
  minSize,
  defaultSize,
  onSizeChange,
  onCollapsedChange,
  classNames,
}: SplitLayoutHandleProps) {
  const { messages } = useKit();
  const { maxSize, currentSize, clampSize, sizeAt, resizing, setResizing } = resize;
  // A divisa fica no meio do vão, do lado da lateral.
  const handleStyle = {
    [asideSide === "end" ? "insetInlineEnd" : "insetInlineStart"]:
      `calc(var(${WIDTH_VAR}) + ${HALF_GAP_PX}px - 6px)`,
  } as CSSProperties;
  // Para onde aponta a seta do botão: fechar empurra para o lado da lateral.
  const pointsToEnd = (asideSide === "end") !== collapsed;
  return (
    <div
      data-slot="split-layout-handle"
      style={handleStyle}
      className={cn(
        "absolute inset-y-0 z-10 hidden w-3",
        handleShowClass[stackBelow],
        classNames?.handle,
      )}
    >
      {resizable && !collapsed && (
        <div
          role="separator"
          tabIndex={0}
          aria-orientation="vertical"
          aria-label={messages.splitLayoutResize}
          aria-controls={asideId}
          aria-valuenow={currentSize}
          aria-valuemin={minSize}
          aria-valuemax={maxSize === Number.MAX_SAFE_INTEGER ? undefined : maxSize}
          data-slot="split-layout-separator"
          onPointerDown={(event) => {
            if (event.button !== 0) return;
            capturePointer(event.currentTarget, event.pointerId);
            setResizing(true);
          }}
          onPointerMove={(event) => {
            if (resizing) onSizeChange(sizeAt(event.clientX));
          }}
          onPointerUp={() => setResizing(false)}
          onPointerCancel={() => setResizing(false)}
          onLostPointerCapture={() => setResizing(false)}
          // Duplo clique volta à largura padrão.
          onDoubleClick={() => onSizeChange(defaultSize)}
          onKeyDown={(event) => {
            const step = event.shiftKey ? KEY_STEP_LARGE : KEY_STEP;
            // A seta leva a divisa: para o lado da lateral, ela encolhe.
            const grow = asideSide === "end" ? "ArrowLeft" : "ArrowRight";
            const shrink = asideSide === "end" ? "ArrowRight" : "ArrowLeft";
            if (event.key === grow) onSizeChange(clampSize(currentSize + step));
            else if (event.key === shrink) onSizeChange(clampSize(currentSize - step));
            else if (event.key === "Home") onSizeChange(minSize);
            else if (event.key === "End") onSizeChange(maxSize);
            else if (event.key === "Enter" && collapsible) onCollapsedChange(true);
            else return;
            event.preventDefault();
          }}
          className={cn(
            "group/separator absolute inset-0 cursor-col-resize touch-none outline-none",
            // No toque, o alvo cresce para 44px sem mudar o desenho.
            "after:absolute after:inset-y-0 after:-inset-x-1 pointer-coarse:after:-inset-x-4",
            classNames?.separator,
          )}
        >
          {/* O fio: discreto em repouso, na cor da marca no hover, no foco e no arraste. */}
          <span
            aria-hidden
            className={cn(
              "mx-auto block h-full w-px bg-border transition-[background-color,width] duration-(--duration-fast) ease-enter",
              "group-hover/separator:w-0.5 group-hover/separator:bg-primary group-focus-visible/separator:w-0.5 group-focus-visible/separator:bg-primary",
              resizing && "w-0.5 bg-primary",
            )}
          />
        </div>
      )}
      {collapsible && (
        <button
          type="button"
          data-slot="split-layout-toggle"
          aria-label={collapsed ? messages.splitLayoutExpand : messages.splitLayoutCollapse}
          aria-expanded={!collapsed}
          aria-controls={asideId}
          onClick={() => onCollapsedChange(!collapsed)}
          className={cn(
            "absolute top-2 left-1/2 flex size-6 -translate-x-1/2 items-center justify-center rounded-full border border-border bg-card text-muted-foreground shadow-sm",
            "transition-colors duration-(--duration-fast) ease-enter hover:text-foreground focus-visible:focus-outline",
            // No toque, o alvo é de 44px.
            "after:absolute after:-inset-1 pointer-coarse:after:-inset-2.5",
            classNames?.toggle,
          )}
        >
          <KitIcon name={pointsToEnd ? "next" : "prev"} className="size-3.5" />
        </button>
      )}
    </div>
  );
}
