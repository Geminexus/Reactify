import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import {
  PricingComparison,
  pricingComparisonParts,
  pricingComparisonStates,
} from "./pricing-comparison";

describePieceContract({
  name: "PricingComparison",
  slot: "pricing-comparison",
  parts: pricingComparisonParts,
  states: pricingComparisonStates,
  // A chave do plano em cada cabeçalho e célula: liga a célula à coluna.
  internalAttrs: ["data-plan"],
  // O seletor de plano é o `ButtonToggle` do kit, e a dica, o `Tooltip`.
  subpieceSlots: ["button-toggle", "tooltip"],
  render: (probe) => (
    <PricingComparison
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Comparação dos planos"
      plans={[
        {
          id: "essencial",
          name: "Essencial",
          price: 49,
          period: "/mês",
          description: "Para a primeira loja.",
          action: <button type="button">Começar</button>,
        },
        { id: "rede", name: "Rede", price: 349, period: "/mês", featured: true },
      ]}
      groups={[
        {
          label: "Pedidos",
          features: [
            {
              label: "Conciliação de faturas",
              hint: "Cruza os pedidos pagos com as faturas emitidas.",
              values: { essencial: false, rede: true },
            },
          ],
        },
      ]}
    />
  ),
});
