import { useContext, useEffect, useLayoutEffect, useRef, useState, type RefObject } from "react";

import { visibleActions, type ActionConfig } from "../../actions/action-menu/action-config";
import { runAction } from "../../actions/action-menu/run-action";
import { warnOnce } from "../../../lib/dev-warning";
import { IconSlot } from "../../../lib/icon-slot";
import { isRtlAround } from "../../../lib/text-direction";
import { useHaptic } from "../../../lib/use-haptic";
import { SWIPE_THRESHOLD, useSwipeGesture } from "../../../lib/use-swipe-gesture";
import { cn } from "../../../lib/utils";
import { ListItemContext } from "./list-item-parts";

// O deslizar da linha da `List` (`swipeActions`): no toque, a linha acompanha
// o dedo, mostra a faixa da ação e, solta além do limiar, a executa. É atalho:
// a mesma ação está no menu do item. Interno do `ListItem`.

/**
 * As ações de deslizar de um item, uma por lado. `start` aparece na ponta
 * inicial, ao deslizar a linha para o fim (para a direita no texto da
 * esquerda para a direita); `end`, na ponta final, ao deslizar para o
 * início. Os lados seguem a direção do texto.
 */
export interface ListSwipeActions {
  start?: ActionConfig | undefined;
  end?: ActionConfig | undefined;
}

type SwipeSide = "start" | "end";

const SIDES: readonly SwipeSide[] = ["start", "end"];
const NO_ACTIONS: readonly ActionConfig[] = [];

/** As ações de deslizar em lista, na ordem dos lados, sem as escondidas (`show: false`). */
export function swipeActionList(swipe: ListSwipeActions | undefined): ActionConfig[] {
  if (!swipe) return [];
  return visibleActions(SIDES.flatMap((side) => swipe[side] ?? NO_ACTIONS));
}

/**
 * As ações do menu do item com as de deslizar somadas: a que o menu ainda
 * não tem (pelo `id`) entra no fim. É o que garante a ação sem o gesto.
 */
export function withSwipeActions(
  actions: ReadonlyArray<ActionConfig>,
  swipe: ListSwipeActions | undefined,
): ReadonlyArray<ActionConfig> {
  const extra = swipeActionList(swipe).filter(
    (action) => !actions.some((own) => own.id === action.id),
  );
  return extra.length === 0 ? actions : [...actions, ...extra];
}

/** As classes da linha que desliza: o deslocamento, a volta e o andamento da ação. */
export const swipeItemClass = cn(
  "[translate:var(--list-swipe-x,none)]",
  // Solta, a linha volta com a duração rápida; no dedo, anda sem transição.
  "transition-[translate] duration-(--duration-fast) ease-exit motion-reduce:transition-none data-swiping:transition-none",
  "data-swipe-pending:opacity-60",
);

// A faixa da ação: suave até o limiar, cheia depois dele (o `data-swipe-armed` da linha).
const stripTone = {
  primary:
    "bg-primary/10 text-primary-outline dark:bg-primary/20 group-data-swipe-armed/list-item:bg-primary group-data-swipe-armed/list-item:text-primary-foreground",
  destructive:
    "bg-destructive/10 text-destructive dark:bg-destructive/20 group-data-swipe-armed/list-item:bg-destructive group-data-swipe-armed/list-item:text-destructive-foreground",
};

const usable = (action: ActionConfig | undefined): action is ActionConfig =>
  action !== undefined && action.show !== false && !action.disabled;

// A duração (ms) da volta da linha ao lugar: a da transição do `translate`,
// ou zero quando ela não anima (movimento reduzido).
function returnDuration(element: HTMLElement): number {
  const style = getComputedStyle(element);
  if (style.transitionProperty === "none") return 0;
  const first = style.transitionDuration.split(",")[0]?.trim() ?? "";
  const value = parseFloat(first);
  if (!Number.isFinite(value)) return 0;
  return first.endsWith("ms") ? value : value * 1000;
}

interface SwipeSideOptions {
  side: SwipeSide;
  action: ActionConfig | undefined;
  row: RefObject<HTMLElement | null>;
  rtl: boolean;
  enabled: boolean;
}

// O gesto de um lado. O `end` aparece ao levar a linha para o início.
function useSwipeSide({ side, action, row, rtl, enabled }: SwipeSideOptions) {
  const vibrate = useHaptic();
  const armed = useRef(false);
  const toStart = side === "end";
  const direction = toStart !== rtl ? "left" : "right";
  const settle = () => {
    const element = row.current;
    if (!element) return;
    armed.current = false;
    delete element.dataset.swiping;
    delete element.dataset.swipeArmed;
    // A faixa segue à vista até a linha voltar: o lado só sai no fim da volta.
    const clear = () => {
      if (element.dataset.swiping !== undefined) return;
      element.style.removeProperty("--list-swipe-x");
      delete element.dataset.swipeSide;
    };
    const from = parseFloat(element.style.getPropertyValue("--list-swipe-x")) || 0;
    if (from !== 0) element.style.setProperty("--list-swipe-x", "0px");
    const wait = from === 0 ? 0 : returnDuration(element);
    // Sem volta a esperar (não saiu do lugar, ou movimento reduzido), sai já.
    // O tempo vem da transição da linha: o `transitionend` não chega quando
    // outra transição começa no meio.
    if (wait === 0) clear();
    else window.setTimeout(clear, wait + 50);
  };
  const run = (chosen: ActionConfig) => {
    const element = row.current;
    void runAction(chosen, undefined, (settled) => {
      if (!element) return;
      element.dataset.swipePending = "";
      element.setAttribute("aria-busy", "true");
      void settled.then(() => {
        delete element.dataset.swipePending;
        element.removeAttribute("aria-busy");
      });
    });
  };
  useSwipeGesture({
    target: row,
    direction,
    enabled: enabled && usable(action),
    pointerTypes: ["touch", "pen"],
    // A linha segue o dedo também com movimento reduzido: é o único sinal do
    // que soltar vai fazer. A volta ao lugar, essa sim, sai sem transição.
    moveOnReducedMotion: true,
    // A alça de reordenar e o menu de ações têm o próprio gesto.
    shouldStart: (event) =>
      !(event.target as Element).closest(
        "[data-slot=list-item-handle], [data-slot=list-item-actions]",
      ),
    onStart: () => {
      const element = row.current;
      if (!element) return;
      element.dataset.swiping = "";
      element.dataset.swipeSide = side;
    },
    onMove: ({ offset, size }) => {
      const element = row.current;
      if (!element) return;
      element.style.setProperty("--list-swipe-x", `${direction === "left" ? -offset : offset}px`);
      const now = offset >= size * SWIPE_THRESHOLD;
      if (now === armed.current) return;
      armed.current = now;
      if (now) {
        element.dataset.swipeArmed = "";
        vibrate("tap");
      } else delete element.dataset.swipeArmed;
    },
    onEnd: ({ commit }) => {
      const element = row.current;
      settle();
      if (!element) return;
      // O soltar de um deslize não abre o item (o link ou o botão do título).
      const swallow = (event: Event) => {
        event.preventDefault();
        event.stopPropagation();
      };
      element.addEventListener("click", swallow, { capture: true, once: true });
      window.setTimeout(() => element.removeEventListener("click", swallow, true), 300);
      if (commit && usable(action)) run(action);
    },
  });
}

function SwipeStrip({
  side,
  action,
  className,
}: {
  side: SwipeSide;
  action: ActionConfig;
  className: string | undefined;
}) {
  return (
    <span
      aria-hidden
      data-slot="list-item-swipe"
      data-side={side}
      className={cn(
        // Do lado de fora da linha, colada à ponta: anda junto e preenche o
        // vão que ela deixa. A lista corta o que passa da largura dela.
        "pointer-events-none absolute inset-y-0 hidden w-full items-center gap-2 px-4 text-ui font-medium whitespace-nowrap",
        // Só existe durante o deslize do lado dela: parada, a linha não tem
        // nada fora da largura. O ícone fica do lado da linha nos dois lados.
        side === "end"
          ? "start-full justify-start group-data-[swipe-side=end]/list-item:flex"
          : "end-full flex-row-reverse justify-start group-data-[swipe-side=start]/list-item:flex",
        stripTone[action.destructive ? "destructive" : "primary"],
        className,
      )}
    >
      {action.icon ? <IconSlot>{action.icon}</IconSlot> : null}
      <span>{action.label}</span>
    </span>
  );
}

/**
 * As faixas das ações de deslizar e o gesto da linha. Vai dentro do `li` do
 * item; só liga o gesto quando o item tem o menu de ações em config, que é
 * onde a mesma ação mora sem o gesto.
 */
export function ListItemSwipe({ swipe }: { swipe: ListSwipeActions }) {
  const item = useContext(ListItemContext);
  const anchor = useRef<HTMLSpanElement | null>(null);
  const row = useRef<HTMLElement | null>(null);
  const [rtl, setRtl] = useState(false);
  const [hasMenu, setHasMenu] = useState(false);
  // O `touch-action` de antes do gesto. Cada lado guarda e devolve o valor que
  // achou, e o segundo acharia o do primeiro: quem acerta o fim é o efeito
  // depois dos dois.
  const touchAction = useRef("");
  useLayoutEffect(() => {
    const element = anchor.current?.closest<HTMLElement>("[data-slot=list-item]") ?? null;
    row.current = element;
    if (!element) return;
    touchAction.current = element.style.touchAction;
    setRtl(isRtlAround(element));
  }, []);
  const seen = item?.seen;
  // Ao montar: o `ListItemActions` do item registra o menu no efeito dele, antes deste.
  useEffect(() => {
    const configured = seen?.actionsConfig === true;
    setHasMenu(configured);
    if (!configured) {
      warnOnce(
        "List: `swipeActions` num item sem o menu de ações em config; o gesto fica desligado, porque a ação só existiria no deslizar. No `renderItem`, ponha um `<ListItemActions actions={…} />` no item (as ações de deslizar entram nele sozinhas).",
      );
    }
  }, [seen]);
  const enabled = hasMenu && item?.disabled !== true;
  const startOn = enabled && usable(swipe.start);
  const endOn = enabled && usable(swipe.end);
  useSwipeSide({ side: "start", action: swipe.start, row, rtl, enabled });
  useSwipeSide({ side: "end", action: swipe.end, row, rtl, enabled });
  useEffect(() => {
    const element = row.current;
    if (!element) return;
    const previous = touchAction.current;
    // O eixo do deslize é da linha; a rolagem em pé e o zoom seguem do navegador.
    element.style.touchAction = startOn || endOn ? "pan-y pinch-zoom" : previous;
    return () => {
      element.style.touchAction = previous;
    };
  }, [startOn, endOn, rtl]);
  const stripClass = item?.partClass("swipe");
  return (
    <>
      <span ref={anchor} hidden />
      {SIDES.map((side) => {
        const action = swipe[side];
        return usable(action) ? (
          <SwipeStrip key={side} side={side} action={action} className={stripClass} />
        ) : null;
      })}
    </>
  );
}
