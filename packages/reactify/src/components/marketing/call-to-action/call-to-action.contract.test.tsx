import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { CallToAction, callToActionParts, callToActionStates } from "./call-to-action";

describePieceContract({
  name: "CallToAction",
  slot: "call-to-action",
  parts: callToActionParts,
  states: callToActionStates,
  // O `Container` e os botões das ações são subpeças, com a guarda delas.
  subpieceSlots: ["container", "button"],
  render: (probe) => (
    <CallToAction
      {...probe}
      ref={probe.ref as RefObject<HTMLElement | null>}
      eyebrow="Comece hoje"
      title="Pronto para fechar o mês mais cedo?"
      description="Crie a conta em dois minutos e importe o catálogo hoje."
      actions={[
        { label: "Começar grátis", href: "/cadastro" },
        { label: "Falar com vendas", href: "/contato" },
      ]}
      note="Sem cartão de crédito"
      media={<img src="painel.png" alt="Painel de pedidos" />}
      layout="split"
      backdrop="grid"
    >
      <input aria-label="E-mail" />
    </CallToAction>
  ),
});
