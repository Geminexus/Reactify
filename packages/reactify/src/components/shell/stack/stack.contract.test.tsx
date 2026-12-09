import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Stack } from "./stack";

// Sem partes: a guarda cobre a raiz.
describePieceContract({
  name: "Stack",
  slot: "stack",
  parts: [],
  render: (probe) => (
    <Stack
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      direction={{ base: "vertical", md: "horizontal" }}
      gap="lg"
      align="center"
    >
      <span>Pedidos</span>
      <span>Clientes</span>
    </Stack>
  ),
});
