import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Tooltip, tooltipParts } from "./tooltip";

describePieceContract({
  name: "Tooltip",
  slot: "tooltip",
  parts: tooltipParts,
  // A raiz é o balão, com o `data-slot` do primitivo (o CSS do `Kbd` o lê); o
  // gatilho é o elemento do app, marcado pelo primitivo.
  internalSlots: ["tooltip-content", "tooltip-trigger"],
  // Marcas do Base UI no gatilho, no balão e na seta, fora do nosso estado.
  internalAttrs: [
    "data-base-ui-focusable",
    "data-rootownerid",
    "data-base-ui-tooltip-trigger",
    "data-uncentered",
  ],
  // O balão em portal é a raiz (ref, className e eventos chegam nele).
  root: () => document.querySelector<HTMLElement>('[data-testid="piece-contract-probe"]')!,
  render: (probe) => (
    <Tooltip
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; o balão é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      defaultOpen
      content="Baixar a nota fiscal"
    >
      <button type="button">Baixar</button>
    </Tooltip>
  ),
});
