import type { Ref } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Heading, headingStates } from "./heading";

describePieceContract({
  name: "Heading",
  slot: "heading",
  parts: [],
  states: headingStates,
  render: (probe) => (
    <Heading {...probe} ref={probe.ref as Ref<HTMLHeadingElement>}>
      Pedidos da semana
    </Heading>
  ),
  extra: [
    () => (
      <Heading level={3} size="display">
        R$ 48.200,00
      </Heading>
    ),
  ],
});
