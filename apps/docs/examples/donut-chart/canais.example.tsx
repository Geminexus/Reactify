import { DonutChart, toast } from "@geminexus/reactify";

import { ordersByChannel } from "./dados";

export default function OrdersByChannel() {
  return (
    <div className="w-full max-w-md">
      {/* A legenda embaixo, com a contagem no lugar da porcentagem, e a cor
          de cada fatia escolhida pelo app. Clicar numa fatia filtra a lista. */}
      <DonutChart
        label="Pedidos do mês por canal"
        items={ordersByChannel}
        getItemColor={(_, index) => (["primary", "progress", "success", "neutral"] as const)[index]}
        legend="bottom"
        legendValues="value"
        centerLabel="Pedidos"
        valueLabel="Pedidos"
        categoryLabel="Canal"
        onItemClick={(channel) => toast(`Filtrar por ${channel.label}`)}
      />
    </div>
  );
}
