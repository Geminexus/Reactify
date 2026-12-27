import { Card, Col, DonutChart, Metric, Row, Stack } from "@geminexus/reactify";

import { ordersByChannel, salesByCategory } from "./dados";

export default function SalesPanel() {
  const sales = salesByCategory.reduce((sum, category) => sum + category.value, 0);
  const orders = ordersByChannel.reduce((sum, channel) => sum + channel.value, 0);
  return (
    <Row gap="md">
      <Col cols={12} md={5}>
        <Stack gap="md" className="h-full">
          <Card variant="outlined">
            <Metric size="lg" label="Vendas no mês" value={sales} format="currency" />
          </Card>
          <Card variant="outlined">
            <Metric label="Ticket médio" value={sales / orders} format="currency" />
          </Card>
        </Stack>
      </Col>
      <Col cols={12} md={7}>
        <Card variant="outlined" title="Vendas por categoria" subtitle="Março de 2026">
          <DonutChart
            label="Vendas do mês por categoria"
            size={160}
            items={salesByCategory}
            format="currency"
            // O número do cartão ao lado já diz o total: o miolo fica só com o rótulo curto.
            centerValue={null}
            centerLabel="5 categorias"
            valueLabel="Vendas"
          />
        </Card>
      </Col>
    </Row>
  );
}
