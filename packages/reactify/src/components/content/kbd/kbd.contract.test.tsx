import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Kbd, kbdParts } from "./kbd";

describePieceContract({
  name: "Kbd",
  slot: "kbd",
  parts: kbdParts,
  render: (probe) => (
    <Kbd
      {...probe}
      ref={probe.ref as RefObject<HTMLElement | null>}
      keys="mod+shift+k"
      separator="+"
    />
  ),
  extra: [() => <Kbd>Esc</Kbd>],
});
