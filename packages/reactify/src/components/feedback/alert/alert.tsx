import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import { motion, useAnimate, useDragControls, type PanInfo } from "motion/react";

import { Button } from "../../actions/button/button";
import { EASING, MOTION } from "../../../foundations/motion";
import { surfaceProps, type KitColor } from "../../../foundations/vocabulary";
import { IconSlot } from "../../../lib/icon-slot";
import type { ClassNames } from "../../../lib/customization";
import { cn } from "../../../lib/utils";
import { useKit } from "../../../lib/kit-provider";
import { useKitDefaults } from "../../../lib/kit-defaults";

export type AlertTone = "info" | "success" | "warning" | "danger";

/**
 * Superfície do aviso (vocabulário do kit, sem tinta de hover: o aviso não é
 * clicável). `tonal` (padrão): fundo suave do tom com o fio de estrutura.
 * `outlined`: sem fundo, contorno e texto no tom. `flat`: fundo sólido do tom.
 */
export type AlertVariant = "tonal" | "outlined" | "flat";

// Largura do contorno fixa em toda variante (a peça não muda de tamanho); só
// a cor do fio muda. O `tonal` mantém o fio de estrutura; o `flat` o esconde.
const variantBorder: Record<AlertVariant, string> = {
  tonal: "border-border",
  outlined: "",
  flat: "border-transparent",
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

/** As partes do Alert que aceitam classe em `classNames`. */
export const alertParts = ["icon", "title", "content", "actions", "close"] as const;
export type AlertPart = (typeof alertParts)[number];

export interface AlertProps {
  /**
   * Tom do aviso: escolhe o ícone padrão, a cor e o anúncio (`danger` e
   * `warning` são anunciados na hora). Padrão: `info`.
   */
  tone?: AlertTone;
  /**
   * Cor no lugar da cor do tom: outro tom do kit (`primary`, `neutral`,
   * `progress`...) ou uma cor CSS livre. O ícone e o anúncio continuam os do
   * `tone`. Com cor livre, o contraste AA do texto fica com quem passa a cor.
   */
  color?: KitColor;
  /** Superfície. Padrão: `tonal`. */
  variant?: AlertVariant;
  /**
   * Ícone no lugar do ícone do tom (elemento de qualquer biblioteca), ou
   * `false` para tirar o ícone. Sem ícone, o título carrega o tom sozinho:
   * escreva-o de modo que o sentido não dependa da cor.
   */
  icon?: ReactNode | false;
  /** Frase curta do que aconteceu, em destaque. */
  title?: ReactNode;
  /** Detalhe e próximo passo. */
  children?: ReactNode;
  /**
   * Ações do aviso, abaixo do texto (botões do kit, links). Para a ação herdar
   * a cor do aviso em qualquer variante, use `color="currentColor"` no Button.
   */
  actions?: ReactNode;
  /** Classes extras na raiz do aviso (margem, largura). */
  className?: string;
  /**
   * Classes por parte (`alertParts`): `icon` (a casa do ícone), `title`,
   * `content` (o detalhe), `actions` e `close` (o X). O `close` já tem classes
   * responsivas de margem (`sm:-my-2 sm:-me-2`): para trocá-las, use o mesmo
   * prefixo (`sm:my-0`).
   */
  classNames?: ClassNames<AlertPart>;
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
 *
 * `variant` e `color` aceitam padrão pelo `KitProvider` e pelo `KitDefaults`
 * (chave `Alert`). Um `color` padrão vale como a prop: troca a cor de todo
 * tom da subárvore, e o ícone e o anúncio continuam os do `tone`.
 *
 * Partes (`alertParts`): `icon`, `title`, `content`, `actions` e `close`.
 * `className` é o aviso; `className` e `classNames` somam aos dos padrões.
 */
export function Alert(allProps: AlertProps) {
  const {
    tone = "info",
    color,
    variant = "tonal",
    icon,
    title,
    children,
    actions,
    className,
    classNames,
    onDismiss,
    dismissLabel,
  } = useKitDefaults("Alert", allProps);
  const { messages, icons } = useKit();
  const surface = surfaceProps(variant, color ?? tone, { interactive: false });
  // Ícone padrão de cada tom (`icons` do kit): a cor nunca é a única pista do tom.
  const iconNode = icon === false ? null : (icon ?? icons[tone]);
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
      style={surface.style}
      className={cn(
        "flex w-full items-start gap-3 rounded-xl border px-4 py-3 text-ui",
        variantBorder[variant],
        surface.className,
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
      {iconNode && <IconSlot className={cn("h-5", classNames?.icon)}>{iconNode}</IconSlot>}
      <div className="flex min-w-0 flex-1 flex-col gap-1">
        {title && <div className={cn("font-semibold break-words", classNames?.title)}>{title}</div>}
        {children && <div className={cn("break-words", classNames?.content)}>{children}</div>}
        {actions && (
          <div className={cn("mt-2 flex flex-wrap items-center gap-2", classNames?.actions)}>
            {actions}
          </div>
        )}
      </div>
      {onDismiss && (
        // A margem negativa encaixa o alvo de toque (44px no celular) no
        // respiro do aviso, sem aumentar a altura dele.
        <Button
          variant="text"
          color="neutral"
          size="icon"
          aria-label={dismissLabel ?? messages.dismissAlert}
          className={cn("-my-3 -me-3 text-current sm:-my-2 sm:-me-2", classNames?.close)}
          onClick={() => void dismiss(1)}
        >
          {icons.close}
        </Button>
      )}
    </motion.div>
  );
}
