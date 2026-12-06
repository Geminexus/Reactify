import { Button, Tabs } from "@geminexus/reactify";
import { useState } from "react";

import { orderTabs } from "./pedido";

export default function Controlled() {
  // #region controlado
  const [tab, setTab] = useState("resumo");
  // #endregion
  return (
    <div className="flex w-full flex-col gap-3">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="outlined" onClick={() => setTab("entrega")}>
          Rastrear entrega
        </Button>
        <span className="text-meta text-muted-foreground">
          Aba aberta: <code className="font-mono">{tab}</code>
        </span>
      </div>
      {/* #region tabs */}
      <Tabs label="Seções do pedido" tabs={orderTabs} value={tab} onValueChange={setTab} />
      {/* #endregion */}
    </div>
  );
}
