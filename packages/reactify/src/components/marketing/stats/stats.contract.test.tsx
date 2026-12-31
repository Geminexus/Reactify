import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Stats, statsParts, statsStates } from "./stats";

describePieceContract({
  name: "Stats",
  slot: "stats",
  parts: statsParts,
  states: statsStates,
  // O número de cada item é o `CountUp`, com as partes dele.
  subpieceSlots: ["count-up"],
  render: (probe) => (
    <Stats
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Números da loja"
      animate={false}
      items={[
        { value: 12480, label: "pedidos entregues", description: "nos últimos 12 meses" },
        { value: 0.98, format: "percent", label: "no prazo" },
      ]}
    />
  ),
});
