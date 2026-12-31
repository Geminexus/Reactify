import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Meter, meterParts, meterStates } from "./meter";

const thresholds = [
  { from: 0, color: "success" },
  { from: 70, color: "warning" },
  { from: 90, color: "danger" },
] as const;

describePieceContract({
  name: "Meter",
  slot: "meter",
  parts: meterParts,
  states: meterStates,
  render: (probe) => (
    <Meter
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Armazenamento usado"
      value={72}
      thresholds={thresholds}
    />
  ),
  extra: [
    // O arco, com e sem faixas.
    () => <Meter type="gauge" label="Nota média" value={4} max={5} />,
    () => <Meter type="gauge" label="Limite do plano" value={95} thresholds={thresholds} />,
  ],
});
