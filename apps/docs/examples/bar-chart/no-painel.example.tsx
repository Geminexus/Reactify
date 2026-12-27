import { BarChart, Card, Col, Metric, Row } from "@geminexus/reactify";

import { semester } from "./dados";

export default function RevenuePanel() {
  const total = semester.reduce((sum, month) => sum + month.receita, 0);
  const last = semester[semester.length - 1];
  const previous = semester[semester.length - 2];
  return (
    <Row gap="md">
      <Col cols={12} md={4}>
        <Card variant="outlined" className="h-full">
          <Metric
            size="lg"
            label="Receita no semestre"
            value={total}
            format="currency"
            delta={{
              value: (last.receita - previous.receita) / previous.receita,
              format: "percent",
              fractionDigits: 1,
              label: "junho vs. maio",
              goodWhen: "up",
            }}
          />
        </Card>
      </Col>
      <Col cols={12} md={8}>
        <Card variant="outlined" title="Receita e despesa" subtitle="Janeiro a junho">
          <BarChart
            label="Receita e despesa por mês"
            height={200}
            items={semester}
            series={[
              { key: "receita", label: "Receita" },
              { key: "despesa", label: "Despesa", color: "warning" },
            ]}
            format="currency"
            tickFormat="compact"
            categoryLabel="Mês"
          />
        </Card>
      </Col>
    </Row>
  );
}
