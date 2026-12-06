import { Button, Card, toast } from "@geminexus/reactify";
import { ArchiveIcon } from "lucide-react";
import { useState } from "react";

import { openOrders, type Order } from "./pedidos";

export default function ArchiveWithUndo() {
  const [orders, setOrders] = useState(openOrders);

  function archive(order: Order) {
    const position = orders.indexOf(order);
    setOrders((current) => current.filter((item) => item.id !== order.id));
    toast(`Pedido #${order.id} arquivado`, {
      description: "Ele sai da lista de pedidos abertos.",
      action: {
        label: "Desfazer",
        // Volta o pedido ao mesmo lugar da lista.
        onSelect: () =>
          setOrders((current) => [
            ...current.slice(0, position),
            order,
            ...current.slice(position),
          ]),
      },
    });
  }

  return (
    <Card title="Pedidos abertos" className="w-full max-w-md">
      {orders.length === 0 ? (
        <div className="flex flex-col items-start gap-3">
          <p className="text-ui text-muted-foreground">Todos os pedidos foram arquivados.</p>
          <Button onClick={() => setOrders(openOrders)}>Trazer os pedidos de volta</Button>
        </div>
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id} className="flex items-center justify-between gap-3 py-2">
              <span className="min-w-0 text-ui break-words">
                #{order.id} · {order.customer}
              </span>
              <Button
                size="sm"
                variant="text"
                prependIcon={<ArchiveIcon aria-hidden />}
                onClick={() => archive(order)}
              >
                Arquivar
              </Button>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
