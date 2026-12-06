import { Card, useFormat } from "@geminexus/reactify";

import { totalDoPedido, type Pedido } from "./pedido";

// Os itens do pedido numa seção da página, com o total no pé.
export function ItensDoPedido({ pedido }: { pedido: Pedido }) {
  const { formatNumber } = useFormat();
  return (
    <Card
      variant="plain"
      headingLevel={2}
      title="Itens"
      subtitle={`${pedido.itens.length} produtos`}
    >
      <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
        {pedido.itens.map((item) => (
          <li key={item.sku} className="flex items-baseline justify-between gap-4 py-3 text-body">
            <span className="min-w-0">
              {item.produto}
              <span className="ms-2 text-meta whitespace-nowrap text-muted-foreground tabular-nums">
                × {item.quantidade}
              </span>
            </span>
            <span className="shrink-0 tabular-nums">
              {formatNumber("currency", item.quantidade * item.preco)}
            </span>
          </li>
        ))}
      </ul>
      <p className="m-0 flex justify-between border-t border-border pt-3 font-semibold">
        <span>Total</span>
        <span className="tabular-nums">{formatNumber("currency", totalDoPedido(pedido))}</span>
      </p>
    </Card>
  );
}
