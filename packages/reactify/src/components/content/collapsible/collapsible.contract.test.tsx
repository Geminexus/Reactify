import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Collapsible, collapsibleParts, collapsibleStates } from "./collapsible";

describePieceContract({
  name: "Collapsible",
  slot: "collapsible",
  parts: collapsibleParts,
  states: collapsibleStates,
  // O Base UI marca o painel fechado mantido no DOM; não é estado do kit.
  internalAttrs: ["data-hidden"],
  render: (probe) => (
    <Collapsible
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      trigger="Filtros avançados"
      defaultOpen
      block
    >
      Só pedidos com entrega atrasada.
    </Collapsible>
  ),
  extra: [
    () => (
      <Collapsible trigger="Observações" disabled keepMounted>
        Entregar na portaria.
      </Collapsible>
    ),
  ],
});
