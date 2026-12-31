import { Table, useFormat } from "@geminexus/reactify";

import { itens, totalDoPedido } from "./pedido";

export default function ItensDoPedido() {
  const { formatNumber } = useFormat();
  return (
    <Table
      caption="Itens do pedido 1042"
      items={itens}
      className="w-full max-w-2xl"
      columns={[
        { id: "produto", header: "Produto", footer: "Total" },
        { id: "quantidade", header: "Qtd", format: "integer" },
        { id: "unitario", header: "Unitário", format: "currency" },
        // `format` escreve o número no locale e na moeda do provider e alinha ao fim.
        {
          id: "total",
          header: "Total",
          format: "currency",
          footer: formatNumber("currency", totalDoPedido),
        },
      ]}
    />
  );
}
