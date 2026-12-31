import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { LoadingOverlay, loadingOverlayParts, loadingOverlayStates } from "./loading-overlay";

describePieceContract({
  name: "LoadingOverlay",
  slot: "loading-overlay",
  parts: loadingOverlayParts,
  states: loadingOverlayStates,
  // O indicador padrão é o `Spinner` do kit.
  subpieceSlots: ["spinner"],
  render: (probe) => (
    <LoadingOverlay
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      loading
      delay={0}
      label="Salvando o pedido"
    >
      Pedido 1042
    </LoadingOverlay>
  ),
  extra: [
    () => (
      <LoadingOverlay loading delay={0} fullscreen>
        Pedido 1042
      </LoadingOverlay>
    ),
  ],
});
