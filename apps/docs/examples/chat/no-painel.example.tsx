import { Card, Chat, DescriptionList, SplitLayout, type ChatMessage } from "@geminexus/reactify";
import { useState } from "react";

import { atendimento } from "./conversa";

export default function NoPainel() {
  const [mensagens, setMensagens] = useState<ChatMessage[]>(atendimento);
  return (
    <SplitLayout
      asideWidth="96"
      aside={
        // O painel dá a altura; a conversa ocupa o que sobra (`min-h-0 flex-1`), só a
        // lista rola e o campo fica preso embaixo.
        <section
          aria-labelledby="titulo-da-conversa"
          className="flex h-[32rem] flex-col gap-3 rounded-xl border border-border bg-card p-4"
        >
          <h2 id="titulo-da-conversa" className="m-0 text-title font-semibold">
            Conversa
          </h2>
          <Chat
            label="Conversa sobre o pedido 1042"
            className="min-h-0 flex-1"
            messages={mensagens}
            onSend={(texto) =>
              setMensagens((atuais) => [
                ...atuais,
                { id: String(atuais.length + 1), role: "user", content: texto },
              ])
            }
          />
        </section>
      }
    >
      <Card title="Pedido 1042" subtitle="Mercado Bom Preço">
        <DescriptionList
          items={[
            { label: "Situação", value: "Em troca" },
            { label: "Itens", value: "12" },
            { label: "Total", value: "R$ 1.304,80" },
            { label: "Entrega", value: "29/12, Centro" },
          ]}
        />
      </Card>
    </SplitLayout>
  );
}
