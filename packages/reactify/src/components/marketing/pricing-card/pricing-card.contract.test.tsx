import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { PricingCard, pricingCardParts, pricingCardStates } from "./pricing-card";

describePieceContract({
  name: "PricingCard",
  slot: "pricing-card",
  parts: pricingCardParts,
  states: pricingCardStates,
  render: (probe) => (
    <PricingCard
      {...probe}
      ref={probe.ref as RefObject<HTMLElement | null>}
      name="Essencial"
      description="Para a loja que está começando."
      price={49}
      period="/mês"
      featured
      features={["1 loja", { label: "Relatórios por e-mail", included: false }]}
      action={<button type="button">Começar</button>}
      footnote="Cobrado mensalmente"
    />
  ),
});
