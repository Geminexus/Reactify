import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Feature, featureParts, featureStates } from "./feature";

describePieceContract({
  name: "Feature",
  slot: "feature",
  parts: featureParts,
  states: featureStates,
  render: (probe) => (
    <Feature
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      icon={<svg />}
      title="Entrega rastreada"
      description="Cada pedido com o status em tempo real."
      href="/recursos/entregas"
    />
  ),
});
