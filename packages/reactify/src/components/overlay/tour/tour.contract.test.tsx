import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Tour, tourParts, tourStates } from "./tour";

describePieceContract({
  name: "Tour",
  slot: "tour",
  parts: tourParts,
  states: tourStates,
  // Os botões do cartão são o `Button` do kit (a guarda dele os cobre).
  subpieceSlots: ["button"],
  root: () => document.querySelector<HTMLElement>("[data-slot=tour]")!,
  render: (probe) => (
    <Tour
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      defaultOpen
      defaultStep={1}
      steps={[
        { title: "Boas-vindas", description: "Conheça o painel em dois passos." },
        {
          title: "Novo pedido",
          description: "Comece por aqui.",
          content: <p>Atalho: N</p>,
          actions: [{ label: "Ver um exemplo", onSelect: () => {} }],
        },
      ]}
    />
  ),
});
