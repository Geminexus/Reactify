import type { Ref } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Text, textStates } from "./text";

describePieceContract({
  name: "Text",
  slot: "text",
  parts: [],
  states: textStates,
  render: (probe) => (
    <Text {...probe} ref={probe.ref as Ref<HTMLParagraphElement>}>
      Pedido criado há 2 dias.
    </Text>
  ),
  extra: [
    () => (
      <Text as="span" size="meta" color="muted">
        3 itens
      </Text>
    ),
  ],
});
