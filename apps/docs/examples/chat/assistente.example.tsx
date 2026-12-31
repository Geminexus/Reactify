import { Chat, toast, type ChatMessage } from "@geminexus/reactify";
import { CopyIcon } from "lucide-react";
import { useEffect, useRef, useState } from "react";

import { respostaDoAssistente } from "./conversa";

// No app, o texto chega do servidor aos pedaços; aqui, um relógio faz esse papel.
function useRespostaAosPoucos() {
  const [mensagens, setMensagens] = useState<ChatMessage[]>([]);
  const [ocupado, setOcupado] = useState(false);
  const relogio = useRef<number | undefined>(undefined);
  const parar = () => {
    window.clearInterval(relogio.current);
    setOcupado(false);
    // A resposta fica como está: sem `status`, ela conta como pronta.
    setMensagens((atuais) => atuais.map(({ status: _status, ...mensagem }) => mensagem));
  };
  useEffect(() => () => window.clearInterval(relogio.current), []);

  const enviar = (texto: string) => {
    const id = String(Date.now());
    setMensagens((atuais) => [...atuais, { id: `p-${id}`, role: "user", content: texto }]);
    setOcupado(true);
    let letras = 0;
    relogio.current = window.setInterval(() => {
      letras += 6;
      const pronto = letras >= respostaDoAssistente.length;
      const resposta: ChatMessage = {
        id: `r-${id}`,
        role: "assistant",
        content: respostaDoAssistente.slice(0, letras),
        // Enquanto chega, `streaming`; pronta, sem `status`.
        ...(pronto ? {} : { status: "streaming" }),
      };
      setMensagens((atuais) => [...atuais.filter((cada) => cada.id !== resposta.id), resposta]);
      if (pronto) {
        window.clearInterval(relogio.current);
        setOcupado(false);
      }
    }, 60);
  };
  return { mensagens, ocupado, enviar, parar };
}

export default function Assistente() {
  const { mensagens, ocupado, enviar, parar } = useRespostaAosPoucos();
  return (
    <Chat
      label="Assistente de pedidos"
      className="h-[28rem]"
      // A resposta longa do assistente corre como texto, sem balão.
      variant="plain"
      messages={mensagens}
      busy={ocupado}
      onSend={enviar}
      onStop={parar}
      placeholder="Pergunte sobre um pedido"
      empty="Pergunte sobre um pedido, uma entrega ou uma fatura."
      suggestions={["Onde está o pedido 1042?", "Quais pedidos atrasaram esta semana?"]}
      messageActions={(mensagem) =>
        mensagem.role === "assistant" && mensagem.status === undefined
          ? [
              {
                id: "copiar",
                label: "Copiar",
                icon: <CopyIcon aria-hidden />,
                onSelect: async () => {
                  await navigator.clipboard.writeText(String(mensagem.content));
                  toast.success("Resposta copiada");
                },
              },
            ]
          : []
      }
    />
  );
}
