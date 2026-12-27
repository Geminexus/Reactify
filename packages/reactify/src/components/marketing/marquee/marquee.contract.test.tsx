import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Marquee, marqueeParts, marqueeStates } from "./marquee";

describePieceContract({
  name: "Marquee",
  slot: "marquee",
  parts: marqueeParts,
  states: marqueeStates,
  render: (probe) => (
    <Marquee {...probe} ref={probe.ref as RefObject<HTMLDivElement | null>}>
      <span>Mercado Bom Preço</span>
      <span>Papelaria Modelo</span>
    </Marquee>
  ),
});
