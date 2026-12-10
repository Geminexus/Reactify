import { useElementMeasure } from "../../../lib/resize-store";

const measureClipped = (element: Element) =>
  element.scrollWidth > element.clientWidth || element.scrollHeight > element.clientHeight;

/**
 * O elemento está cortado (o texto não cabe)? A medida acompanha a largura,
 * para a troca de layout (tabela ↔ cartão, girar o celular) mudar o corte.
 */
export function useIsClipped(element: HTMLElement | null, content: unknown): boolean {
  // Pelo observer compartilhado do kit: uma tabela cheia de células cortadas
  // não cria um observer por célula.
  return useElementMeasure(element, measureClipped, false, [content]);
}
