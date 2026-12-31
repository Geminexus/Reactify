// Gesto de arrastar o sheet do `Dialog` nas stories: o dedo (toque) ou o
// mouse descem quadro a quadro, e cada quadro registra onde o sheet está. Só
// para os `play` que provam o fechar por arrasto.

/** Um quadro amostrado: o topo e a altura do sheet, o fundo e se o dedo já soltou. */
export interface SheetFrame {
  top: number;
  height: number;
  /** Opacidade do fundo (backdrop) no quadro. */
  backdrop: number;
  released: boolean;
  /** O instante do quadro (o `requestAnimationFrame`), em ms. */
  time: number;
}

const nextFrame = () => new Promise<number>((resolve) => requestAnimationFrame(resolve));

/**
 * Liga o movimento durante `run`. A bancada de testes roda com movimento
 * reduzido (as durações viram zero), e o fechar por arrasto só se mede com a
 * animação de verdade: as regras `prefers-reduced-motion: reduce` saem e
 * voltam no fim.
 */
export async function withMotion<T>(run: () => Promise<T>): Promise<T> {
  const removed: { sheet: CSSStyleSheet; index: number; text: string }[] = [];
  for (const sheet of Array.from(document.styleSheets)) {
    let rules: CSSRuleList;
    try {
      rules = sheet.cssRules;
    } catch {
      continue;
    }
    for (let index = rules.length - 1; index >= 0; index -= 1) {
      const rule = rules[index];
      if (rule instanceof CSSMediaRule && rule.conditionText.includes("reduced-motion: reduce")) {
        removed.push({ sheet, index, text: rule.cssText });
        sheet.deleteRule(index);
      }
    }
  }
  try {
    return await run();
  } finally {
    for (const { sheet, index, text } of removed.reverse()) sheet.insertRule(text, index);
  }
}

function pointer(target: Element, type: string, y: number, pointerType: string) {
  target.dispatchEvent(
    new PointerEvent(type, {
      bubbles: true,
      cancelable: true,
      composed: true,
      pointerId: 11,
      pointerType,
      isPrimary: true,
      clientX: 195,
      clientY: y,
      button: 0,
      buttons: type === "pointerup" ? 0 : 1,
    }),
  );
}

// O ponto e o evento de toque. O WebKit e o Firefox de mesa não deixam montar
// `Touch` (construtor ilegal ou ausente): lá vai um evento comum com as
// listas de toque postas à mão, que é o que a peça lê (`touches[0].clientY`).
function touchPoint(target: Element, y: number): Touch {
  const init = { identifier: 11, target, clientX: 195, clientY: y };
  try {
    return new Touch(init);
  } catch {
    return { ...init, pageX: 195, pageY: y, screenX: 195, screenY: y } as unknown as Touch;
  }
}

function touch(target: Element, type: string, y: number) {
  const point = touchPoint(target, y);
  const active = type === "touchend" ? [] : [point];
  const lists = { touches: active, targetTouches: active, changedTouches: [point] };
  let event: Event;
  try {
    event = new TouchEvent(type, { bubbles: true, cancelable: true, composed: true, ...lists });
  } catch {
    event = new Event(type, { bubbles: true, cancelable: true, composed: true });
    for (const [name, value] of Object.entries(lists)) {
      Object.defineProperty(event, name, { value });
    }
  }
  target.dispatchEvent(event);
}

interface DragOptions {
  /** De onde o gesto parte (a alça ou o corpo do sheet). */
  from: Element;
  /** O sheet (o popup do Dialog), medido a cada quadro. */
  sheet: HTMLElement;
  /** Quanto o dedo desce, em px. */
  distance: number;
  /** Quanto o dedo desce por quadro, em px. */
  step: number;
  pointerType: "touch" | "mouse";
}

/**
 * Arrasta para baixo, solta e devolve os quadros do começo até o sheet sair
 * (ou 800 ms depois de soltar). O toque dispara os eventos de ponteiro e de
 * toque, na ordem do navegador; o mouse, só os de ponteiro.
 */
export async function dragSheetDown({
  from,
  sheet,
  distance,
  step,
  pointerType,
}: DragOptions): Promise<SheetFrame[]> {
  const frames: SheetFrame[] = [];
  let released = false;
  let sampling = true;
  const sample = (time: number) => {
    if (!sampling) return;
    const rect = sheet.getBoundingClientRect();
    const backdrop = document.querySelector('[data-slot="drawer-overlay"]');
    const opacity = backdrop ? Number(getComputedStyle(backdrop).opacity) : 0;
    frames.push({ top: rect.top, height: rect.height, backdrop: opacity, released, time });
    requestAnimationFrame(sample);
  };
  requestAnimationFrame(sample);
  // O ponteiro sintético não é um ponteiro ativo: a captura lançaria erro.
  const capture = Element.prototype.setPointerCapture;
  Element.prototype.setPointerCapture = () => undefined;
  try {
    const start = from.getBoundingClientRect().top + 8;
    pointer(from, "pointerdown", start, pointerType);
    if (pointerType === "touch") touch(from, "touchstart", start);
    for (let moved = step; moved <= distance; moved += step) {
      await nextFrame();
      pointer(from, "pointermove", start + moved, pointerType);
      if (pointerType === "touch") touch(from, "touchmove", start + moved);
    }
    await nextFrame();
    released = true;
    pointer(from, "pointerup", start + distance, pointerType);
    if (pointerType === "touch") touch(from, "touchend", start + distance);
    const deadline = performance.now() + 800;
    while (sheet.isConnected && performance.now() < deadline) await nextFrame();
  } finally {
    sampling = false;
    Element.prototype.setPointerCapture = capture;
  }
  return frames;
}

/** Um quadro a 60 Hz, em ms. */
const FRAME_MS = 1000 / 60;

/**
 * Do último quadro antes de soltar até o sheet sair: o maior passo (px) do
 * topo entre dois quadros, o maior recuo (px que o topo subiu) e o maior
 * crescimento da altura (px), e quantas vezes algo volta atrás (o topo sobe ou
 * o fundo escurece de novo: as piscadas). Quadros do sheet já desmontado (topo e altura
 * zerados) ficam de fora.
 *
 * O passo conta por quadro de 60 Hz: com a máquina carregada, o navegador pula
 * quadros, e o topo andava 3 quadros de uma vez entre duas amostras, o que
 * parecia um salto sem ser. O passo entre amostras se divide pelos quadros
 * que passaram entre elas (pelo menos 1), e o salto de verdade, num quadro
 * só, continua aparecendo inteiro.
 */
export function releaseMotion(frames: SheetFrame[]) {
  const first = frames.findIndex((frame) => frame.released);
  const after = frames.slice(Math.max(0, first - 1)).filter((frame) => frame.height > 0);
  let maxStep = 0;
  let maxRecoil = 0;
  let maxGrowth = 0;
  let reversals = 0;
  for (let index = 1; index < after.length; index += 1) {
    const delta = after[index].top - after[index - 1].top;
    const elapsed = Math.max(1, Math.round((after[index].time - after[index - 1].time) / FRAME_MS));
    maxStep = Math.max(maxStep, delta / elapsed);
    maxRecoil = Math.max(maxRecoil, -delta);
    maxGrowth = Math.max(maxGrowth, after[index].height - after[index - 1].height);
    const darker = after[index].backdrop - after[index - 1].backdrop > 0.02;
    if (delta < -1 || darker) reversals += 1;
  }
  return { maxStep, maxRecoil, maxGrowth, reversals };
}

/** Espera o sheet parar (a entrada ou a troca de altura terminarem): três quadros iguais. */
export async function waitForRest(sheet: HTMLElement): Promise<void> {
  let last = "";
  let still = 0;
  const deadline = performance.now() + 2000;
  while (still < 3 && performance.now() < deadline) {
    await nextFrame();
    const rect = sheet.getBoundingClientRect();
    const now = `${rect.top}:${rect.height}`;
    still = now === last ? still + 1 : 0;
    last = now;
  }
}

/**
 * As alturas do sheet a cada quadro, por `duration` ms a partir de agora
 * (desde que ele aparece): para provar que a entrada só desliza, sem trocar
 * de altura no caminho.
 */
export async function sampleSheetHeights(doc: Document, duration: number): Promise<number[]> {
  const heights: number[] = [];
  const deadline = performance.now() + duration;
  while (performance.now() < deadline) {
    await nextFrame();
    const sheet = doc.querySelector('[data-slot="dialog"][data-swipe-axis]');
    if (sheet) heights.push(Math.round(sheet.getBoundingClientRect().height));
  }
  return heights;
}
