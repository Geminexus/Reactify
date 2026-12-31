import type { ReactNode } from "react";

import { useKit } from "../../../lib/kit-provider";
import { useFormat } from "../../../lib/use-format";

/**
 * O preço de um plano como ele aparece na tela, para o `PricingCard` e o
 * `PricingComparison`: o número sai na moeda e no idioma do `KitProvider`
 * (redondo, sem os centavos: "R$ 49"), o zero vira `messages.pricingFree` e
 * o que não é número aparece como veio ("Sob consulta"). Interno.
 */
export function usePricingAmount(): {
  money: (value: number) => string;
  amount: (price: number | ReactNode) => ReactNode;
} {
  const { messages } = useKit();
  const { formatNumber } = useFormat();
  // Preço redondo sai sem os centavos ("R$ 49"), como nas tabelas de preço.
  const money = (value: number) => {
    const text = formatNumber("currency", value) ?? String(value);
    return Number.isInteger(value) ? text.replace(/[.,]00(?=\D*$)/, "") : text;
  };
  const amount = (price: number | ReactNode) =>
    typeof price === "number" ? (price === 0 ? messages.pricingFree : money(price)) : price;
  return { money, amount };
}
