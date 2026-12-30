import { Kanban } from "@geminexus/reactify";
import { useState } from "react";

import { etapas, moverPedido, pedidos } from "./pedidos";

export default function PedidosPorEtapa() {
  const [itens, setItens] = useState(pedidos);
  return (
    <Kanban
      label="Pedidos por etapa"
      columns={etapas}
      items={itens}
      // O app é dono dos dados: ao soltar, grava a coluna e a posição.
      onItemMove={({ item, to, index }) => setItens(moverPedido(itens, item.id, to, index))}
    />
  );
}
