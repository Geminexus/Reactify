import { Card, Chip, useFormat } from "@geminexus/reactify";
import { StoreIcon } from "lucide-react";

const orders = [
  { id: "4827", customer: "Mercado Bom Preço", total: 1289.5, status: "Em transporte" },
  { id: "4821", customer: "Livraria do Bairro", total: 342.8, status: "Separado" },
  { id: "4809", customer: "Empório Vida Plena", total: 2075.4, status: "Entregue" },
] as const;

const statusColors = {
  "Em transporte": "progress",
  Separado: "warning",
  Entregue: "success",
} as const;

/** A marca da loja, para a barra. */
export function Brand() {
  return (
    <>
      <StoreIcon aria-hidden className="size-5 text-primary" />
      Loja Aurora
    </>
  );
}

/** Um pedaço de tela com cor, texto e selo, para a troca de tema aparecer. */
export function OrdersPanel() {
  const { formatNumber } = useFormat();
  return (
    <div className="grid grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4 p-4">
      {orders.map((order) => (
        <Card key={order.id} title={`Pedido #${order.id}`} subtitle={order.customer}>
          <div className="flex items-center justify-between gap-3">
            <span className="text-ui font-medium tabular-nums">
              {formatNumber("currency", order.total)}
            </span>
            <Chip variant="tonal" color={statusColors[order.status]} density="compact">
              {order.status}
            </Chip>
          </div>
        </Card>
      ))}
    </div>
  );
}
