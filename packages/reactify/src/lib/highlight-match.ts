/** Um trecho do texto: `match` diz se é onde o termo apareceu. */
export interface HighlightSegment {
  text: string;
  match: boolean;
}

/** Texto sem caixa nem acento, caractere a caractere (o tamanho pode mudar). */
function fold(char: string): string {
  return char.normalize("NFD").replace(/\p{M}/gu, "").toLowerCase();
}

const MARK_AT_START = /^\p{M}+/u;

/**
 * Divide `text` nos trechos que casam com `query` e nos que não casam, sem
 * diferenciar caixa nem acento ("pao" marca "Pão"). Os trechos juntos dão o
 * texto original, com os índices dele (também com acento decomposto). Termo
 * vazio, ou só de espaços, não marca nada. Alimenta o `Highlight` e serve a
 * quem desenha o próprio item.
 *
 * @example
 * highlightMatch("Pão de queijo", "pao");
 * // [{ text: "Pão", match: true }, { text: " de queijo", match: false }]
 */
export function highlightMatch(text: string, query: string): HighlightSegment[] {
  if (text === "") return [];
  const needle = [...query.trim()].map(fold).join("");
  if (needle === "") return [{ text, match: false }];

  // Texto dobrado, com o índice original (em unidades UTF-16) de cada unidade
  // dobrada; um caractere pode virar zero (marca combinante) ou várias unidades.
  let folded = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let index = 0;
  for (const char of text) {
    const piece = fold(char);
    for (let i = 0; i < piece.length; i += 1) {
      starts.push(index);
      ends.push(index + char.length);
    }
    folded += piece;
    index += char.length;
  }

  const parts: HighlightSegment[] = [];
  let cursor = 0;
  let from = 0;
  for (;;) {
    const found = folded.indexOf(needle, from);
    if (found === -1) break;
    const start = starts[found] ?? 0;
    let end = ends[found + needle.length - 1] ?? text.length;
    // A marca combinante logo depois do último caractere casado fica no trecho.
    end += MARK_AT_START.exec(text.slice(end))?.[0].length ?? 0;
    if (start >= cursor) {
      if (start > cursor) parts.push({ text: text.slice(cursor, start), match: false });
      parts.push({ text: text.slice(start, end), match: true });
      cursor = end;
    }
    from = found + needle.length;
  }
  if (cursor < text.length) parts.push({ text: text.slice(cursor), match: false });
  return parts.length > 0 ? parts : [{ text, match: false }];
}
