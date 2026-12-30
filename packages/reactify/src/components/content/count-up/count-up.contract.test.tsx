import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { CountUp, countUpParts, countUpStates } from "./count-up";

describePieceContract({
  name: "CountUp",
  slot: "count-up",
  parts: countUpParts,
  states: countUpStates,
  render: (probe) => (
    <CountUp
      {...probe}
      ref={probe.ref as RefObject<HTMLSpanElement | null>}
      value={12480}
      prefix="+"
      suffix=" pedidos"
    />
  ),
});
