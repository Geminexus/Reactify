import { BarChart, ButtonToggle, Stack } from "@geminexus/reactify";
import { useState } from "react";

import { semester } from "./dados";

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
      <BarChart
        label="Receita por mês"
        // Carregando, o esqueleto ocupa a altura do desenho; sem itens, o
        // `empty` diz o que falta, no lugar do texto padrão do kit.
        loading={current === "carregando"}
        items={current === "vazio" ? [] : semester}
        getItemValue={(month) => month.receita}
        empty="Nenhuma venda registrada neste período."
        // A tabela de dados fica à vista com `showTable`; sem ela, é só do leitor de tela.
        showTable={current === "tabela"}
        format="currency"
        tickFormat="compact"
        valueLabel="Receita"
        categoryLabel="Mês"
      />
    </Stack>
  );
}
