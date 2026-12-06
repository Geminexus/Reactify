import { Card, Chip, List, useFormat } from "@geminexus/reactify";
import { PackageIcon } from "lucide-react";
import { useState } from "react";

import { orders, statusColors, statusLabels } from "./pedidos";

const toShip = (status: string) => status === "awaitingPayment" || status === "picking";

export default function PartClasses() {
  const { formatNumber } = useFormat();
  const [onlyToShip, setOnlyToShip] = useState(false);
  const [openId, setOpenId] = useState("4820");
  const visible = onlyToShip ? orders.filter((order) => toShip(order.status)) : orders;
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${visible.length} pedidos`}
      // `className` vai na raiz; `classNames`, nas partes de dentro.
      className="w-full"
      classNames={{
        header: "border-b border-border pb-3",
        title: "tracking-tight",
        subtitle: "tabular-nums",
      }}
      headerActions={
        <Chip
          variant="outlined"
          selected={onlyToShip}
          onClick={() => setOnlyToShip((value) => !value)}
          // Função do estado: os nomes são os dos `data-*` do Chip (`chipStates`).
          classNames={{ label: ({ selected }) => (selected ? "font-semibold" : undefined) }}
        >
          A despachar
        </Chip>
      }
    >
      <List
        label="Pedidos de hoje"
        layout="media"
        divider="line"
        items={visible}
        onItemClick={(order) => setOpenId(order.id)}
        // `data-selected` é contrato (`listStates`): estilize pela variante do Tailwind.
        classNames={{
          item: "data-selected:ring-2 data-selected:ring-primary",
          details: "font-medium text-foreground",
        }}
        render={(order) => ({
          id: order.id,
          title: order.customer,
          description: `#${order.id} · ${order.city} · ${order.items} itens`,
          media: <PackageIcon aria-hidden />,
          accent: order.status === "shipped" ? undefined : statusColors[order.status],
          selected: order.id === openId,
          status: (
            <Chip color={statusColors[order.status]} density="compact">
              {statusLabels[order.status]}
            </Chip>
          ),
          details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
        })}
      />
    </Card>
  );
}
