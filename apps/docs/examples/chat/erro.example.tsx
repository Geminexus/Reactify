import { Chat, type ChatMessage } from "@geminexus/reactify";
import { useState } from "react";

import { atendimento } from "./conversa";

export default function Erro() {
  const [mensagens, setMensagens] = useState<ChatMessage[]>([
    ...atendimento.slice(1, 3),
    {
      id: "falhou",
      role: "user",
      content: "Pode trocar o endereço de entrega?",
      // `error`: a mensagem fica na lista, com o motivo e o "Tentar de novo".
      status: "error",
      error: "Sem conexão. A mensagem não foi enviada.",
    },
  ]);
  // O app marca a mensagem: enviando, e depois pronta (ou com erro de novo).
  const marcar = (id: string, status?: ChatMessage["status"]) =>
    setMensagens((atuais) =>
      atuais.map(({ status: _status, error: _error, ...mensagem }) =>
        mensagem.id === id && status ? { ...mensagem, status } : mensagem,
      ),
    );
  return (
    <Chat
      label="Conversa com a Loja Aurora"
      className="h-96"
      messages={mensagens}
      onSend={(texto) =>
        setMensagens((atuais) => [
          ...atuais,
          { id: String(atuais.length + 1), role: "user", content: texto },
        ])
      }
      onRetry={(mensagem) => {
        marcar(mensagem.id, "sending");
        window.setTimeout(() => marcar(mensagem.id), 900);
      }}
    />
  );
}
