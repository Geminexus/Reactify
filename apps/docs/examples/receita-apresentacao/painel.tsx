import { Card, Chip, Metric } from "@geminexus/reactify";

const revenuePerDay = [3120, 3480, 3310, 3890, 4020, 3760, 4310, 4480, 4250, 4690, 4820, 5140];

const recentOrders = [
  { id: "#4821", customer: "Marina Duarte", total: "R$ 389,90", status: "Pago", color: "success" },
  {
    id: "#4820",
    customer: "Otávio Lima",
    total: "R$ 1.240,00",
    status: "Separando",
    color: "progress",
  },
  {
    id: "#4819",
    customer: "Lia Prado",
    total: "R$ 612,50",
    status: "Enviado",
    color: "info",
  },
] as const;

/** A "captura do produto": o painel de vendas da loja, desenhado com peças do kit. */
export function SalesPanel() {
  return (
    <Card variant="outlined" className="w-full text-start shadow-lg">
      <Metric
        size="lg"
        label="Receita de hoje"
        value={5140}
        format="currency"
        delta={{ value: 0.12, format: "percent", label: "vs. ontem", goodWhen: "up" }}
        sparkline={revenuePerDay}
      />
      <ul className="m-0 mt-4 flex list-none flex-col divide-y divide-border border-t border-border p-0">
        {recentOrders.map((order) => (
          <li key={order.id} className="flex items-center gap-3 py-2.5 text-ui">
            <span className="min-w-0 flex-1 whitespace-nowrap text-foreground">
              {order.customer}
            </span>
            <span className="text-muted-foreground tabular-nums">{order.total}</span>
            <Chip variant="tonal" color={order.color} density="compact">
              {order.status}
            </Chip>
          </li>
        ))}
      </ul>
    </Card>
  );
}
