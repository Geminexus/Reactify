import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Chat, chatParts, chatStates, type ChatMessage } from "./chat";

const messages: ChatMessage[] = [
  { id: "0", role: "system", content: "Renata entrou na conversa" },
  {
    id: "1",
    role: "user",
    content: "Onde está o pedido 1042?",
    createdAt: new Date(2026, 11, 28, 9, 0),
    attachments: [{ name: "nota-1042.pdf", size: 182_000 }],
  },
  {
    id: "2",
    role: "assistant",
    content: "Saiu para entrega hoje cedo.",
    createdAt: new Date(2026, 11, 28, 9, 1),
    author: { name: "Renata Souza" },
    actions: [{ id: "copy", label: "Copiar", onSelect: () => {} }],
  },
  { id: "3", role: "user", content: "Quero trocar o endereço", status: "error" },
];

describePieceContract({
  name: "Chat",
  slot: "chat",
  parts: chatParts,
  states: chatStates,
  // A peça compõe os primitivos de conversa (lista que rola, mensagem, balão,
  // marca, anexo e o campo com botões): os elementos deles ficam para a guarda deles.
  subpieceSlots: [
    "message-scroller",
    "message",
    "bubble",
    "marker",
    "attachment",
    "input-group",
    "button",
    "avatar",
    "markdown",
    "skeleton",
  ],
  // As chaves que a lista que rola lê no DOM: o id da mensagem e a âncora da rolagem.
  internalAttrs: ["data-message-id", "data-scroll-anchor"],
  render: (probe) => (
    <Chat
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz da conversa é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Conversa com o suporte"
      messages={messages}
      markdown={false}
      onSend={() => {}}
      onRetry={() => {}}
      onLoadPrevious={() => {}}
      hasPrevious
      busy
      attachments
      maxLength={500}
    />
  ),
  extra: [
    () => <Chat messages={[]} loading />,
    () => <Chat messages={[]} onSend={() => {}} suggestions={["Onde está meu pedido?"]} />,
    () => (
      <Chat messages={messages} variant="plain" disabled="Conversa encerrada" onSend={() => {}} />
    ),
  ],
});
