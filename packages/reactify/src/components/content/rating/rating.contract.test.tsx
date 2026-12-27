import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Rating, ratingParts, ratingStates } from "./rating";

describePieceContract({
  name: "Rating",
  slot: "rating",
  parts: ratingParts,
  states: ratingStates,
  // A posição da estrela, para o foco acompanhar as setas.
  internalAttrs: ["data-rating-position"],
  extra: [() => <Rating readonly value={3.5} />, () => <Rating disabled defaultValue={2} />],
  render: (probe) => (
    <Rating
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Avalie a entrega"
      defaultValue={4}
    />
  ),
});
