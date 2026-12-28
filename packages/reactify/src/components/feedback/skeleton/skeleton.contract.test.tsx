import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Skeleton, skeletonParts, skeletonStates } from "./skeleton";

describePieceContract({
  name: "Skeleton",
  slot: "skeleton",
  parts: skeletonParts,
  states: skeletonStates,
  render: (probe) => (
    <Skeleton
      {...probe}
      // A sonda tipa a `ref` como `HTMLElement`; a raiz do esqueleto é uma `div`.
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      preset="card"
      avatar
      lines={2}
    />
  ),
  extra: [
    // O bloco simples e os outros presets.
    () => <Skeleton className="h-4 w-32" />,
    () => <Skeleton preset="text" lines={3} />,
    () => <Skeleton preset="list" rows={2} avatar />,
    () => (
      <Skeleton
        preset="table"
        rows={2}
        columns={[
          { header: "Pedido", width: "6rem" },
          { header: "Total", align: "end" },
        ]}
      />
    ),
    () => <Skeleton preset="table" rows={1} columns={3} />,
    () => <Skeleton preset="avatar" />,
    () => <Skeleton preset="metric" delta sparkline />,
    () => <Skeleton preset="form" fields={2} columns={2} />,
  ],
});
