import type { RefObject } from "react";

import { describePieceContract } from "../../../test/piece-contract";
import { Table, tableParts, tableStates } from "./table";

const items = [
  { id: "1", produto: "Café torrado 500 g", quantidade: 12, total: 478.8 },
  { id: "2", produto: "Leite integral 1 l", quantidade: 48, total: 287.52 },
];

describePieceContract({
  name: "Table",
  slot: "table",
  parts: tableParts,
  states: tableStates,
  // A célula que leva o link do item (`itemHref`), para o clique na linha achá-lo.
  internalAttrs: ["data-item-link"],
  render: (probe) => (
    <Table
      {...probe}
      ref={probe.ref as RefObject<HTMLDivElement | null>}
      caption="Itens do pedido 1042"
      items={items}
      striped
      stickyHeader
      itemHref={(item) => `/produtos/${item.id}`}
      columns={[
        { id: "produto", header: "Produto", footer: "Total" },
        { id: "quantidade", header: "Qtd", format: "integer" },
        { id: "total", header: "Total", format: "currency", footer: "R$ 766,32" },
      ]}
    />
  ),
  extra: [
    () => (
      <Table label="Parcelas" items={[]} columns={[{ id: "vencimento", header: "Vencimento" }]} />
    ),
  ],
});
