import { DonutChart } from "@geminexus/reactify";

import { salesByCategory } from "./dados";

export default function SalesByCategory() {
  return (
    <div className="w-full max-w-md">
      {/* O total fica no miolo, no `format` pedido, e a legenda traz a
          participação de cada categoria. */}
      <DonutChart
        label="Vendas do mês por categoria"
        items={salesByCategory}
        format="currency"
        centerLabel="Vendas no mês"
        valueLabel="Vendas"
      />
    </div>
  );
}
