import { Card, Col, LineChart, Metric, Row } from "@geminexus/reactify";

import { weeks } from "./dados";

export default function OrdersPanel() {
  const last = weeks[weeks.length - 1];
  const previous = weeks[weeks.length - 2];
  return (
    <Row gap="md">
      <Col cols={12} md={4}>
        <Card variant="outlined" className="h-full">
          <Metric
            size="lg"
            label="Pedidos na semana"
            value={last.pedidos}
            delta={{
              value: last.pedidos - previous.pedidos,
              label: "vs. semana anterior",
              goodWhen: "up",
            }}
          />
        </Card>
      </Col>
      <Col cols={12} md={8}>
        <Card variant="outlined" title="Pedidos e entregas" subtitle="Últimas 12 semanas">
          <LineChart
            label="Pedidos e entregas por semana"
            height={200}
            items={weeks}
            series={[
              { key: "pedidos", label: "Pedidos" },
              { key: "entregas", label: "Entregas", color: "success" },
            ]}
            categoryLabel="Semana"
          />
        </Card>
      </Col>
    </Row>
  );
}
