import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { ScrollArea, scrollAreaParts, scrollAreaStates } from "./scroll-area";

describePieceContract({
  name: "ScrollArea",
  slot: "scroll-area",
  parts: scrollAreaParts,
  states: scrollAreaStates,
  // O polegar da barra é do primitivo (`ScrollBar`), sem classe própria aqui.
  internalSlots: ["scroll-area-thumb"],
  // O Base UI escreve a identidade interna da área no elemento.
  internalAttrs: ["data-id"],
  render: (probe) => (
    <ScrollArea
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Histórico do pedido"
      maxHeight="48"
    >
      <p>Pedido criado.</p>
      <p>Pagamento aprovado.</p>
    </ScrollArea>
  ),
  extra: [
    () => (
      <ScrollArea direction="both" scrollbar="always" className="h-32">
        <p>Tabela larga de frete.</p>
      </ScrollArea>
    ),
  ],
});
