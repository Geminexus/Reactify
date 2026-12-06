import { Tabs } from "@geminexus/reactify";

import { abasDaLoja } from "./configuracoes";

export default function PorBreakpoint() {
  return (
    <div className="p-4">
      {/* #region direction */}
      <Tabs
        label="Configurações da loja"
        direction={{ base: "horizontal", lg: "vertical" }}
        tabs={abasDaLoja}
      />
      {/* #endregion */}
    </div>
  );
}
