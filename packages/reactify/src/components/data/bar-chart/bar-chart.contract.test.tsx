import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { BarChart, barChartParts, barChartStates } from "./bar-chart";

const months = [
  { label: "Jan", receita: 42_000, despesa: 31_000 },
  { label: "Fev", receita: 48_200, despesa: 29_500 },
  { label: "Mar", receita: 45_100, despesa: 33_200 },
];
const series = [
  { key: "receita", label: "Receita" },
  { key: "despesa", label: "Despesa", color: "warning" as const },
];

describePieceContract({
  name: "BarChart",
  slot: "bar-chart",
  parts: barChartParts,
  states: barChartStates,
  // O carregando é o `Skeleton` do kit, com as partes e a guarda dele.
  subpieceSlots: ["skeleton"],
  render: (probe) => (
    <BarChart
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Receita e despesa por mês"
      items={months}
      series={series}
      format="currency"
      valueLabels
      showTable
    />
  ),
  extra: [
    () => (
      <BarChart
        label="Mais vendidos"
        direction="horizontal"
        stacked
        valueLabels
        items={months}
        series={series}
      />
    ),
    () => <BarChart label="Pedidos por mês" items={[]} />,
    () => <BarChart label="Pedidos por mês" items={[{ label: "Jan", value: 12 }]} loading />,
  ],
});
