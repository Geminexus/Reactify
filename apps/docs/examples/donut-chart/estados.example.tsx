import { ButtonToggle, DonutChart, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { salesByCategory } from "./dados";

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
    <Stack gap="md" className="w-full max-w-md">
      <ButtonToggle
        label="Estado do gráfico"
        items={states}
        value={state}
        onValueChange={setState}
        mandatory
      />
      <DonutChart
        label="Vendas do mês por categoria"
        loading={current === "carregando"}
        items={current === "vazio" ? [] : salesByCategory}
        empty="Nenhuma venda neste mês."
        showTable={current === "tabela"}
        format="currency"
        valueLabel="Vendas"
      />
    </Stack>
  );
}
