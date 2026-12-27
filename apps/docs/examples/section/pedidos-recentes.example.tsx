import { Button, Card, Chip, Grid, Section, useFormat } from "@geminexus/reactify";
import { ArrowRightIcon } from "lucide-react";

import { orders } from "./orders";

export default function RecentOrders() {
  const { formatNumber } = useFormat();
  return (
    // #region secao
    <Section
      id="pedidos-recentes"
      title="Pedidos recentes"
      description="Os três últimos pedidos da loja."
      spacing="sm"
      actions={
        <Button
          href="/pedidos"
          variant="text"
          color="primary"
          appendIcon={<ArrowRightIcon aria-hidden />}
        >
          Ver todos
        </Button>
      }
    >
      <Grid minItemWidth={14}>
        {orders.map((order) => (
          <Card
            key={order.id}
            title={`Pedido #${order.id}`}
            subtitle={order.customer}
            href={`/pedidos/${order.id}`}
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <Chip variant="tonal" color={order.tone} density="compact">
                {order.status}
              </Chip>
              <span className="text-title tabular-nums">
                {formatNumber("currency", order.total)}
              </span>
            </div>
          </Card>
        ))}
      </Grid>
    </Section>
    // #endregion
  );
}
