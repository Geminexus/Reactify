import { BarChart } from "@geminexus/reactify";

import { semester } from "./dados";

export default function RevenuePerMonth() {
  return (
    <div className="w-full max-w-2xl">
      {/* Uma série só: o valor sai de `getItemValue`. O eixo abrevia
          ("40 mil") e a dica e a tabela trazem o valor inteiro, em moeda. */}
      <BarChart
        label="Receita por mês"
        items={semester}
        getItemValue={(month) => month.receita}
        format="currency"
        tickFormat="compact"
        valueLabel="Receita"
        categoryLabel="Mês"
      />
    </div>
  );
}
