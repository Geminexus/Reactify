import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Hero, heroParts, heroStates } from "./hero";

describePieceContract({
  name: "Hero",
  slot: "hero",
  parts: heroParts,
  states: heroStates,
  subpieceSlots: ["container"],
  render: (probe) => (
    <Hero
      {...probe}
      ref={probe.ref as RefObject<HTMLElement | null>}
      eyebrow="Novo"
      title="Venda mais, com menos planilha"
      description="Pedidos, estoque e faturas num só lugar."
      actions={<button type="button">Começar</button>}
      note="Sem cartão de crédito"
      media={<img src="painel.png" alt="Painel de pedidos" />}
      layout="split"
      backdrop="grid"
    />
  ),
});
