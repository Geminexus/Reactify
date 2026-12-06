import { Button, Tabs } from "@geminexus/reactify";
import { useState } from "react";

import { abasDoPedido } from "./pedido";

export default function Controlado() {
  // #region controlado
  const [aba, setAba] = useState("resumo");
  // #endregion
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outlined" onClick={() => setAba("entrega")}>
          Rastrear entrega
        </Button>
        <span className="text-meta text-muted-foreground">
          Aba aberta: <code className="font-mono">{aba}</code>
        </span>
      </div>
      {/* #region tabs */}
      <Tabs label="Seções do pedido" tabs={abasDoPedido} value={aba} onValueChange={setAba} />
      {/* #endregion */}
    </div>
  );
}
