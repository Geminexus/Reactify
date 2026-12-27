import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Grid, gridStates } from "./grid";

describePieceContract({
  name: "Grid",
  slot: "grid",
  parts: [],
  states: gridStates,
  render: (probe) => (
    <Grid {...probe} ref={probe.ref as RefObject<HTMLDivElement | null>} maxColumns={3}>
      <div>Pedidos</div>
      <div>Clientes</div>
    </Grid>
  ),
});
