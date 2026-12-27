import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Accordion, accordionParts, accordionStates } from "./accordion";

describePieceContract({
  name: "Accordion",
  slot: "accordion",
  parts: accordionParts,
  states: accordionStates,
  // O Base UI numera os itens e marca o painel fechado; não são estado do kit.
  internalAttrs: ["data-index", "data-hidden"],
  render: (probe) => (
    <Accordion
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      separated
      defaultValue="entrega"
      items={[
        {
          id: "entrega",
          title: "Entrega",
          description: "Prazo e frete",
          prependIcon: <svg />,
          append: "2 dias",
          content: "Enviamos em até 2 dias úteis.",
        },
        { id: "troca", title: "Troca", disabled: true, content: "Em até 30 dias." },
      ]}
    />
  ),
});
