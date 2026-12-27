import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Sparkline, sparklineParts, sparklineStates } from "./sparkline";

describePieceContract({
  name: "Sparkline",
  slot: "sparkline",
  parts: sparklineParts,
  states: sparklineStates,
  render: (probe) => (
    <Sparkline
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      data={[12, 18, 14, 22]}
      type="area"
      showLast
      label="Pedidos na semana"
    />
  ),
  extra: [() => <Sparkline data={[3, 0, 5]} type="bar" />, () => <Sparkline data={[]} />],
});
