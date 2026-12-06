import {
  Button,
  ButtonToggle,
  Card,
  Col,
  Metric,
  Row,
  SplitLayout,
  Stack,
  useFormat,
} from "@geminexus/reactify";
import { useState } from "react";

const produtos = [
  { sku: "CAF-500", nome: "Café torrado e moído, 500 g", preco: 18.5, estoque: 46 },
  { sku: "ARZ-5KG", nome: "Arroz tipo 1, 5 kg", preco: 27.9, estoque: 120 },
  { sku: "LEI-1L", nome: "Leite integral, 1 l", preco: 5.49, estoque: 210 },
  { sku: "QJO-500", nome: "Queijo muçarela fatiado, 500 g", preco: 32.9, estoque: 17 },
];

type Escopo = "container" | "screen";

export default function EscopoDoPainel() {
  const { formatNumber } = useFormat();
  const [escopo, setEscopo] = useState<Escopo>("container");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Breakpoints do conteúdo"
        mandatory
        value={[escopo]}
        onValueChange={([valor]) => valor && setEscopo(valor as Escopo)}
        items={[
          { value: "container", label: "do painel" },
          { value: "screen", label: "da tela" },
        ]}
      />
      <SplitLayout
        breakpointsOf={escopo}
        stackBelow="md"
        asideLabel="Estoque"
        aside={
          <Card headingLevel={2} title="Estoque" density="compact">
            {/* No painel de 320px, `md` nunca chega: as métricas ficam empilhadas. */}
            <Stack direction={{ base: "vertical", md: "horizontal" }} gap="md">
              <Metric label="Produtos ativos" value={4} />
              <Metric label="Valor em estoque" value={7381.6} format="currency" />
            </Stack>
            <Button block className="mt-4">
              Pedir reposição
            </Button>
          </Card>
        }
      >
        {/* Dois cartões por linha quando o painel (ou a tela) passa de 768px (`md`). */}
        <Row gap="md">
          {produtos.map((produto) => (
            <Col key={produto.sku} cols={12} md={6}>
              <Card title={produto.nome} className="h-full">
                <p className="m-0 flex justify-between gap-2 text-body">
                  <span className="font-semibold tabular-nums">
                    {formatNumber("currency", produto.preco)}
                  </span>
                  <span className="text-muted-foreground tabular-nums">
                    {produto.estoque} em estoque
                  </span>
                </p>
              </Card>
            </Col>
          ))}
        </Row>
      </SplitLayout>
    </div>
  );
}
