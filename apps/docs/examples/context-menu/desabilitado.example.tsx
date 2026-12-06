import { ContextMenu, SwitchField } from "@geminexus/reactify";
import { useState } from "react";

import { acoesDoPedido } from "./acoes";

export default function EdicaoBloqueada() {
  const [fechado, setFechado] = useState(true);
  return (
    <div className="flex w-full max-w-md flex-col gap-3">
      <SwitchField label="Caixa do dia fechado" value={fechado} onChange={setFechado} />
      {/* Com `disabled`, o clique direito volta a abrir o menu do navegador. */}
      <ContextMenu actions={acoesDoPedido("PED-1045", true)} disabled={fechado}>
        <div className="rounded-lg border border-border bg-card p-4">
          <p className="m-0 font-semibold tabular-nums">PED-1045</p>
          <p className="m-0 text-meta text-muted-foreground">
            {fechado
              ? "Caixa fechado: o pedido não muda até amanhã."
              : "Clique com o botão direito para ver as ações."}
          </p>
        </div>
      </ContextMenu>
    </div>
  );
}
