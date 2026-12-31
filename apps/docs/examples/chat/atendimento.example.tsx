import { Chat, type ChatMessage } from "@geminexus/reactify";
import { useState } from "react";

import { atendimento } from "./conversa";

export default function Atendimento() {
  const [mensagens, setMensagens] = useState<ChatMessage[]>(atendimento);
  return (
    <Chat
      label="Conversa com a Loja Aurora"
      className="h-[30rem]"
      messages={mensagens}
      // `attachments` liga o botão de anexar; os arquivos chegam ao `onSend`.
      attachments
      accept="image/*,.pdf"
      onSend={(texto, arquivos) =>
        setMensagens((atuais) => [
          ...atuais,
          {
            id: String(atuais.length + 1),
            role: "user",
            content: texto,
            createdAt: new Date(2026, 11, 29, 9, 20),
            attachments: arquivos.map((arquivo) => ({ name: arquivo.name, size: arquivo.size })),
          },
        ])
      }
    />
  );
}
