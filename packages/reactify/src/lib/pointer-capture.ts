/**
 * Captura o ponteiro no elemento, para o soltar chegar a ele mesmo com o
 * ponteiro já longe. Interno. A captura é um reforço: se o motor a recusar
 * (o ponteiro já subiu num toque rápido, ou o evento é sintético e o id não
 * está ativo, caso em que o Firefox lança `NotFoundError`), o gesto segue
 * sem ela em vez de estourar no meio do `pointerdown`.
 */
export function capturePointer(element: Element, pointerId: number): void {
  try {
    element.setPointerCapture?.(pointerId);
  } catch {
    // Sem captura: os eventos seguem chegando enquanto o ponteiro está sobre o elemento.
  }
}
