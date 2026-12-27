import { Card, Chip, RelativeTime, Skeleton, useFormat } from "@geminexus/reactify";

import { useOpenedAt } from "./abertura";
import { orders, statusColors } from "./pedidos";

export default function RecentOrders() {
  const { formatNumber } = useFormat();
  const openedAt = useOpenedAt();
  return (
    <Card title="Pedidos recentes" subtitle="Atualizado sozinho" className="w-full max-w-lg">
      {openedAt === undefined ? (
        <Skeleton preset="list" rows={orders.length} />
      ) : (
        <ul className="flex flex-col divide-y divide-border">
          {orders.map((order) => (
            <li key={order.id} className="flex items-start gap-3 py-3">
              <div className="flex min-w-0 flex-1 flex-col items-start gap-1.5">
                <span className="text-ui font-medium break-words">
                  #{order.id} · {order.customer}
                </span>
                <Chip variant="tonal" color={statusColors[order.status]} density="compact">
                  {order.status}
                </Chip>
              </div>
              <div className="flex shrink-0 flex-col items-end gap-1.5">
                <span className="text-ui tabular-nums">
                  {formatNumber("currency", order.total)}
                </span>
                {/* Curto na coluna estreita; a data inteira fica na dica. */}
                <RelativeTime
                  value={openedAt - order.age}
                  length="short"
                  className="text-meta text-muted-foreground"
                />
              </div>
            </li>
          ))}
        </ul>
      )}
    </Card>
  );
}
