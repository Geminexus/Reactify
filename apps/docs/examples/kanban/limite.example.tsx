import { Kanban, toast, type KanbanColumn } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { moverPedido, pedidos } from "./pedidos";

const etapas: KanbanColumn[] = [
  {
    id: "novo",
    title: "Novos",
    // A ação do cabeçalho: criar um cartão já nesta coluna.
    action: {
      label: "Novo pedido",
      icon: <PlusIcon aria-hidden />,
      onSelect: () => toast("Novo pedido"),
    },
  },
  // O limite avisa (a contagem muda de cor ao passar), não barra.
  { id: "separacao", title: "Em separação", limit: 2 },
  { id: "entrega", title: "Saiu para entrega", empty: "Nenhum pedido na rua." },
  // A coluna fechada diz o porquê e não recebe cartão; os dela ainda saem.
  { id: "entregue", title: "Entregues", disabled: "Fechamento do dia em curso" },
];

const itens = pedidos.map((pedido) =>
  pedido.id === "1036" ? { ...pedido, column: "separacao" } : pedido,
);

export default function LimitePorColuna() {
  const [atuais, setAtuais] = useState(itens);
  return (
    <Kanban
      label="Pedidos por etapa, com limite"
      columns={etapas}
      items={atuais}
      onItemMove={({ item, to, index }) => setAtuais(moverPedido(atuais, item.id, to, index))}
    />
  );
}
