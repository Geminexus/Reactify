import { ChipGroup } from "@geminexus/reactify";

import { statusDoPedido } from "./pedidos";

export default function FiltroDeStatus() {
  return (
    // `filter` põe o ✓ no marcado; `multiple` deixa marcar vários status.
    <ChipGroup
      label="Status do pedido"
      items={statusDoPedido}
      defaultValue={["separacao", "transito"]}
      multiple
      filter
    />
  );
}
