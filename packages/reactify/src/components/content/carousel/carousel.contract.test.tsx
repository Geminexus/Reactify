import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Carousel, carouselParts, carouselStates } from "./carousel";

const slides = ["Cafeteira", "Chaleira", "Torradeira"].map((name) => <p key={name}>{name}</p>);

describePieceContract({
  name: "Carousel",
  slot: "carousel",
  parts: carouselParts,
  states: carouselStates,
  // As setas e o botão de pausar são `Button` (a guarda dele o cobre).
  subpieceSlots: ["button"],
  render: (probe) => (
    <Carousel
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      label="Destaques"
      autoplay
      loop
    >
      {slides}
    </Carousel>
  ),
  extra: [
    () => (
      <Carousel label="Destaques" indicators="counter" arrows="below">
        {slides}
      </Carousel>
    ),
    () => <Carousel label="Um só">{slides.slice(0, 1)}</Carousel>,
  ],
});
