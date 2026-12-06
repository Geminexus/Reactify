import { Tabs } from "@geminexus/reactify";

import { abasDoPedido } from "./pedido";

export default function Variantes() {
  return (
    <div className="flex w-full flex-col gap-8">
      <Tabs label="Seções do pedido" tabs={abasDoPedido} />
      <Tabs
        variant="pill"
        label="Visões das faturas"
        tabs={[
          { value: "abertas", label: "Em aberto", count: 23 },
          { value: "vencidas", label: "Vencidas", count: 4 },
          { value: "pagas", label: "Pagas", count: 312 },
          { value: "canceladas", label: "Canceladas" },
        ]}
      />
    </div>
  );
}
