import {
  useCallback,
  useEffect,
  useRef,
  useState,
  type ComponentPropsWithRef,
  type PointerEvent,
  type RefObject,
} from "react";
import { useAnimate, useDragControls, type DragControls, type PanInfo } from "motion/react";

import { EASING, MOTION } from "../../../foundations/motion";

// O gesto de dispensar e a saída animada do Alert: o arrasto, o limiar, o foco
// que sai antes de o aviso sumir e a volta ao lugar quando o pedido é recusado.

/** Distância do arrasto (spec D4, "Gesto") a partir da qual soltar dispensa. */
const DISMISS_THRESHOLD_PX = 80;

type DismissDirection = -1 | 0 | 1;

/**
 * Decide o que acontece ao soltar o arrasto: além do limiar, sai para o lado
 * do arrasto (`1` direita, `-1` esquerda); até ele, volta ao lugar (`0`).
 */
export function getDismissDirection(offsetX: number): DismissDirection {
  if (Math.abs(offsetX) <= DISMISS_THRESHOLD_PX) return 0;
  return offsetX > 0 ? 1 : -1;
}

// Elementos que recebem o próprio clique: tocar neles não começa arrasto.
const INTERACTIVE_SELECTOR = "a, button, input, select, textarea, [role='button']";

const FOCUSABLE_SELECTOR =
  "a[href], button:not([disabled]), input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex='-1'])";

/**
 * Tira o foco de dentro do aviso que vai sair: leva ao próximo elemento
 * focável da página ou, sem próximo, ao anterior. Sem isso, o foco cairia no
 * `body` quando o aviso fica `inert` ou é removido.
 */
function moveFocusOutOf(element: HTMLElement) {
  if (!element.contains(document.activeElement)) return;
  const outside = Array.from(document.querySelectorAll<HTMLElement>(FOCUSABLE_SELECTOR)).filter(
    (candidate) => !element.contains(candidate) && !candidate.closest("[inert]"),
  );
  const next = outside.find(
    (candidate) => element.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_FOLLOWING,
  );
  // A lista está na ordem do documento: o anterior é o último que precede.
  const preceding = outside.filter(
    (candidate) => element.compareDocumentPosition(candidate) & Node.DOCUMENT_POSITION_PRECEDING,
  );
  const previous = preceding[preceding.length - 1];
  (next ?? previous)?.focus();
}

interface ExitOnCloseOptions {
  open: boolean;
  mounted: boolean;
  scope: RefObject<HTMLDivElement | null>;
  animate: ReturnType<typeof useAnimate<HTMLDivElement>>[1];
  directionRef: RefObject<1 | -1>;
  onExitedRef: RefObject<(() => void) | undefined>;
  setMounted: (mounted: boolean) => void;
}

// Estilos que a saída põe no elemento e que a volta ao repouso desfaz.
const EXIT_STYLE_PROPERTIES = [
  "height",
  "padding-top",
  "padding-bottom",
  "border-top-width",
  "border-bottom-width",
  "margin-top",
  "margin-bottom",
];

/**
 * A saída roda quando o `open` efetivo vira `false` (pelo X, pelo arrasto, por
 * `close` ou pelo app). Cada pedido recusado (controlado sem mudar o `open`)
 * não deixa rastro: nada fica `inert` e o X segue valendo.
 */
function useExitOnClose({
  open,
  mounted,
  scope,
  animate,
  directionRef,
  onExitedRef,
  setMounted,
}: ExitOnCloseOptions) {
  useEffect(() => {
    if (open || !mounted) return;
    const element = scope.current;
    if (!element) return;
    let cancelled = false;
    let finished = false;
    const running: Array<{ stop: () => void }> = [];
    const play = (...args: Parameters<typeof animate>) => {
      const controls = animate(...args);
      running.push(controls);
      return controls;
    };

    async function exit(target: HTMLDivElement) {
      const duration = MOTION.fast;
      // Com movimento reduzido (duração zero) não há saída a animar: os dois
      // `animate` resolveriam só no tick seguinte e deixariam o aviso fora do
      // lugar entre eles. A troca é direta.
      if (duration > 0) {
        const transition = { duration: duration / 1000, ease: EASING.exit };
        // Sai para o lado e some; depois a altura recolhe para os vizinhos subirem
        // sem salto. O vão do contêiner (`gap`) recolhe junto, pela margem negativa.
        await play(
          target,
          { x: directionRef.current * target.offsetWidth, opacity: 0 },
          transition,
        );
        if (cancelled) return;
        const parent = target.parentElement;
        const gap = parent ? parseFloat(getComputedStyle(parent).rowGap) || 0 : 0;
        const gapSide = target.previousElementSibling ? "marginTop" : "marginBottom";
        target.style.overflow = "hidden";
        await play(
          target,
          {
            height: 0,
            paddingTop: 0,
            paddingBottom: 0,
            borderTopWidth: 0,
            borderBottomWidth: 0,
            [gapSide]: -gap,
          },
          transition,
        );
        if (cancelled) return;
      }
      // O foco sai antes de o aviso sumir; `inert` garante que ele não fique
      // no Tab nem na árvore de acessibilidade até o `null` entrar.
      moveFocusOutOf(target);
      target.inert = true;
      finished = true;
      setMounted(false);
      onExitedRef.current?.();
    }
    void exit(element);

    return () => {
      cancelled = true;
      if (finished) return;
      // `open` voltou a `true` no meio da saída: para a animação e devolve o
      // aviso ao estado de repouso.
      for (const controls of running) controls.stop();
      element.inert = false;
      element.style.overflow = "";
      for (const property of EXIT_STYLE_PROPERTIES) element.style.removeProperty(property);
      void animate(element, { x: 0, opacity: 1 }, { duration: 0 });
    };
  }, [open, mounted, animate, scope, directionRef, onExitedRef, setMounted]);
}

interface AlertDismissOptions {
  open: boolean;
  setOpen: (open: boolean) => void;
  closable: boolean;
  onExited: (() => void) | undefined;
  onPointerDown: ((event: PointerEvent<HTMLDivElement>) => void) | undefined;
  ref: ComponentPropsWithRef<"div">["ref"];
}

/**
 * O que o `useAlertDismiss` devolve. Tipo declarado: o inferido levava ao
 * `.d.ts` o tipo do pacote interno do `motion` (o `framer-motion`), que o kit
 * não declara como dependência.
 */
interface AlertDismiss {
  mounted: boolean;
  rootRef: (node: HTMLDivElement | null) => void;
  dragging: boolean;
  dragControls: DragControls;
  requestClose: (direction?: 1 | -1) => void;
  startDrag: (event: PointerEvent<HTMLDivElement>) => void;
  handleDragEnd: (_event: unknown, info: PanInfo) => void;
  onDragStart: () => void;
}

/**
 * O fechar do Alert: monta enquanto aberto e durante a saída, pede o fechar
 * (pelo X, pelas ações ou pelo arrasto além do limiar) e liga a `ref` do app
 * à mesma raiz que a animação move.
 */
export function useAlertDismiss({
  open,
  setOpen,
  closable,
  onExited,
  onPointerDown,
  ref,
}: AlertDismissOptions): AlertDismiss {
  // Montado enquanto aberto e durante a saída; depois da saída, `null`.
  const [mounted, setMounted] = useState(open);
  if (open && !mounted) setMounted(true);
  const directionRef = useRef<1 | -1>(1);
  const onExitedRef = useRef(onExited);
  onExitedRef.current = onExited;
  const [releaseCount, setReleaseCount] = useState(0);
  const [scope, animate] = useAnimate<HTMLDivElement>();
  // A animação mede e move a raiz pelo `scope`; a `ref` do app recebe o mesmo elemento.
  const rootRef = useCallback(
    (node: HTMLDivElement | null) => {
      // O `scope` do motion tipa o `current` como só leitura; ele é a ref da raiz.
      (scope as { current: HTMLDivElement | null }).current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    },
    [scope, ref],
  );
  const dragControls = useDragControls();
  const [dragging, setDragging] = useState(false);

  useExitOnClose({ open, mounted, scope, animate, directionRef, onExitedRef, setMounted });

  // Pedido recusado no arrasto (controlado que não mudou o `open`): o aviso
  // volta ao lugar. Roda depois do commit do pedido, com o `open` já resolvido.
  useEffect(() => {
    if (releaseCount === 0 || !open || !scope.current) return;
    void animate(scope.current, { x: 0 }, { duration: MOTION.fast / 1000, ease: EASING.enter });
  }, [releaseCount, open, animate, scope]);

  function requestClose(direction: 1 | -1 = 1) {
    directionRef.current = direction;
    setOpen(false);
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    onPointerDown?.(event);
    if (!closable || !open || event.defaultPrevented) return;
    if (event.target instanceof Element && event.target.closest(INTERACTIVE_SELECTOR)) return;
    dragControls.start(event);
  }

  function handleDragEnd(_event: unknown, info: PanInfo) {
    setDragging(false);
    const direction = getDismissDirection(info.offset.x);
    if (direction !== 0) {
      requestClose(direction);
      setReleaseCount((count) => count + 1);
      return;
    }
    // Abaixo do limiar, volta ao lugar com os tokens (zera no movimento reduzido).
    void animate(scope.current, { x: 0 }, { duration: MOTION.fast / 1000, ease: EASING.enter });
  }

  return {
    mounted,
    rootRef,
    dragging,
    dragControls,
    requestClose,
    startDrag,
    handleDragEnd,
    onDragStart: () => setDragging(true),
  };
}
