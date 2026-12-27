import { BarChart } from "@geminexus/reactify";

import { ordersByStatus } from "./dados";

export default function OrdersByStatus() {
  return (
    <div className="w-full max-w-2xl">
      {/* `stacked` empilha as séries numa barra por mês: a altura é o total
          de pedidos e as cores, a parte de cada estado. */}
      <BarChart
        label="Pedidos por mês, pelo estado final"
        items={ordersByStatus}
        series={[
          { key: "entregues", label: "Entregues", color: "success" },
          { key: "emRota", label: "Em rota", color: "progress" },
          { key: "cancelados", label: "Cancelados", color: "danger" },
        ]}
        stacked
        valueLabels
        legend="top"
        categoryLabel="Mês"
      />
    </div>
  );
}
