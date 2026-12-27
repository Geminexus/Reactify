import { ButtonToggle, LineChart, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { weeks } from "./dados";

const states = [
  { value: "dados", label: "Com dados" },
  { value: "carregando", label: "Carregando" },
  { value: "vazio", label: "Vazio" },
  { value: "tabela", label: "Com a tabela" },
];

export default function ChartStates() {
  const [state, setState] = useState(["dados"]);
  const current = state[0];
  return (
    <Stack gap="md" className="w-full max-w-2xl">
      <ButtonToggle
        label="Estado do gráfico"
        items={states}
        value={state}
        onValueChange={setState}
        mandatory
      />
      <LineChart
        label="Pedidos por semana"
        loading={current === "carregando"}
        items={current === "vazio" ? [] : weeks.slice(0, 6)}
        getItemValue={(week) => week.pedidos}
        empty="Nenhum pedido neste período."
        showTable={current === "tabela"}
        valueLabel="Pedidos"
        categoryLabel="Semana"
      />
    </Stack>
  );
}
