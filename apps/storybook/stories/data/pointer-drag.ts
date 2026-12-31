import { expect, waitFor, type userEvent } from "storybook/test";

// O arrasto por ponteiro nas stories com `play` (a `List` reordenável e o
// `Kanban`): eventos de ponteiro da `user-event` com as coordenadas lidas do
// layout de verdade, no navegador. O motor de arrasto do kit ouve o
// `pointerdown` no item e o `pointermove`/`pointerup` no documento; a posição
// de soltar sai do `getBoundingClientRect`, que só existe com layout.

type User = ReturnType<typeof userEvent.setup>;

interface Point {
  clientX: number;
  clientY: number;
}

/** O ponteiro do arrasto: o mouse ou um dedo. */
export type DragPointer = "mouse" | "touch";

const KEYS = {
  mouse: { press: "[MouseLeft>]", release: "[/MouseLeft]", name: "mouse" },
  touch: { press: "[TouchA>]", release: "[/TouchA]", name: "TouchA" },
} as const;

/** O centro do elemento, em coordenadas da janela. */
export function centerOf(element: Element): Point {
  const box = element.getBoundingClientRect();
  return { clientX: box.left + box.width / 2, clientY: box.top + box.height / 2 };
}

/** A cópia que segue o ponteiro, marcada com o atributo da peça. */
export function ghostOf(element: Element, attribute: string): HTMLElement | null {
  return element.ownerDocument.querySelector<HTMLElement>(`[${attribute}]`);
}

/**
 * Aperta em `from` e leva o ponteiro até `to`, em passos, sem soltar. O
 * motor anda quadro a quadro: a espera é pela cópia já no destino, não por
 * tempo.
 */
export async function dragTo(
  user: User,
  from: Element,
  to: Point,
  { pointer = "mouse", ghost }: { pointer?: DragPointer; ghost?: string } = {},
): Promise<void> {
  const start = centerOf(from);
  const keys = KEYS[pointer];
  await user.pointer({ keys: keys.press, target: from, coords: start });
  const steps = 4;
  for (let step = 1; step <= steps; step += 1) {
    await user.pointer({
      pointerName: keys.name,
      target: from,
      coords: {
        clientX: start.clientX + ((to.clientX - start.clientX) * step) / steps,
        clientY: start.clientY + ((to.clientY - start.clientY) * step) / steps,
      },
    });
  }
  if (ghost === undefined) return;
  // A cópia chegou: o motor já leu a última posição e calculou onde soltar.
  const dx = Math.round(to.clientX - start.clientX);
  const dy = Math.round(to.clientY - start.clientY);
  await waitFor(() => {
    // Na `List`, quem anda é o contêiner em volta da cópia.
    const copy = ghostOf(from, ghost);
    const transform = copy?.style.transform || copy?.parentElement?.style.transform || "";
    const [x = NaN, y = NaN] = (transform.match(/-?\d+(\.\d+)?/g) ?? []).map(Number);
    expect([Math.round(x), Math.round(y)]).toEqual([dx, dy]);
  });
}

/** Solta o ponteiro onde ele está. */
export async function drop(user: User, pointer: DragPointer = "mouse"): Promise<void> {
  await user.pointer({ keys: KEYS[pointer].release });
}
