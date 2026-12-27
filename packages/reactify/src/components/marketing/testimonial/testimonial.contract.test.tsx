import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Testimonial, testimonialParts, testimonialStates } from "./testimonial";

describePieceContract({
  name: "Testimonial",
  slot: "testimonial",
  parts: testimonialParts,
  states: testimonialStates,
  subpieceSlots: ["avatar", "rating"],
  render: (probe) => (
    <Testimonial
      {...probe}
      ref={probe.ref as RefObject<HTMLElement | null>}
      quote="Fechamos o mês dois dias antes."
      name="Marina Duarte"
      role="Financeiro, Papelaria Modelo"
      rating={5}
      logo={<svg />}
    />
  ),
});
