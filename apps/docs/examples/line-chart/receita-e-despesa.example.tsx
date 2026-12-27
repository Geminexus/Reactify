import { LineChart } from "@geminexus/reactify";

import { year } from "./dados";

export default function RevenueAndExpenses() {
  return (
    <div className="w-full max-w-2xl">
      {/* `type="area"` preenche até a base (o eixo parte do zero) e dá peso
          ao volume. A legenda mostra e esconde cada série. */}
      <LineChart
        label="Receita e despesa por mês"
        type="area"
        items={year}
        series={[
          { key: "receita", label: "Receita" },
          { key: "despesa", label: "Despesa", color: "warning" },
        ]}
        format="currency"
        tickFormat="compact"
        categoryLabel="Mês"
      />
    </div>
  );
}
