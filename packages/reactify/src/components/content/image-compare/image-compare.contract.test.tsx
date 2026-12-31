import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { ImageCompare, imageCompareParts, imageCompareStates } from "./image-compare";

describePieceContract({
  name: "ImageCompare",
  slot: "image-compare",
  parts: imageCompareParts,
  states: imageCompareStates,
  // Cada lado em imagem é a `Image` do kit.
  subpieceSlots: ["image"],
  render: (probe) => (
    <ImageCompare
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      before={{ src: "/fotos/estoque-antes.jpg", alt: "Estoque antes da reorganização" }}
      after={{ src: "/fotos/estoque-depois.jpg", alt: "Estoque depois da reorganização" }}
      aspect="video"
      rounded="lg"
    />
  ),
  extra: [
    // Vertical, presa e com os lados em nó.
    () => (
      <ImageCompare
        before={<div>Planta antiga</div>}
        after={<div>Planta nova</div>}
        orientation="vertical"
        aspect={{ base: "square", md: "video" }}
        disabled
      />
    ),
  ],
});
