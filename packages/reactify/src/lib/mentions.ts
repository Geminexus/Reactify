/*
 * O texto com menções, sem React: o formato guardado (`@[Ana Lima](ana)`), a
 * leitura dele e a conta de uma edição do texto à vista sobre as menções.
 *
 * O valor do campo é um texto só. Cada menção vai escrita como
 * `<gatilho>[<rótulo>](<valor>)`; o resto é o texto como a pessoa digitou. O
 * campo mostra `@Ana Lima` e guarda `@[Ana Lima](ana)`: quem lê o valor sabe
 * quem foi mencionado sem adivinhar pelo nome, e `parseMentions` devolve o
 * texto à vista com a posição de cada menção nele.
 */

/** Uma menção dentro do texto à vista. */
export interface Mention {
  /** O caractere que abriu a menção (`@`, `#`). */
  trigger: string;
  /** O `value` da opção escolhida, em texto (o número `42` vira `"42"`). */
  value: string;
  /** O rótulo da opção, como aparece no texto depois do gatilho. */
  label: string;
  /** Onde a menção começa no texto à vista (a posição do gatilho). */
  start: number;
  /** Onde termina (a posição seguinte ao último caractere do rótulo). */
  end: number;
}

/** O valor de um campo de menções lido: o texto à vista e as menções nele. */
export interface ParsedMentions {
  /** O texto como a pessoa o vê: cada menção é o gatilho mais o rótulo (`@Ana Lima`). */
  text: string;
  /** As menções, na ordem do texto, com a posição de cada uma em `text`. */
  mentions: Mention[];
}

/** Opções de leitura do valor. */
export interface ParseMentionsOptions {
  /**
   * Os gatilhos que o campo usa. Padrão: `["@"]`, o padrão do campo. Com
   * outros (`#` para pedidos), passe a mesma lista do campo: o que não está
   * nela fica como texto.
   */
  triggers?: readonly string[];
}

const defaultTriggers: readonly string[] = ["@"];

function escapePattern(text: string): string {
  return text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

/** Um dos gatilhos, como alternativa de expressão regular (o mais longo primeiro). */
function triggerPattern(triggers: readonly string[]): string {
  return [...triggers]
    .filter((trigger) => trigger !== "")
    .sort((a, b) => b.length - a.length)
    .map(escapePattern)
    .join("|");
}

function unescape(text: string): string {
  return text.replace(/\\([\s\S])/g, "$1");
}

/**
 * Lê o valor de um campo de menções: devolve o texto à vista (`Oi, @Ana
 * Lima`) e as menções com a posição de cada uma nele. Serve para saber quem
 * foi mencionado ao enviar e para desenhar o texto depois (um link em cada
 * menção). `null`, `undefined` e `""` dão o texto vazio.
 *
 * @example
 * const { text, mentions } = parseMentions("Oi, @[Ana Lima](ana)");
 * // text: "Oi, @Ana Lima"
 * // mentions: [{ trigger: "@", value: "ana", label: "Ana Lima", start: 4, end: 13 }]
 */
export function parseMentions(
  value: string | null | undefined,
  options: ParseMentionsOptions = {},
): ParsedMentions {
  const source = value ?? "";
  const pattern = triggerPattern(options.triggers ?? defaultTriggers);
  if (source === "" || pattern === "") return { text: source, mentions: [] };
  // Uma menção, ou o gatilho seguido de `[` escapado (texto que só parece
  // menção: perde uma barra na leitura).
  const token = new RegExp(
    `(${pattern})(?:\\[((?:\\\\[\\s\\S]|[^\\]\\\\])*)\\]\\(((?:\\\\[\\s\\S]|[^)\\\\])*)\\)|(\\\\+)\\[)`,
    "g",
  );
  const mentions: Mention[] = [];
  let text = "";
  let last = 0;
  for (const match of source.matchAll(token)) {
    const [whole, trigger = "", label, mentionValue, slashes] = match;
    text += source.slice(last, match.index);
    last = match.index + whole.length;
    if (slashes !== undefined) {
      text += `${trigger}${slashes.slice(1)}[`;
      continue;
    }
    const shown = unescape(label ?? "");
    const start = text.length;
    text += trigger + shown;
    mentions.push({
      trigger,
      value: unescape(mentionValue ?? ""),
      label: shown,
      start,
      end: text.length,
    });
  }
  return { text: text + source.slice(last), mentions };
}

/**
 * Escreve uma menção no formato do valor, para montar um texto inicial ("em
 * resposta a") sem digitar a marcação à mão.
 *
 * @example
 * defaultValue={`${formatMention({ value: "ana", label: "Ana Lima" })}, pode conferir?`}
 */
export function formatMention(mention: {
  value: string | number;
  label: string;
  /** Padrão: `"@"`. */
  trigger?: string;
}): string {
  const label = mention.label.replace(/[\\\]]/g, "\\$&");
  const value = String(mention.value).replace(/[\\)]/g, "\\$&");
  return `${mention.trigger ?? "@"}[${label}](${value})`;
}

/**
 * O texto à vista e as menções de volta ao formato do valor. O texto comum
 * que parece o começo de uma menção (o gatilho seguido de `[`) ganha uma
 * barra, para a leitura devolver o mesmo texto.
 *
 * @internal
 */
export function serializeMentions(parsed: ParsedMentions, triggers: readonly string[]): string {
  const pattern = triggerPattern(triggers);
  const guard = pattern === "" ? null : new RegExp(`(${pattern})(\\\\*)\\[`, "g");
  const plain = (piece: string) => (guard ? piece.replace(guard, "$1$2\\[") : piece);
  let out = "";
  let last = 0;
  for (const mention of parsed.mentions) {
    out += plain(parsed.text.slice(last, mention.start));
    out += formatMention(mention);
    last = mention.end;
  }
  return out + plain(parsed.text.slice(last));
}

/** O que uma edição do texto à vista deu: o texto, as menções e onde fica o cursor. */
export interface MentionEdit extends ParsedMentions {
  /**
   * Onde o cursor deve ficar quando a conta mudou o texto além do que o
   * navegador fez (a menção apagada inteira); `null` deixa o cursor onde está.
   */
  caret: number | null;
}

/** O trecho trocado entre dois textos: `[start, end)` do antigo deu lugar a `inserted`. */
function changedRange(before: string, after: string, caret: number | null) {
  // O cursor fica logo depois do que entrou: o que vem depois dele é o fim
  // comum. Sem isso, apagar uma letra repetida ("aa") não diz qual das duas.
  let tail = caret === null ? -1 : after.length - caret;
  if (
    tail < 0 ||
    tail > before.length ||
    before.slice(before.length - tail) !== after.slice(caret ?? 0)
  ) {
    tail = 0;
    const limit = Math.min(before.length, after.length);
    while (tail < limit && before[before.length - 1 - tail] === after[after.length - 1 - tail]) {
      tail += 1;
    }
  }
  const limit = Math.min(before.length, after.length) - tail;
  let head = 0;
  while (head < limit && before[head] === after[head]) head += 1;
  return {
    start: head,
    end: before.length - tail,
    inserted: after.slice(head, after.length - tail),
  };
}

/**
 * Leva as menções de um texto para o texto depois de uma edição. Apagar
 * qualquer parte de uma menção apaga a menção inteira; digitar no meio dela
 * a desfaz (o texto fica, sem ser menção); o que vem depois anda junto com o
 * texto.
 *
 * @internal
 */
export function editMentions(
  before: ParsedMentions,
  after: string,
  caret: number | null,
): MentionEdit {
  if (after === before.text) return { ...before, caret: null };
  const change = changedRange(before.text, after, caret);
  const touched = (mention: Mention) =>
    change.start === change.end
      ? mention.start < change.start && mention.end > change.start
      : mention.start < change.end && mention.end > change.start;
  const hit = before.mentions.filter(touched);
  let { start, end } = change;
  let text = after;
  let nextCaret: number | null = null;
  if (change.inserted === "" && hit.length > 0) {
    // Só apagou: o corte cresce até cobrir as menções tocadas.
    start = Math.min(start, ...hit.map((mention) => mention.start));
    end = Math.max(end, ...hit.map((mention) => mention.end));
    text = before.text.slice(0, start) + before.text.slice(end);
    nextCaret = start;
  }
  const shift = change.inserted.length - (end - start);
  const mentions = before.mentions
    .filter((mention) => !hit.includes(mention))
    .map((mention) =>
      mention.start >= end
        ? { ...mention, start: mention.start + shift, end: mention.end + shift }
        : mention,
    );
  return { text, mentions, caret: nextCaret };
}

/** A consulta em andamento: o gatilho, onde ele está no texto e o que foi digitado depois. */
export interface MentionQuery {
  trigger: string;
  /** A posição do gatilho no texto à vista. */
  start: number;
  /** O texto entre o gatilho e o cursor. */
  text: string;
}

// Até onde a busca volta a partir do cursor: mais que isso não é um nome.
const QUERY_REACH = 48;
// O gatilho abre a lista no começo do texto ou depois de espaço e de abertura.
const boundary = /[\s([{"'“‘]/;

/**
 * A consulta de menção sob o cursor: o gatilho mais próximo antes dele, no
 * começo de uma palavra e na mesma linha, sem menção pronta no caminho. A
 * consulta pode ter espaço ("Ana Li"); quem decide fechar é a lista, quando
 * não há o que mostrar.
 *
 * @internal
 */
export function findMentionQuery(
  parsed: ParsedMentions,
  caret: number,
  triggers: readonly string[],
): MentionQuery | null {
  const { text, mentions } = parsed;
  const floor = Math.max(0, caret - QUERY_REACH);
  for (let index = caret - 1; index >= floor; index -= 1) {
    const char = text[index] as string;
    if (char === "\n") return null;
    // Uma menção pronta no caminho encerra a busca: o cursor está depois dela.
    if (mentions.some((mention) => index >= mention.start && index < mention.end)) return null;
    const trigger = triggers.find(
      (candidate) => candidate !== "" && text.startsWith(candidate, index),
    );
    if (trigger === undefined || index + trigger.length > caret) continue;
    if (index > 0 && !boundary.test(text[index - 1] as string)) continue;
    const query = text.slice(index + trigger.length, caret);
    if (/^\s/.test(query)) return null;
    return { trigger, start: index, text: query };
  }
  return null;
}

/** Texto sem caixa nem acento, para casar a consulta com o rótulo. */
export function foldMentionText(text: string): string {
  return text.normalize("NFD").replace(/\p{M}/gu, "").toLocaleLowerCase();
}
