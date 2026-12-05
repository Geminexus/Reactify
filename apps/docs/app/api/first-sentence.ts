/**
 * A 1ª frase do TSDoc de uma peça, numa linha: o 1º parágrafo, sem quebras,
 * até o primeiro ponto final. Sem dependência do Vite: a config (o plugin da
 * lista de peças) também a usa.
 */
export function firstSentence(description: string): string {
  const paragraph = description
    .split(/\n\s*\n/)[0]
    .replace(/\s*\n\s*/g, " ")
    .trim();
  return paragraph.split(/(?<=[.!?])\s/)[0] ?? "";
}
