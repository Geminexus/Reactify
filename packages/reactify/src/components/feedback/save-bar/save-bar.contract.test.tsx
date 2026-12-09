import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { SaveBar, saveBarParts, saveBarStates } from "./save-bar";

describePieceContract({
  name: "SaveBar",
  slot: "save-bar",
  parts: saveBarParts,
  states: saveBarStates,
  // Descartar e Salvar são `Button` (a guarda dele os cobre).
  subpieceSlots: ["button"],
  render: (probe) => (
    <SaveBar
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz da barra é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      dirty
      placement="bottom-end"
      onSave={() => {}}
      onDiscard={() => {}}
    />
  ),
  extra: [() => <SaveBar dirty saving placement="top" onSave={() => {}} onDiscard={() => {}} />],
});
