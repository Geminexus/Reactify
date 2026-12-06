import { Button, Card, Chip, ChipGroup, List, toast, useFormat } from "@geminexus/reactify";
import { DownloadIcon, PackageIcon, PlusIcon, PrinterIcon } from "lucide-react";
import { useState, type ReactNode } from "react";

import { orders, statusColors, statusLabels } from "./pedidos";

const filters = [
  { value: "all", label: "Todos" },
  ...Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
];

/**
 * A tela de pedidos do dia, escrita como no app: nenhuma customização aqui.
 * `actions` troca os botões do pé do cartão.
 */
export function OrdersScreen({ actions }: { actions?: ReactNode }) {
  const { formatNumber } = useFormat();
  const [status, setStatus] = useState(["all"]);
  const [openId, setOpenId] = useState("4820");
  const visible =
    status[0] === "all" ? orders : orders.filter((order) => order.status === status[0]);
  return (
    <Card
      title="Pedidos de hoje"
      subtitle={`Loja Centro · ${orders.length} pedidos`}
      className="w-full"
      actions={
        actions ?? (
          <>
            <Button prependIcon={<DownloadIcon aria-hidden />}>Exportar</Button>
            <Button variant="flat" color="primary" prependIcon={<PlusIcon aria-hidden />}>
              Novo pedido
            </Button>
          </>
        )
      }
    >
      <div className="flex flex-col gap-4">
        <ChipGroup
          label="Situação"
          items={filters}
          value={status}
          onValueChange={setStatus}
          mandatory
        />
        <List
          label="Pedidos de hoje"
          layout="media"
          divider="line"
          items={visible}
          onItemClick={(order) => setOpenId(order.id)}
          empty={{ title: "Nenhum pedido nesta situação" }}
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
            actions: [
              {
                id: "etiqueta",
                label: "Imprimir etiqueta",
                icon: <PrinterIcon aria-hidden />,
                onSelect: () => toast(`Etiqueta do pedido #${order.id} na fila`),
              },
            ],
          })}
        />
      </div>
    </Card>
  );
}
