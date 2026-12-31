import { useEffect, useRef } from "react";

import { useAnnounce } from "../../../lib/announcer";
import { useKit } from "../../../lib/kit-provider";
import { chatMessageText, type ChatMessage, type ChatMessageStatus } from "./chat-model";

// O anúncio não lê uma resposta inteira de várias telas: o começo basta para
// a pessoa saber que chegou, e o texto todo está na lista.
const ANNOUNCE_LIMIT = 400;

// O texto que passa pelo Markdown perde as marcas antes de ser lido: o
// leitor de tela não deve ouvir "asterisco asterisco".
function spoken(text: string, markdown: boolean): string {
  const plain = markdown
    ? text
        .replace(/```[\s\S]*?(```|$)/g, " ")
        .replace(/^\s{0,3}(#{1,6}|[-*+]|\d+\.|>)\s+/gm, "")
        .replace(/(\*\*|__|~~|`)/g, "")
        .replace(/\[([^\]]*)\]\([^)]*\)/g, "$1")
    : text;
  const flat = plain.replace(/\s*\n+\s*/g, " ").trim();
  return flat.length > ANNOUNCE_LIMIT ? `${flat.slice(0, ANNOUNCE_LIMIT).trimEnd()}…` : flat;
}

/**
 * Anuncia a conversa ao leitor de tela pela região viva única do kit: a
 * mensagem nova do outro lado, uma vez; a resposta em stream, só quando
 * termina (nunca a cada pedaço); a falha, na hora. O histórico da montagem
 * e as mensagens da própria pessoa não são anunciados.
 */
export function useChatAnnounce(
  messages: readonly ChatMessage[],
  thinking: boolean,
  markdown: boolean,
): void {
  const { messages: texts } = useKit();
  const announce = useAnnounce();
  const seen = useRef<Map<string, ChatMessageStatus | "done"> | null>(null);
  const wasThinking = useRef(thinking);

  useEffect(() => {
    const current = new Map(
      messages.map((message) => [message.id, message.status ?? "done"] as const),
    );
    const previous = seen.current;
    seen.current = current;
    // A primeira leitura é o histórico: nada a anunciar.
    if (previous === null) return;
    for (const message of messages) {
      const before = previous.get(message.id);
      const now = message.status ?? "done";
      if (before === now) continue;
      if (now === "error") {
        announce(texts.chatSendFailed, { politeness: "assertive" });
      } else if (now === "done" && message.role !== "user") {
        // Chegou pronta, ou o stream dela terminou.
        const asMarkdown = markdown && typeof message.content === "string";
        const text = spoken(chatMessageText(message), asMarkdown);
        const author = message.author?.name ?? texts.chatAnswer;
        if (text !== "") announce(texts.chatMessageFrom(author, text));
      }
    }
  }, [messages, announce, texts, markdown]);

  useEffect(() => {
    if (thinking && !wasThinking.current) announce(texts.chatThinking);
    wasThinking.current = thinking;
  }, [thinking, announce, texts]);
}
