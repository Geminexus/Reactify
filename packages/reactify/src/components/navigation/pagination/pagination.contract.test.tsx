import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Pagination, paginationParts, paginationStates } from "./pagination";

describePieceContract({
  name: "Pagination",
  slot: "pagination",
  parts: paginationParts,
  states: paginationStates,
  // A lista (`ul`) e os itens (`li`) do primitivo: moldura, sem classe própria.
  internalSlots: ["pagination-content", "pagination-item"],
  // Os números e as setas são `Button`: a guarda dele os cobre.
  subpieceSlots: ["button"],
  render: (probe) => (
    <Pagination
      {...probe}
      ref={probe.ref as RefObject<HTMLElement | null>}
      pageCount={20}
      defaultPage={10}
      showEdges
    />
  ),
  extra: [
    () => <Pagination pageCount={5} defaultPage={1} layout="edges" />,
    () => <Pagination pageCount={5} defaultPage={2} layout="arrows" disabled />,
  ],
});
