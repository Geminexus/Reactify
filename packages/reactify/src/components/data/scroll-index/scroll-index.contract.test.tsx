import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { ScrollIndex, indexPosition, scrollIndexParts, scrollIndexStates } from "./scroll-index";

describePieceContract({
  name: "ScrollIndex",
  slot: "scroll-index",
  parts: scrollIndexParts,
  states: scrollIndexStates,
  // A moldura `sticky` de altura zero que segura o chip no topo.
  internalSlots: ["scroll-index-chip-frame"],
  // A marca de posição dos itens da lista indexada (o conteúdo, não a peça).
  internalAttrs: ["data-index-pos"],
  render: (probe) => (
    <ScrollIndex
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      layout="column"
      sections={[
        { label: "A", offset: 0 },
        { label: "B", offset: 1 },
      ]}
      labels={["A", "B", "C"]}
    >
      <ul>
        <li {...indexPosition(0)}>Ana</li>
        <li {...indexPosition(1)}>Bruno</li>
      </ul>
    </ScrollIndex>
  ),
  extra: [
    () => (
      <ScrollIndex layout="strip" sections={[{ label: "A", offset: 0 }]}>
        <p>Lista</p>
      </ScrollIndex>
    ),
  ],
});
