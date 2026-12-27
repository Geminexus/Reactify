import { Card, Metric, Row, Col } from "@geminexus/reactify";

import { averageTicket, ordersPerDay, returnsPerDay } from "./series";

export default function SalesPanel() {
  return (
    <Row gap="md">
      <Col cols={12} md={4}>
        <Card variant="outlined">
          <Metric
            size="lg"
            label="Pedidos hoje"
            value={46}
            delta={{ value: 0.18, format: "percent", label: "vs. ontem", goodWhen: "up" }}
            sparkline={ordersPerDay}
          />
        </Card>
      </Col>
      <Col cols={12} md={4}>
        <Card variant="outlined">
          <Metric
            size="lg"
            label="Devoluções hoje"
            value={2}
            delta={{ value: -2, label: "vs. ontem", goodWhen: "down" }}
            sparkline={returnsPerDay}
          />
        </Card>
      </Col>
      <Col cols={12} md={4}>
        <Card variant="outlined">
          <Metric
            size="lg"
            label="Ticket médio"
            value={182.4}
            format="currency"
            sparkline={averageTicket}
          />
        </Card>
      </Col>
    </Row>
  );
}
