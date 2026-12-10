const alphanumeric = /[\p{L}\p{N}]/u;

// O segmentador de grafemas, criado sob demanda (`null` sem `Intl.Segmenter`).
let segmenter: Intl.Segmenter | null | undefined;

/** Separa em grafemas (`Intl.Segmenter`); sem ele, em pontos de código. */
function graphemes(text: string): string[] {
  if (segmenter === undefined) {
    segmenter =
      typeof Intl !== "undefined" && "Segmenter" in Intl
        ? new Intl.Segmenter(undefined, { granularity: "grapheme" })
        : null;
  }
  if (segmenter) return Array.from(segmenter.segment(text), (part) => part.segment);
  return Array.from(text);
}

/** O primeiro grafema da palavra que começa em letra ou número. */
function firstLetter(word: string): string | undefined {
  return graphemes(word).find((grapheme) => alphanumeric.test(grapheme));
}

/**
 * Iniciais de um nome: a primeira letra da primeira e da última palavra, em
 * caixa alta no `locale`. Pula o que não é letra nem número ("(Ana) Paula"
 * vira "AP") e conta grafemas, não unidades UTF-16 ("Élio" vira "É").
 * Nome de uma palavra dá uma letra; nome vazio dá `""`.
 *
 * @example
 * initials("Maria da Silva", "pt-BR"); // "MS"
 * initials("Mercado Central", "pt-BR", { max: 1 }); // "M"
 */
export function initials(name: string, locale: string, options?: { max?: 1 | 2 }): string {
  const letters = name
    .split(/\s+/)
    .map(firstLetter)
    .filter((letter): letter is string => letter !== undefined);
  if (letters.length === 0) return "";
  const picked =
    options?.max === 1 || letters.length === 1
      ? [letters[0]]
      : [letters[0], letters[letters.length - 1]];
  return picked.join("").toLocaleUpperCase(locale);
}
