import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Divider, dividerParts, dividerStates } from "./divider";

describePieceContract({
  name: "Divider",
  slot: "divider",
  parts: dividerParts,
  states: dividerStates,
  render: (probe) => (
    <Divider {...probe} ref={probe.ref as RefObject<HTMLDivElement | null>} label="ou" />
  ),
  extra: [() => <Divider orientation="vertical" />, () => <Divider line="dashed" spacing="md" />],
});
