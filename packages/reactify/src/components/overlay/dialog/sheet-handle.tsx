// Interno (fora do `src/index.ts`): a alça do sheet do `Dialog`.
import { useRef, type MouseEvent, type PointerEvent } from "react";

import { useKit } from "../../../lib/kit-provider";
import { cn } from "../../../lib/utils";
import { capturePointer } from "../../../lib/pointer-capture";

/** Distância (px) a partir da qual mexer a alça conta como arrasto, e não toque. */
const HANDLE_DRAG_THRESHOLD = 24;

/** Movimento (px) que ainda conta como toque na alça; além dele, é arrasto. */
const HANDLE_TAP_SLOP = 8;

/** Velocidade (px/ms) a partir da qual soltar conta como arremesso (a mesma do Drawer do Base UI). */
const FLING_VELOCITY = 0.5;

/** Teto (px/ms) da velocidade que entra na projeção do arremesso. */
const MAX_FLING_VELOCITY = 4;

/** Quanto tempo (ms) de movimento o arremesso projeta adiante (o dos pontos de parada do Base UI). */
const FLING_PROJECTION_MS = 300;

/** Pausa (ms) antes de soltar que zera a velocidade: o dedo parou, não arremessou. */
const FLING_MAX_AGE_MS = 100;

/** Limites (ms) da saída depois de soltar: o piso do arrasto do Drawer do Base UI e o teto do kit. */
const MIN_EXIT_MS = 80;
// O teto do contrato de movimento (`--duration-slow`); o Base UI iria a 360.
const MAX_EXIT_MS = 320;

/** Velocidade (px/ms) abaixo da qual soltar não dá ritmo à saída (a do Base UI). */
const MIN_EXIT_VELOCITY = 0.2;

interface SheetHandleProps {
  maximized: boolean;
  onToggle: () => void;
  onMaximize: () => void;
  onRestore: () => void;
  /** Pede para fechar; devolve `true` se o sheet de fato começou a fechar. */
  onDismiss: () => boolean;
  /** A altura (px) do sheet compacto: até a dobra ou a do conteúdo. */
  getCompactHeight: () => number;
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
  /** Altura do sheet compacto: maximizado, a descida encolhe até ela e depois desliza. */
  compactHeight: number;
  /** A alça cuida das duas direções (maximizado ou mouse); senão, só da subida. */
  ownsBoth: boolean;
  popup: HTMLElement | null;
  /** Última amostra do ponteiro e a velocidade (px/ms, positiva para baixo). */
  lastY: number;
  lastTime: number;
  velocity: number;
  /** O desenho ao vivo escrito no popup, ou `null` (evita reescrever o estilo à toa). */
  pose: SheetPose | null;
}

/** O desenho do sheet num quadro do arrasto: a altura e quanto ele desceu além dela. */
interface SheetPose {
  height: number;
  offset: number;
}

/** O que soltar a alça faz. */
type HandleRelease = "maximize" | "restore" | "dismiss" | null;

/**
 * O desenho do sheet para um deslocamento do ponteiro (`deltaY`, positivo
 * desce), ou `null` quando a alça não move o sheet (a descida no compacto com
 * toque é do arrasto do Drawer).
 *
 * Subir, no compacto, cresce a altura. Descer encolhe até a altura compacta
 * (maximizado) ou parte dela (compacto, com mouse); abaixo disso o sheet não
 * se espreme: desliza para fora, como o arrasto do Drawer.
 */
function sheetPose(drag: HandleDrag, deltaY: number, maximized: boolean): SheetPose | null {
  const height = drag.startHeight - deltaY;
  if (deltaY < 0) {
    return maximized ? null : { height: Math.min(window.innerHeight, height), offset: 0 };
  }
  if (!drag.ownsBoth || deltaY === 0) return null;
  const floor = maximized ? Math.min(drag.compactHeight, drag.startHeight) : drag.startHeight;
  return { height: Math.max(floor, height), offset: Math.max(0, floor - height) };
}

/**
 * A decisão ao soltar, pela altura visível projetada: a do sheet no ponto em
 * que o ponteiro saiu, mais o arremesso (velocidade além de 0,5 px/ms,
 * projetada por 300 ms, como nos pontos de parada do Base UI).
 *
 * - Aquém do limiar de arrasto, nada muda (o sheet volta para onde estava).
 * - Subir, no compacto, maximiza.
 * - Maximizado, descer fecha se a projeção fica abaixo da altura compacta (um
 *   arrasto longo ou um arremesso); senão, volta ao compacto.
 * - No compacto com mouse, descer fecha abaixo da metade da altura (a regra
 *   do arrasto do Drawer no toque); senão, o sheet volta.
 */
function handleRelease(drag: HandleDrag, deltaY: number, maximized: boolean): HandleRelease {
  if (Math.abs(deltaY) < HANDLE_DRAG_THRESHOLD) return null;
  if (deltaY < 0) return maximized ? null : "maximize";
  if (!drag.ownsBoth) return null;
  const velocity = Math.max(-MAX_FLING_VELOCITY, Math.min(MAX_FLING_VELOCITY, drag.velocity));
  const fling = Math.abs(velocity) >= FLING_VELOCITY ? velocity * FLING_PROJECTION_MS : 0;
  const projected = drag.startHeight - deltaY - fling;
  const closeBelow = maximized ? drag.compactHeight : drag.startHeight / 2;
  if (projected < closeBelow) return "dismiss";
  return maximized ? "restore" : null;
}

/**
 * Escreve (ou limpa, com `null`) o desenho ao vivo do popup durante o arrasto.
 * Estilo direto no elemento: o sheet acompanha o ponteiro a cada quadro sem
 * passar por render. O `data-sheet-dragging` tira a transição e liga o
 * `--sheet-drag-offset` ao deslocamento do arrasto do Drawer (`sheetClass`).
 */
function writePose(popup: HTMLElement | null, pose: SheetPose | null) {
  if (!popup) return;
  if (pose === null) {
    delete popup.dataset.sheetDragging;
    delete popup.dataset.sheetDismissing;
    for (const name of LIVE_PROPERTIES) popup.style.removeProperty(name);
    return;
  }
  popup.dataset.sheetDragging = "";
  popup.style.setProperty("--drawer-content-height", `${pose.height}px`);
  popup.style.setProperty("--drawer-content-max-height", "100dvh");
  popup.style.setProperty("--sheet-drag-offset", `${pose.offset}px`);
}

/** As propriedades que o arrasto escreve no popup. */
const LIVE_PROPERTIES = [
  "--drawer-content-height",
  "--drawer-content-max-height",
  "--sheet-drag-offset",
  "--sheet-exit-duration",
] as const;

/**
 * A duração (ms) da saída depois de soltar a alça: o que falta do sheet
 * (`visible`) no ritmo do ponteiro, entre os limites do arrasto do Drawer do
 * Base UI (a partir de 80 ms) e o teto do kit (320 ms). Ponteiro quase parado
 * sai no teto.
 */
function exitDuration(visible: number, velocity: number): number {
  if (velocity <= MIN_EXIT_VELOCITY) return MAX_EXIT_MS;
  return Math.min(MAX_EXIT_MS, Math.max(MIN_EXIT_MS, visible / velocity));
}

/**
 * Fecha a partir do ponto em que o ponteiro soltou. O desenho ao vivo (altura
 * e deslocamento) fica no popup e só o `data-sheet-dragging` sai, no mesmo
 * quadro em que o Base UI marca a saída (`data-ending-style`): a animação de
 * saída parte de onde o sheet está, sem voltar à altura de antes por um
 * quadro, e segue linear no ritmo do ponteiro (`data-sheet-dismissing` e
 * `--sheet-exit-duration`, no `sheetClass`). O popup desmonta ao fim da
 * saída, e o estilo vai junto. Se o app (controlado) recusa o fechar, o
 * desenho sai no quadro seguinte.
 */
function dismissFromPose(drag: HandleDrag, onDismiss: () => boolean) {
  const { popup, pose } = drag;
  if (popup) {
    const visible = pose ? pose.height - pose.offset : popup.offsetHeight;
    popup.style.setProperty("--sheet-exit-duration", `${exitDuration(visible, drag.velocity)}ms`);
    popup.dataset.sheetDismissing = "";
  }
  if (!onDismiss()) {
    writePose(popup, null);
    return;
  }
  if (!popup) return;
  delete popup.dataset.sheetDragging;
  requestAnimationFrame(() => {
    if (!popup.hasAttribute("data-ending-style")) writePose(popup, null);
  });
}

/** Atualiza a velocidade do arrasto com a amostra nova (ignora amostra sem tempo decorrido). */
function trackVelocity(drag: HandleDrag, clientY: number, time: number) {
  const elapsed = time - drag.lastTime;
  if (elapsed <= 0) return;
  drag.velocity = (clientY - drag.lastY) / elapsed;
  drag.lastY = clientY;
  drag.lastTime = time;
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
 * - **Maximizado**, a alça cuida das duas: descer encolhe até a altura
 *   compacta e, dali, desliza para fora. Soltar abaixo da altura compacta (ou
 *   num arremesso para baixo) fecha; acima dela, volta ao compacto.
 * - **Mouse:** o Drawer não arrasta por botão, então a alça cuida das duas;
 *   descer no compacto desliza o sheet e fecha abaixo da metade dele.
 */
export function SheetHandle({
  maximized,
  onToggle,
  onMaximize,
  onRestore,
  onDismiss,
  getCompactHeight,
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
      compactHeight: maximized ? getCompactHeight() : (popup?.offsetHeight ?? 0),
      ownsBoth,
      popup,
      lastY: event.clientY,
      lastTime: event.timeStamp,
      velocity: 0,
      pose: null,
    };
    dragged.current = false;
    // Captura: o soltar chega à alça mesmo com o dedo já longe dela.
    capturePointer(event.currentTarget, event.pointerId);
  };

  const handlePointerMove = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current) return;
    trackVelocity(current, event.clientY, event.timeStamp);
    const deltaY = event.clientY - current.startY;
    setExpanding(!maximized && deltaY <= -HANDLE_TAP_SLOP);
    const pose = sheetPose(current, deltaY, maximized);
    if (pose === null && current.pose === null) return;
    writePose(current.popup, pose);
    current.pose = pose;
  };

  const handlePointerUp = (event: PointerEvent<HTMLButtonElement>) => {
    const current = drag.current;
    if (!current) return;
    drag.current = null;
    setExpanding(false);
    // Dedo parado antes de soltar não arremessa.
    if (event.timeStamp - current.lastTime > FLING_MAX_AGE_MS) current.velocity = 0;
    const deltaY = event.clientY - current.startY;
    // Passou da folga de toque: foi arrasto, e o clique que vem depois não
    // alterna.
    if (Math.abs(deltaY) >= HANDLE_TAP_SLOP) dragged.current = true;
    const release = handleRelease(current, deltaY, maximized);
    if (release === "dismiss") {
      dismissFromPose(current, onDismiss);
      return;
    }
    writePose(current.popup, null);
    if (release === "maximize") onMaximize();
    else if (release === "restore") onRestore();
  };

  const handlePointerCancel = () => {
    writePose(drag.current?.popup ?? null, null);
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
        // `z-10`: acima do corpo, que vem depois no DOM e cobriria a parte
        // de baixo da área de toque.
        "relative z-10 flex h-6 w-full shrink-0 cursor-grab touch-none items-center justify-center rounded-t-xl active:cursor-grabbing",
        "focus-visible:focus-outline-inset",
        // Área de toque bem maior que a faixa visível: um pouco acima dela e
        // uns 24px sobre o topo do conteúdo, para puxar o sheet sem precisar
        // acertar a borda (e sem rolar o corpo por engano).
        "before:absolute before:inset-x-0 before:-top-2.5 before:-bottom-6",
        "after:block after:h-1.5 after:w-24 after:rounded-full after:bg-input",
        className,
      )}
    />
  );
}
