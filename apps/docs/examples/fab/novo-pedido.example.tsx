import { Fab } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";
import { useState } from "react";

import { PainelDePedidos, pedidosDoDia } from "./painel";

export default function NovoPedido() {
  const [pedidos, setPedidos] = useState(pedidosDoDia);
  const criar = () =>
    setPedidos((atuais) => [
      { id: (atuais[0]?.id ?? 1042) + 1, resumo: "Cliente novo, 1 item" },
      ...atuais,
    ]);
  return (
    <PainelDePedidos pedidos={pedidos}>
      {/* Preso ao painel (`relative`); num app, o padrão o prende à janela. */}
      <Fab anchor="container" icon={<PlusIcon aria-hidden />} label="Novo pedido" onClick={criar} />
    </PainelDePedidos>
  );
}
