import { DonutChart } from "@geminexus/reactify";

import { ordersByChannel } from "./dados";

export default function ChannelsPie() {
  return (
    <div className="w-full max-w-md">
      {/* `type="pie"` fecha o miolo: sem total no centro, só as fatias. */}
      <DonutChart
        label="Pedidos do mês por canal"
        type="pie"
        size={160}
        items={ordersByChannel}
        valueLabel="Pedidos"
        categoryLabel="Canal"
      />
    </div>
  );
}
