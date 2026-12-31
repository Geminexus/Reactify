import type { ReactNode } from "react";

import type { ActionConfig } from "../../actions/action-menu/action-menu";

/**
 * Quem fala. `user`: a pessoa que usa a tela (fica do lado do fim).
 * `assistant`: o outro lado (o assistente, o atendente, o cliente), do lado do
 * início. `system`: um recado da conversa, centrado e sem balão ("Renata
 * entrou na conversa").
 */
export type ChatRole = "user" | "assistant" | "system";

/**
 * Em que pé a mensagem está. `sending`: a mensagem da pessoa ainda indo ao
 * servidor. `streaming`: a resposta ainda chegando (o texto cresce).
 * `error`: não foi; a mensagem mostra o motivo e o "Tentar de novo". Sem
 * `status`, a mensagem está pronta.
 */
export type ChatMessageStatus = "sending" | "streaming" | "error";

/** Um arquivo de uma mensagem. */
export interface ChatAttachment {
  /** Chave estável; sem ela, vale o `name`. */
  id?: string;
  name: string;
  /** Tamanho em bytes, escrito no formato do `locale`. */
  size?: number;
  /** Com `href`, o cartão é um link para o arquivo (pelo `linkRenderer`). */
  href?: string;
  /** Miniatura (imagem) no lugar do ícone de arquivo. */
  src?: string;
}

/** Quem escreveu, quando a conversa mostra nome e foto. */
export interface ChatAuthor {
  name: string;
  /** Foto; sem ela, as iniciais do nome. */
  src?: string;
}

/** Uma mensagem da conversa. O app é dono da lista: a peça só desenha. */
export interface ChatMessage {
  id: string;
  role: ChatRole;
  /**
   * O conteúdo. Texto: a mensagem da pessoa sai como texto, e a do outro lado
   * passa pelo `Markdown` do kit (desligue com `markdown={false}`). Nó: sai
   * como veio (passe o `textValue` para o leitor de tela).
   */
  content: ReactNode;
  status?: ChatMessageStatus;
  /** O motivo do erro (`status: "error"`). Sem ele, o texto do idioma. */
  error?: ReactNode;
  /** Quando foi escrita: a hora aparece no fim do grupo, e o dia, numa marca. */
  createdAt?: Date | string | number;
  /** Nome e foto de quem escreveu; mensagens seguidas do mesmo autor formam um grupo. */
  author?: ChatAuthor;
  attachments?: readonly ChatAttachment[];
  /** Ações desta mensagem (copiar, refazer, avaliar), depois das de `messageActions`. */
  actions?: readonly ActionConfig[];
  /** O texto da mensagem quando o `content` é um nó: é o que o leitor de tela ouve. */
  textValue?: string;
}

/** Uma linha da lista: a mensagem e o lugar dela no grupo e no dia. */
export interface ChatRow {
  message: ChatMessage;
  /** Primeira do grupo: mostra o autor. */
  first: boolean;
  /** Última do grupo: mostra a foto, a hora e fecha o grupo. */
  last: boolean;
  /** O dia desta mensagem, quando é a primeira dele: vira a marca acima. */
  day: Date | undefined;
}

function toDate(value: ChatMessage["createdAt"]): Date | undefined {
  if (value === undefined) return undefined;
  const date = value instanceof Date ? value : new Date(value);
  return Number.isNaN(date.getTime()) ? undefined : date;
}

const dayKey = (date: Date) => `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`;

const sameGroup = (a: ChatMessage, b: ChatMessage) =>
  a.role === b.role && a.role !== "system" && a.author?.name === b.author?.name;

/**
 * As linhas da conversa: mensagens seguidas do mesmo lado e do mesmo autor
 * formam um grupo, e a troca de dia abre um grupo novo com a marca do dia.
 */
export function chatRows(messages: readonly ChatMessage[]): ChatRow[] {
  let lastDay: string | undefined;
  const days = messages.map((message) => {
    const date = toDate(message.createdAt);
    const key = date ? dayKey(date) : undefined;
    const changed = key !== undefined && key !== lastDay;
    if (key !== undefined) lastDay = key;
    return changed ? date : undefined;
  });
  return messages.map((message, index) => {
    const previous = messages[index - 1];
    const next = messages[index + 1];
    const day = days[index];
    return {
      message,
      day,
      first: day !== undefined || previous === undefined || !sameGroup(previous, message),
      last: next === undefined || days[index + 1] !== undefined || !sameGroup(message, next),
    };
  });
}

/** O texto da mensagem para o leitor de tela: o `textValue` ou o conteúdo em texto. */
export function chatMessageText(message: ChatMessage): string {
  if (message.textValue !== undefined) return message.textValue;
  const { content } = message;
  return typeof content === "string" || typeof content === "number" ? String(content) : "";
}

/** A data da mensagem, ou `undefined` sem `createdAt` válido. */
export const chatMessageDate = (message: ChatMessage): Date | undefined =>
  toDate(message.createdAt);
