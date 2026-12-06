import { Chip, Tabs } from "@geminexus/reactify";
import { RotateCcwIcon } from "lucide-react";

import { orderTabs } from "./pedido";

export default function WithBadge() {
  return (
    <Tabs
      label="Seções do pedido"
      tabs={[
        ...orderTabs.slice(0, 3),
        {
          value: "devolucoes",
          label: "Devoluções",
          icon: <RotateCcwIcon aria-hidden />,
          content: <p className="pt-4 text-body">Peça a devolução de um item em até 30 dias.</p>,
        },
      ]}
      // #region slot
      slots={{
        tab: ({ tab }, renderDefault) => (
          <>
            {renderDefault()}
            {tab.value === "devolucoes" && (
              <Chip variant="tonal" color="primary" density="compact">
                Novo
              </Chip>
            )}
          </>
        ),
      }}
      // #endregion
    />
  );
}
