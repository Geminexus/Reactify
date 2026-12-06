import { Tabs } from "@geminexus/reactify";

import { storeTabs } from "./configuracoes";

export default function ByBreakpoint() {
  return (
    <div className="p-4">
      {/* #region direction */}
      <Tabs
        label="Configurações da loja"
        direction={{ base: "horizontal", lg: "vertical" }}
        tabs={storeTabs}
      />
      {/* #endregion */}
    </div>
  );
}
