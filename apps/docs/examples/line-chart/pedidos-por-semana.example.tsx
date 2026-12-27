import { LineChart } from "@geminexus/reactify";

import { weeks } from "./dados";

export default function OrdersPerWeek() {
  return (
    <div className="w-full max-w-2xl">
      {/* Uma série só: o valor sai de `getItemValue`. Passe o ponteiro, ou
          entre com Tab e use as setas, para ler cada semana. */}
      <LineChart
        label="Pedidos por semana"
        items={weeks}
        getItemValue={(week) => week.pedidos}
        valueLabel="Pedidos"
        categoryLabel="Semana"
      />
    </div>
  );
}
