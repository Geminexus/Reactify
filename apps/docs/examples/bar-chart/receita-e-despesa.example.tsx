import { BarChart } from "@geminexus/reactify";

import { semester } from "./dados";

export default function RevenueAndExpenses() {
  return (
    <div className="w-full max-w-2xl">
      {/* Duas séries lado a lado. A `key` é o campo do item com o valor; a
          legenda mostra e esconde cada série no clique. */}
      <BarChart
        label="Receita e despesa por mês"
        items={semester}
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
