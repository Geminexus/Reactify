import { ActionMenu } from "@geminexus/reactify";

import { acoesDoPedido } from "./acoes-do-pedido";

export default function MenuDoPedido() {
  return (
    <div className="flex items-center gap-3 rounded-lg border border-border bg-card py-2 ps-4 pe-2">
      <div className="min-w-0 flex-1">
        <p className="m-0 font-semibold">Pedido PED-1042</p>
        <p className="m-0 text-meta text-muted-foreground">Padaria Estrela · 12 itens</p>
      </div>
      {/* O motivo aparece abaixo do rótulo; a ação com `show: false` não aparece. */}
      <ActionMenu label="Ações do pedido PED-1042" actions={acoesDoPedido} />
    </div>
  );
}
