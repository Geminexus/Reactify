import { ButtonToggle, Chat } from "@geminexus/reactify";
import { useState } from "react";

import { atendimento } from "./conversa";

type Estado = "carregando" | "vazio" | "leitura" | "encerrada";

export default function Estados() {
  const [estado, setEstado] = useState<Estado>("carregando");
  const comMensagens = estado === "leitura" || estado === "encerrada";
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Estado da conversa"
        density="compact"
        mandatory
        className="self-start"
        value={[estado]}
        onValueChange={([proximo]) => proximo && setEstado(proximo as Estado)}
        items={[
          { value: "carregando", label: "Carregando" },
          { value: "vazio", label: "Vazio" },
          { value: "leitura", label: "Só leitura" },
          { value: "encerrada", label: "Encerrada" },
        ]}
      />
      <Chat
        label="Conversa com a Loja Aurora"
        className="h-96"
        messages={comMensagens ? atendimento : []}
        // `loading` sem mensagens desenha o esqueleto do histórico.
        loading={estado === "carregando"}
        empty="Nenhuma conversa com esta loja ainda."
        suggestions={["Quero falar sobre um pedido", "Preciso da segunda via da fatura"]}
        // Sem `onSend`, a conversa é só leitura: o campo não aparece.
        onSend={estado === "leitura" ? undefined : () => {}}
        // `disabled` em texto é o motivo, mostrado junto do campo.
        disabled={estado === "encerrada" ? "Conversa encerrada em 29/12" : false}
      />
    </div>
  );
}
