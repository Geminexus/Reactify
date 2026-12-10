import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { ScrollRow, ScrollRowItem, scrollRowParts, scrollRowStates } from "./scroll-row";

const sizes = ["P", "M", "G", "GG"];

describePieceContract({
  name: "ScrollRow",
  slot: "scroll-row",
  parts: scrollRowParts,
  states: scrollRowStates,
  // As setas são `Button` (a guarda dele o cobre).
  subpieceSlots: ["button"],
  render: (probe) => (
    <ScrollRow
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz da fileira é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Tamanhos"
      defaultValue="M"
      arrows="always"
      snap="center"
    >
      {sizes.map((size) => (
        <ScrollRowItem key={size} value={size} disabled={size === "GG" && "Sem estoque"}>
          {({ selected, select }) => (
            <button type="button" aria-pressed={selected} onClick={select}>
              {size}
            </button>
          )}
        </ScrollRowItem>
      ))}
    </ScrollRow>
  ),
  extra: [
    () => (
      <ScrollRow label="Clientes" bleed>
        <span>Ana</span>
        <span>Bruno</span>
      </ScrollRow>
    ),
  ],
});
