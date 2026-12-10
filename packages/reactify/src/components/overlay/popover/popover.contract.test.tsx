import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Popover, popoverParts } from "./popover";

describePieceContract({
  name: "Popover",
  slot: "popover",
  parts: popoverParts,
  // O gatilho é o elemento do app, marcado pelo primitivo.
  internalSlots: ["popover-trigger"],
  // O painel em portal é a raiz (ref, className e eventos chegam nele).
  root: () => document.querySelector<HTMLElement>('[data-testid="piece-contract-probe"]')!,
  render: (probe) => (
    <Popover
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; o painel é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      defaultOpen
      trigger={<button type="button">Filtrar pedidos</button>}
      title="Filtrar pedidos"
      description="Escolha a situação e o período."
    >
      <p>Em aberto</p>
    </Popover>
  ),
  extra: [
    // Sem cabeçalho: o nome acessível vem do `label`.
    () => (
      <Popover
        defaultOpen
        trigger={<button type="button">Cor da etiqueta</button>}
        label="Cor da etiqueta"
      >
        <p>Azul</p>
      </Popover>
    ),
  ],
});
