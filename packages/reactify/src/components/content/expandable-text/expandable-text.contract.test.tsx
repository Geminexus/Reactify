import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { ExpandableText, expandableTextParts, expandableTextStates } from "./expandable-text";

describePieceContract({
  name: "ExpandableText",
  slot: "expandable-text",
  parts: expandableTextParts,
  states: expandableTextStates,
  subpieceSlots: ["button"],
  render: (probe) => (
    <ExpandableText
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      defaultExpanded
      lines={2}
    >
      Um texto longo de exemplo.
    </ExpandableText>
  ),
});
