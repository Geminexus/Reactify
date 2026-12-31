import {
  useCallback,
  useEffect,
  useId,
  useLayoutEffect,
  useRef,
  useState,
  type ComponentProps,
  type FocusEvent,
  type PointerEvent,
  type ReactNode,
} from "react";

import { KitIcon } from "../../../lib/kit-icon";
import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import type { DrawerLocation } from "./drawer";
import {
  edgeClass,
  insetPanelClass,
  openWidthClass,
  panelClass,
  railPanelEdgeClass,
} from "./drawer-styles";

/* O rail da Drawer: mora fora do `drawer.tsx` só pelo tamanho. */

// O botão de grupo da `NavList` com a chave `data-nav-id` pedida.
function navGroupButton(panel: HTMLElement, id: string): HTMLElement | undefined {
  return Array.from(panel.querySelectorAll<HTMLElement>("[data-nav-id]")).find(
    (element) => element.dataset.navId === id,
  );
}

export interface DrawerRailProps extends Omit<ComponentProps<"aside">, "children"> {
  location: DrawerLocation;
  pinned: boolean;
  onPinnedChange: (pinned: boolean) => void;
  toggleClassName: string | undefined;
  /** Classes do painel que expande (o `@container` do escopo). */
  panelClassName: string | undefined;
  /** Recebe o painel que expande, o contêiner dos breakpoints do conteúdo. */
  onPanel: (node: HTMLElement | null) => void;
  inset: boolean;
  expandOnHover: boolean;
  body: (collapsed: boolean, toggle: ReactNode) => ReactNode;
}

/**
 * O rail: a raiz ocupa a faixa de ícones e o painel expande por cima. Um
 * estado só decide a largura (`data-expanded`) e o conteúdo (a lista
 * recolhida tira os rótulos do DOM): hover, foco dentro ou expansão fixa
 * (`pinned`). Fixa, a raiz cresce e empurra o conteúdo.
 */
export function DrawerRail({
  location,
  pinned,
  onPinnedChange,
  className,
  toggleClassName,
  panelClassName,
  onPanel,
  inset,
  expandOnHover,
  body,
  onPointerEnter,
  onPointerLeave,
  onFocus,
  onBlur,
  ...rest
}: DrawerRailProps) {
  const { messages } = useKit();
  const [hovered, setHovered] = useState(false);
  const [focused, setFocused] = useState(false);
  const expanded = pinned || (expandOnHover && hovered) || focused;
  // O flyout mora num portal: o React leva o foco e o ponteiro dele até o
  // `aside` (o ponteiro nele mantém o rail aberto), mas o submenu que fecha
  // some do DOM com o foco dentro, sem `blur`, e o foco cai no `body`. Enquanto
  // o foco está num portal, um observador confere a cada mudança do DOM se ele
  // se perdeu e solta o rail.
  const portalWatch = useRef<MutationObserver | null>(null);
  const stopPortalWatch = useCallback(() => {
    portalWatch.current?.disconnect();
    portalWatch.current = null;
  }, []);
  const watchPortalFocus = () => {
    if (portalWatch.current || typeof MutationObserver === "undefined") return;
    const observer = new MutationObserver(() => {
      const active = document.activeElement;
      if (active !== null && active !== document.body) return;
      stopPortalWatch();
      setFocused(false);
    });
    observer.observe(document.body, { childList: true, subtree: true });
    portalWatch.current = observer;
  };
  useEffect(() => stopPortalWatch, [stopPortalWatch]);
  const panelRef = useRef<HTMLDivElement | null>(null);
  const setPanelRef = useCallback(
    (node: HTMLDivElement | null) => {
      panelRef.current = node;
      onPanel(node);
    },
    [onPanel],
  );
  const panelId = useId();
  // Chave (`data-nav-id`) do botão de grupo que recebeu o foco com o rail
  // recolhido. O grupo do acordeão é flyout recolhido: ao expandir, o botão é
  // recriado e o foco cairia no `body`; ele volta para o botão novo do grupo.
  const focusedGroup = useRef<string | null>(null);
  useLayoutEffect(() => {
    const id = focusedGroup.current;
    focusedGroup.current = null;
    const panel = panelRef.current;
    if (id === null || !panel || panel.contains(document.activeElement)) return;
    navGroupButton(panel, id)?.focus();
  }, [expanded]);
  const toggle = (
    <div className="shrink-0 p-2">
      <button
        type="button"
        data-slot="drawer-rail-toggle"
        // O nome troca entre fixar e soltar; sem `aria-pressed`, que duplicaria
        // o estado que o nome já diz. O visual sai do `data-pinned`.
        data-pinned={pinned || undefined}
        aria-controls={panelId}
        onClick={() => onPinnedChange(!pinned)}
        className={cn(
          "flex h-(--density-item-height) w-full items-center gap-3 rounded-sm px-3 text-left text-ui text-muted-foreground",
          "hover:bg-sidebar-accent hover:text-foreground focus-visible:focus-outline-inset",
          // Fixado, o alfinete fica cheio e o texto sobe de tom: sem o fundo
          // nem o peso do link ativo, para não disputar com a rota aberta.
          "data-pinned:text-foreground data-pinned:[&_svg]:fill-current",
          !expanded && "justify-center px-0",
          toggleClassName,
        )}
      >
        <KitIcon name="pin" />
        <span className={cn("min-w-0 flex-1 truncate", !expanded && "sr-only")}>
          {pinned ? messages.unpinNavigation : messages.pinNavigation}
        </span>
      </button>
    </div>
  );

  return (
    <aside
      {...rest}
      data-slot="drawer"
      data-mode="rail"
      data-location={location}
      data-expanded={expanded || undefined}
      data-pinned={pinned || undefined}
      onPointerEnter={(event: PointerEvent<HTMLElement>) => {
        onPointerEnter?.(event);
        // Sem `expandOnHover`, o hover não muda nada: não renderiza de novo.
        if (expandOnHover) setHovered(true);
      }}
      onPointerLeave={(event: PointerEvent<HTMLElement>) => {
        onPointerLeave?.(event);
        // Sempre: o `false` repetido não renderiza, e o hover não fica preso.
        setHovered(false);
      }}
      onFocus={(event: FocusEvent<HTMLElement>) => {
        onFocus?.(event);
        if (!expanded && event.target instanceof HTMLElement) {
          focusedGroup.current = event.target.dataset.navId ?? null;
        }
        // Foco que chega de um portal (o flyout): fora do `aside` no DOM.
        if (!event.currentTarget.contains(event.target)) watchPortalFocus();
        setFocused(true);
      }}
      onBlur={(event: FocusEvent<HTMLElement>) => {
        onBlur?.(event);
        if (event.currentTarget.contains(event.relatedTarget)) return;
        // Sem destino e com a janela sem foco (troca de janela ou aba): o foco
        // continua no item e volta para ele, então o rail fica aberto.
        if (event.relatedTarget === null && !document.hasFocus()) return;
        stopPortalWatch();
        setFocused(false);
      }}
      className={cn(
        "group/drawer relative h-full w-(--drawer-rail-width) shrink-0",
        // Expande na base, com a curva de entrada; recolhe na rápida, com a de saída.
        "transition-[width] duration-(--duration-fast) ease-(--ease-exit) data-expanded:duration-(--duration-base) data-expanded:ease-(--ease-enter)",
        openWidthClass[location].pinned,
        className,
      )}
    >
      <div
        ref={setPanelRef}
        id={panelId}
        className={cn(
          inset ? insetPanelClass : panelClass,
          "absolute inset-y-0 z-30 w-full overflow-hidden whitespace-nowrap",
          "transition-[width,box-shadow] duration-(--duration-fast) ease-(--ease-exit) group-data-expanded/drawer:duration-(--duration-base) group-data-expanded/drawer:ease-(--ease-enter)",
          openWidthClass[location].expanded,
          // Por cima do conteúdo, a sombra separa o painel do que ficou embaixo.
          expanded && !pinned && "shadow-lg",
          railPanelEdgeClass[location],
          !inset && edgeClass[location],
          panelClassName,
        )}
      >
        {body(!expanded, toggle)}
      </div>
    </aside>
  );
}
