import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { StatusDot, statusDotParts, statusDotStates } from "./status-dot";

describePieceContract({
  name: "StatusDot",
  slot: "status-dot",
  parts: statusDotParts,
  states: statusDotStates,
  render: (probe) => (
    <StatusDot
      {...probe}
      ref={probe.ref as RefObject<HTMLSpanElement | null>}
      label="Ao vivo"
      pulse
    />
  ),
});
