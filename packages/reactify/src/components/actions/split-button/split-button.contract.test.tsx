import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { SplitButton, splitButtonParts, splitButtonStates } from "./split-button";

describePieceContract({
  name: "SplitButton",
  slot: "split-button",
  parts: splitButtonParts,
  states: splitButtonStates,
  // Os dois botões são o `Button` do kit, com a guarda dele.
  subpieceSlots: ["button"],
  render: (probe) => (
    <SplitButton
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      loading
      block
      actions={[{ id: "novo", label: "Salvar e novo", onSelect: () => {} }]}
    >
      Salvar
    </SplitButton>
  ),
  extra: [
    () => (
      <SplitButton disabled actions={[{ id: "novo", label: "Salvar e novo", onSelect: () => {} }]}>
        Salvar
      </SplitButton>
    ),
  ],
});
