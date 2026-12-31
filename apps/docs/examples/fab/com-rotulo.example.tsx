import { Fab } from "@geminexus/reactify";
import { PlusIcon } from "lucide-react";

import { PainelDePedidos } from "./painel";

export default function ComRotulo() {
  return (
    <PainelDePedidos>
      <Fab
        anchor="container"
        position="bottom-center"
        icon={<PlusIcon aria-hidden />}
        label="Novo pedido"
        extended
        href="/pedidos/novo"
      />
    </PainelDePedidos>
  );
}
