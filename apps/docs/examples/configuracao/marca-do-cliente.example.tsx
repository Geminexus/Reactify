import { Button, useKitConfig } from "@geminexus/reactify";
import { useState } from "react";

import { PedidoCard } from "./pedido-card";

const customers = [
  { name: "Padaria Trigo Fino", brand: "#b45309" },
  { name: "Mercado Boa Safra", brand: "#15803d" },
  { name: "Ótica Lente Clara", brand: "#7c3aed" },
];

export default function MarcaDoCliente() {
  // #region update
  const { config, updateConfig, resetConfig } = useKitConfig();
  // #endregion
  const [customer, setCustomer] = useState(customers[0].name);
  return (
    <div className="flex w-full flex-col gap-4 p-4">
      <div className="flex flex-wrap items-center gap-2">
        {customers.map((item) => (
          <Button
            key={item.name}
            variant={item.name === customer ? "flat" : "outlined"}
            onClick={() => {
              setCustomer(item.name);
              // #region tenant
              updateConfig({ brand: item.brand, radius: "lg" });
              // #endregion
            }}
          >
            {item.name}
          </Button>
        ))}
        <Button variant="text" onClick={resetConfig}>
          Marca do kit
        </Button>
      </div>
      <PedidoCard cliente={customer} />
      <p className="m-0 text-meta text-muted-foreground">
        marca em vigor <code className="font-mono">{config.brand ?? "padrão do kit"}</code>
      </p>
    </div>
  );
}
