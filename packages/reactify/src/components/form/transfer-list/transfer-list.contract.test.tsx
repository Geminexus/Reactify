import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { TransferList, transferListParts, transferListStates } from "./transfer-list";

const items = [
  { id: "numero", label: "Número" },
  { id: "cliente", label: "Cliente" },
  { id: "total", label: "Total" },
];

describePieceContract({
  name: "TransferList",
  slot: "transfer-list",
  parts: transferListParts,
  states: transferListStates,
  // As listas são a `List` do kit; a caixa, o botão e o campo de busca também são peças dele.
  subpieceSlots: ["list", "checkbox", "button", "field"],
  // O Base UI identifica a caixa que rola (a viewport) com um id próprio.
  internalAttrs: ["data-id"],
  render: (probe) => (
    <TransferList
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      items={items}
      defaultValue={["total"]}
      searchable
    />
  ),
  extra: [
    () => <TransferList items={items} defaultValue={["total"]} readonly />,
    () => <TransferList items={items} disabled />,
    () => <TransferList items={[]} loading />,
  ],
});
