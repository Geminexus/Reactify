import { Kanban, type KanbanColumn, type KanbanItem } from "@geminexus/reactify";
import { useState } from "react";

import { moverPedido } from "./pedidos";

const etapas: KanbanColumn[] = [
  { id: "recebido", title: "Recebido" },
  { id: "pagamento", title: "Aguardando pagamento" },
  { id: "separacao", title: "Em separação" },
  { id: "embalagem", title: "Embalagem" },
  { id: "transporte", title: "Com a transportadora" },
  { id: "entregue", title: "Entregue" },
];

// Muitos cartões na primeira coluna: com altura fixa no quadro, ela rola por dentro.
const pedidos: KanbanItem[] = Array.from({ length: 14 }, (_, index) => ({
  id: String(2100 + index),
  column: index < 8 ? "recebido" : (etapas[(index % 5) + 1]?.id ?? "entregue"),
  label: `Pedido ${2100 + index}`,
  description: index % 2 === 0 ? "Retirada na loja" : "Entrega em domicílio",
}));

export default function MuitasColunas() {
  const [itens, setItens] = useState(pedidos);
  return (
    <Kanban
      // Altura fixa: cada coluna rola os cartões por dentro.
      className="h-96"
      label="Pedidos da operação"
      columns={etapas}
      items={itens}
      onItemMove={({ item, to, index }) => setItens(moverPedido(itens, item.id, to, index))}
    />
  );
}
