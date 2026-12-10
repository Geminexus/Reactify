import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Popover, popoverParts } from "./popover";

describePieceContract({
  name: "Popover",
  slot: "popover",
  parts: popoverParts,
  // A raiz é o painel, com o `data-slot` do primitivo (o CSS do calendário o
  // lê); o gatilho é o elemento do app, marcado pelo primitivo.
  internalSlots: ["popover-content", "popover-trigger"],
  // Marcas do Base UI no gatilho e no painel (foco e dono da árvore), fora do nosso estado.
  internalAttrs: ["data-base-ui-focusable", "data-rootownerid", "data-base-ui-click-trigger"],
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
