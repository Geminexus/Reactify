import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Badge, badgeParts, badgeStates } from "./badge";

describePieceContract({
  name: "Badge",
  slot: "badge",
  parts: badgeParts,
  states: badgeStates,
  render: (probe) => (
    <Badge
      {...probe}
      ref={probe.ref as RefObject<HTMLSpanElement | null>}
      content={3}
      label={{ one: "# notificação", other: "# notificações" }}
      pulse
    >
      <button type="button">Notificações</button>
    </Badge>
  ),
  extra: [
    () => <Badge content="novo" />,
    () => (
      <Badge dot invisible placement="bottom-start">
        <button type="button">Pedidos</button>
      </Badge>
    ),
  ],
});
