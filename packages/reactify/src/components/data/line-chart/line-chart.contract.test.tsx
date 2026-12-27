import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { LineChart, lineChartParts, lineChartStates } from "./line-chart";

const weeks = [
  { label: "S1", pedidos: 128, entregas: 120 },
  { label: "S2", pedidos: 164, entregas: 151 },
  { label: "S3", pedidos: 149, entregas: 158 },
];
const series = [
  { key: "pedidos", label: "Pedidos" },
  { key: "entregas", label: "Entregas" },
];

describePieceContract({
  name: "LineChart",
  slot: "line-chart",
  parts: lineChartParts,
  states: lineChartStates,
  // O carregando é o `Skeleton` do kit, com as partes e a guarda dele.
  subpieceSlots: ["skeleton"],
  render: (probe) => (
    <LineChart
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Pedidos e entregas por semana"
      items={weeks}
      series={series}
      type="area"
      dots
      showTable
    />
  ),
  extra: [
    () => <LineChart label="Pedidos por semana" items={[]} />,
    () => <LineChart label="Pedidos por semana" items={[{ label: "S1", value: 12 }]} loading />,
  ],
});
