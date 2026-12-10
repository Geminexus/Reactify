import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Confirmation, confirmationParts, confirmationStates } from "./confirmation";

describePieceContract({
  name: "Confirmation",
  // A raiz é o popup da caixa, com o `data-slot` da confirmação (`className`,
  // `ref` e eventos chegam nele). Título e descrição são os do `Dialog`, os
  // botões são `Button` e o erro é um `Alert`, cada um com guarda própria.
  slot: "confirmation",
  parts: confirmationParts,
  states: confirmationStates,
  subpieceSlots: ["dialog", "button", "alert"],
  // Marcas do Base UI no popup (foco e dono da árvore), fora do nosso estado.
  internalAttrs: ["data-base-ui-focusable", "data-rootownerid"],
  root: () => document.querySelector<HTMLElement>('[data-testid="piece-contract-probe"]')!,
  render: (probe) => (
    <Confirmation
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; o popup é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      defaultOpen
      title="Excluir a fatura?"
      description="A fatura some da lista do cliente."
      confirmLabel="Excluir fatura"
      destructive
      error="O servidor não respondeu."
      onConfirm={() => {}}
    />
  ),
  extra: [
    () => (
      <Confirmation
        defaultOpen
        loading
        title="Arquivar o pedido?"
        confirmLabel="Arquivar pedido"
        onConfirm={() => {}}
      />
    ),
  ],
});
