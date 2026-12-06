import { Card, Chip, List, Pagination, useFormat } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";
import { useState } from "react";

import { orders, statusColors, statusLabels } from "./pedidos";

const pageSize = 3;

export default function PartSlots() {
  const { formatNumber } = useFormat();
  const [page, setPage] = useState(1);
  const from = (page - 1) * pageSize;
  const visible = orders.slice(from, from + pageSize);
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${orders.length} pedidos`}
      className="w-full"
    >
      <div className="flex flex-col gap-3">
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          render={(order) => ({
            id: order.id,
            title: order.customer,
            description: `#${order.id} · ${order.city} · ${order.items} itens`,
            media: <PackageIcon aria-hidden />,
            status: (
              <Chip color={statusColors[order.status]} density="compact">
                {statusLabels[order.status]}
              </Chip>
            ),
            details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
          })}
        />
        <Pagination
          layout="compact"
          page={page}
          pageCount={Math.ceil(orders.length / pageSize)}
          onPageChange={setPage}
          className="self-center"
          // O slot troca o conteúdo da parte; a região que anuncia e os botões ficam do kit.
          slots={{
            summary: ({ page: current }) => {
              const first = (current - 1) * pageSize + 1;
              const last = Math.min(current * pageSize, orders.length);
              return `Pedidos ${first}–${last} de ${orders.length}`;
            },
          }}
        />
      </div>
    </Card>
  );
}
