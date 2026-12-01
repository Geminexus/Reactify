/**
 * Prepara um Markdown que ainda está chegando (stream) para renderizar sem
 * quebrar o layout nem fazer piscar o que já apareceu. Só mexe no fim do
 * texto, no que está pela metade:
 *
 * - cerca de código aberta: fecha a cerca, para o trecho já recebido aparecer
 *   como código desde o primeiro pedaço (não como parágrafo que depois "vira"
 *   código);
 * - cerca de fechamento sendo digitada ("`", "``" dentro do bloco): segura a
 *   linha, que senão apareceria como código e sumiria no pedaço seguinte;
 * - abertura de cerca sem quebra de linha ("``", "```py"): segura a linha até
 *   a linguagem chegar inteira;
 * - linha só de traços ou iguais logo abaixo de texto ("-", "- ", "=="):
 *   segura a linha, que senão faria o parágrafo de cima piscar como título;
 * - tabela sem a linha separadora completa: segura o cabeçalho, que senão
 *   apareceria como parágrafo com barras e depois pularia para tabela.
 *
 * O texto segurado volta assim que a linha se completa; com o stream
 * encerrado, o Markdown é renderizado como veio.
 */
export function closePartialMarkdown(source: string): string {
  const lines = source.split("\n");
  // Com o texto terminando em "\n", a última posição é vazia e completa; senão,
  // a última linha ainda está sendo escrita.
  const lastIndex = lines.length - 1;
  const lastIncomplete = lines[lastIndex] !== "";

  const fence = openFence(lines);

  if (fence) {
    if (fence.line === lastIndex && lastIncomplete) {
      // A própria abertura está pela metade: some até a quebra de linha.
      return holdPartialTable([...lines.slice(0, lastIndex), ""], false);
    }
    const body =
      lastIncomplete && isClosingInProgress(lines[lastIndex], fence.marker[0])
        ? lines.slice(0, lastIndex)
        : lines;
    const text = trimTrailingNewline(body.join("\n"));
    return `${text}\n${fence.marker}`;
  }

  // Traços ou iguais sob uma linha de texto viram título (setext) até o
  // próximo caractere desfazer ("-" vira item de lista): segura a linha.
  const setextInProgress =
    lastIncomplete &&
    SETEXT_IN_PROGRESS.test(lines[lastIndex]) &&
    lastIndex > 0 &&
    lines[lastIndex - 1].trim() !== "";
  if (setextInProgress || (lastIncomplete && OPENING_IN_PROGRESS.test(lines[lastIndex]))) {
    // Troca a linha pela metade pela posição vazia: o texto volta a terminar em "\n".
    return holdPartialTable([...lines.slice(0, lastIndex), ""], false);
  }
  return holdPartialTable(lines, lastIncomplete);
}

const FENCE_OPEN = /^ {0,3}(`{3,}|~{3,})(.*)$/;
// "`", "``" ou a abertura com a linguagem ainda chegando ("```ts", "~~~").
const OPENING_IN_PROGRESS = /^ {0,3}(?:[`~]{1,2}|`{3,}[^`]*|~{3,}.*)$/;
const SETEXT_IN_PROGRESS = /^ {0,3}(?:-+|=+)[ \t]*$/;
const TABLE_DELIMITER = /^\s*\|?\s*:?-+:?\s*(?:\|\s*:?-+:?\s*)*\|?\s*$/;
const DELIMITER_PREFIX = /^[\s|:-]*$/;

interface Fence {
  /** Linha da abertura. */
  line: number;
  /** A sequência que abre (e fecha) a cerca, como "```" ou "~~~~". */
  marker: string;
}

/** A cerca que continua aberta no fim do texto, se houver. */
function openFence(lines: string[]): Fence | undefined {
  let open: Fence | undefined;
  lines.forEach((line, index) => {
    if (open) {
      if (isClosingFence(line, open.marker)) open = undefined;
      return;
    }
    const match = FENCE_OPEN.exec(line);
    if (!match) return;
    const [, marker, info] = match;
    // Na cerca de crases, a linguagem não pode conter crase (é código inline).
    if (marker[0] === "`" && info.includes("`")) return;
    open = { line: index, marker };
  });
  return open;
}

function isClosingFence(line: string, marker: string): boolean {
  const match = /^ {0,3}(`+|~+)\s*$/.exec(line);
  return Boolean(match && match[1][0] === marker[0] && match[1].length >= marker.length);
}

function isClosingInProgress(line: string, char: string): boolean {
  const match = /^ {0,3}(`+|~+)\s*$/.exec(line);
  return Boolean(match && match[1][0] === char);
}

function trimTrailingNewline(text: string): string {
  return text.endsWith("\n") ? text.slice(0, -1) : text;
}

/**
 * Segura o cabeçalho de uma tabela no fim do texto enquanto a linha
 * separadora não chega completa. Linhas com barra que não viram tabela (três
 * ou mais sem separadora) aparecem como vieram.
 */
function holdPartialTable(lines: string[], lastIncomplete: boolean): string {
  // Sem a posição vazia do "\n" final, a corrida de linhas com barra fica no fim.
  const end = lastIncomplete ? lines.length : lines.length - 1;
  let start = end;
  while (start > 0 && lines[start - 1].trim().startsWith("|")) start -= 1;
  const run = lines.slice(start, end);

  const hold =
    run.length === 1 ||
    (run.length === 2 &&
      DELIMITER_PREFIX.test(run[1]) &&
      !isCompleteDelimiter(run, lastIncomplete));

  if (!hold) return lines.join("\n");
  return lines.slice(0, start).join("\n");
}

function isCompleteDelimiter(run: string[], lastIncomplete: boolean): boolean {
  return !lastIncomplete && TABLE_DELIMITER.test(run[1]) && cellCount(run[1]) === cellCount(run[0]);
}

function cellCount(row: string): number {
  const inner = row
    .trim()
    .replace(/^\|/, "")
    .replace(/(?<!\\)\|$/, "");
  return inner.split(/(?<!\\)\|/).length;
}
