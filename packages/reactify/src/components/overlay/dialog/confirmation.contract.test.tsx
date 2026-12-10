import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Confirmation, confirmationParts } from "./confirmation";

describePieceContract({
  name: "Confirmation",
  // A raiz é o popup do `Dialog` (`className`, `ref` e eventos chegam nele): a
  // `Confirmation` não tem `data-slot` próprio. Título e descrição são os do
  // `Dialog`, os botões são `Button` e o erro é um `Alert`, cada um com guarda própria.
  slot: "confirmation",
  parts: confirmationParts,
  subpieceSlots: ["dialog", "button", "alert"],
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
