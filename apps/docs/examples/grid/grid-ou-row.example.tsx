import { Button, Card, Col, DescriptionList, Grid, Row } from "@geminexus/reactify";

const metrics = [
  { id: "pedidos", label: "Pedidos hoje", value: "128" },
  { id: "separacao", label: "Em separação", value: "23" },
  { id: "transporte", label: "Em transporte", value: "61" },
  { id: "atrasados", label: "Atrasados", value: "4" },
];

export default function GridOrRow() {
  return (
    // Proporção fixa entre as duas áreas (8 + 4): Row e Col.
    <Row>
      <Col cols={12} md={8}>
        {/* Itens iguais, em quantas colunas couberem: Grid. */}
        <Grid minItemWidth={9} gap="sm">
          {metrics.map((metric) => (
            <Card key={metric.id} density="compact" title={metric.label}>
              <span className="text-section tabular-nums">{metric.value}</span>
            </Card>
          ))}
        </Grid>
      </Col>
      <Col cols={12} md={4}>
        <Card
          title="Próxima coleta"
          actions={
            <Button variant="flat" color="primary" block>
              Imprimir romaneio
            </Button>
          }
        >
          <DescriptionList
            items={[
              { label: "Transportadora", value: "Rota Sul" },
              { label: "Horário", value: "14h" },
              { label: "Volumes", value: "37" },
            ]}
          />
        </Card>
      </Col>
    </Row>
  );
}
