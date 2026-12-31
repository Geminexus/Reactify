import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Spinner, spinnerParts, spinnerStates } from "./spinner";

describePieceContract({
  name: "Spinner",
  slot: "spinner",
  parts: spinnerParts,
  states: spinnerStates,
  render: (probe) => (
    <Spinner {...probe} ref={probe.ref as RefObject<HTMLSpanElement | null>} size="lg" />
  ),
});
