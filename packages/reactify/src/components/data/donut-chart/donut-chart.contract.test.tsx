import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { DonutChart, donutChartParts, donutChartStates } from "./donut-chart";

const categories = [
  { label: "Cafés", value: 48 },
  { label: "Chás", value: 21 },
  { label: "Sucos", value: 12 },
];

describePieceContract({
  name: "DonutChart",
  slot: "donut-chart",
  parts: donutChartParts,
  states: donutChartStates,
  // O carregando é o `Skeleton` do kit, com as partes e a guarda dele.
  subpieceSlots: ["skeleton"],
  render: (probe) => (
    <DonutChart
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Vendas por categoria"
      items={categories}
      showTable
    />
  ),
  extra: [
    () => <DonutChart label="Vendas por categoria" type="pie" legend="bottom" items={categories} />,
    () => <DonutChart label="Vendas por categoria" items={[]} />,
    () => <DonutChart label="Vendas por categoria" items={categories} loading />,
  ],
});
