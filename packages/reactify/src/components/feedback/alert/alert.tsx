import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useAnimate, useDragControls, type PanInfo } from "motion/react";
import { cva } from "class-variance-authority";
import {
  CircleCheckIcon,
  InfoIcon,
  OctagonXIcon,
  TriangleAlertIcon,
  XIcon,
  type LucideIcon,
} from "lucide-react";

import { Button } from "../../actions/button/button";
import { EASING, MOTION } from "../../../foundations/motion";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";

const alertVariants = cva(
  "flex w-full items-start gap-3 rounded-xl border border-border px-4 py-3 text-ui",
  {
    variants: {
      tone: {
        info: "bg-state-info text-state-info-foreground",
        success: "bg-state-success text-state-success-foreground",
        warning: "bg-state-warning text-state-warning-foreground",
        danger: "bg-state-danger text-state-danger-foreground",
      },
    },
  },
);

type AlertTone = "info" | "success" | "warning" | "danger";

const toneIcons: Record<AlertTone, LucideIcon> = {
  info: InfoIcon,
  success: CircleCheckIcon,
  warning: TriangleAlertIcon,
  danger: OctagonXIcon,
};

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

export interface AlertProps {
  tone?: AlertTone;
  title: string;
  children?: ReactNode;
  className?: string;
  /**
   * Torna o aviso dispensável: aparece o X e arrastar para o lado (toque ou
   * mouse) além de 80px dispensa; abaixo disso, volta ao lugar. É chamado
   * uma vez, depois que o aviso saiu e a altura recolheu; quem usa o remove.
   * Espace os avisos com `gap` no contêiner: o vão recolhe junto; com
   * `space-y-*`, os vizinhos saltam esse espaço.
   */
  onDismiss?: () => void;
  /** Nome acessível do X. Padrão: o `dismissAlert` das mensagens do kit. */
  dismissLabel?: string;
}

/**
 * Aviso fixo na página. Todo tom tem ícone e texto (a cor nunca é a única
 * pista). `danger` e `warning` são anunciados na hora (`role="alert"`).
 */
export function Alert({
  tone = "info",
  title,
  children,
  className,
  onDismiss,
  dismissLabel,
}: AlertProps) {
  const { messages } = useKit();
  const Icon = toneIcons[tone];
  const [scope, animate] = useAnimate<HTMLDivElement>();
  const dragControls = useDragControls();
  const dismissingRef = useRef(false);
  const [dragging, setDragging] = useState(false);

  async function dismiss(direction: 1 | -1) {
    if (dismissingRef.current || !onDismiss) return;
    dismissingRef.current = true;
    const element = scope.current;
    const duration = MOTION.fast;
    // Com movimento reduzido (duração zero) não há saída a animar: os dois
    // `animate` resolveriam só no tick seguinte e deixariam o aviso fora do
    // lugar entre eles. A troca é direta.
    if (duration > 0) {
      const exit = { duration: duration / 1000, ease: EASING.exit };
      // Sai para o lado e some; depois a altura recolhe para os vizinhos subirem
      // sem salto. O vão do contêiner (`gap`) recolhe junto, pela margem negativa.
      await animate(element, { x: direction * element.offsetWidth, opacity: 0 }, exit);
      const parent = element.parentElement;
      const gap = parent ? parseFloat(getComputedStyle(parent).rowGap) || 0 : 0;
      const gapSide = element.previousElementSibling ? "marginTop" : "marginBottom";
      element.style.overflow = "hidden";
      await animate(
        element,
        {
          height: 0,
          paddingTop: 0,
          paddingBottom: 0,
          borderTopWidth: 0,
          borderBottomWidth: 0,
          [gapSide]: -gap,
        },
        exit,
      );
    }
    // O foco sai antes de o aviso ficar `inert`; `inert` garante que, se quem
    // usa não o remover, ele não fique no Tab nem na árvore de acessibilidade.
    moveFocusOutOf(element);
    element.inert = true;
    onDismiss();
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    if (dismissingRef.current) return;
    if (event.target instanceof Element && event.target.closest(INTERACTIVE_SELECTOR)) return;
    dragControls.start(event);
  }

  function handleDragEnd(_event: unknown, info: PanInfo) {
    setDragging(false);
    const direction = getDismissDirection(info.offset.x);
    if (direction !== 0) {
      void dismiss(direction);
      return;
    }
    // Abaixo do limiar, volta ao lugar com os tokens (zera no movimento reduzido).
    void animate(scope.current, { x: 0 }, { duration: MOTION.fast / 1000, ease: EASING.enter });
  }

  return (
    <motion.div
      ref={scope}
      role={tone === "danger" || tone === "warning" ? "alert" : "status"}
      className={cn(
        alertVariants({ tone }),
        // `pan-y`: o arrasto é só horizontal e a rolagem vertical segue livre.
        onDismiss && "touch-pan-y",
        // Com `dragListener={false}` o motion não bloqueia a seleção: só
        // durante o arrasto o texto deixa de ser selecionável.
        dragging && "select-none",
        className,
      )}
      drag={onDismiss ? "x" : false}
      dragListener={false}
      dragControls={dragControls}
      dragMomentum={false}
      onPointerDown={onDismiss ? startDrag : undefined}
      onDragStart={() => setDragging(true)}
      onDragEnd={handleDragEnd}
    >
      <Icon className="mt-0.5 size-4 shrink-0" aria-hidden />
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        <p className="font-semibold break-words">{title}</p>
        {children && <div className="break-words">{children}</div>}
      </div>
      {onDismiss && (
        // A margem negativa encaixa o alvo de toque (44px no celular) no
        // respiro do aviso, sem aumentar a altura dele.
        <Button
          variant="text"
          color="neutral"
          size="icon"
          aria-label={dismissLabel ?? messages.dismissAlert}
          className="-my-3 -me-3 text-current sm:-my-2 sm:-me-2"
          onClick={() => void dismiss(1)}
        >
          <XIcon aria-hidden />
        </Button>
      )}
    </motion.div>
  );
}
