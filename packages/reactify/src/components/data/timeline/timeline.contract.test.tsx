import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Timeline, timelineParts, timelineStates } from "./timeline";

describePieceContract({
  name: "Timeline",
  slot: "timeline",
  parts: timelineParts,
  states: timelineStates,
  render: (probe) => (
    <Timeline
      {...probe}
      ref={probe.ref as RefObject<HTMLOListElement | null>}
      items={[
        {
          id: "pago",
          title: "Pagamento aprovado",
          time: "09:12",
          description: "Cartão final 4821.",
          icon: <svg />,
        },
        {
          id: "enviado",
          title: "Pedido enviado",
          time: "14:40",
          current: true,
          content: <span>Rastreio</span>,
        },
        { id: "entregue", title: "Entrega", pending: true },
      ]}
    />
  ),
});
