import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Avatar } from "./avatar";
import { AvatarGroup, avatarGroupParts } from "./avatar-group";

describePieceContract({
  name: "AvatarGroup",
  slot: "avatar-group",
  parts: avatarGroupParts,
  // Os filhos são `Avatar`: a guarda dele os cobre.
  subpieceSlots: ["avatar"],
  render: (probe) => (
    <AvatarGroup
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      max={2}
      label="Responsáveis"
    >
      <Avatar name="Maria da Silva" />
      <Avatar name="João Pereira" />
      <Avatar name="Ana Paula" />
    </AvatarGroup>
  ),
});
