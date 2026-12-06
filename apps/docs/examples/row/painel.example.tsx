import { ButtonToggle, Card, Chip, Col, Metric, Row, type FlexAlign } from "@geminexus/reactify";
import { useState } from "react";

const metricas = [
  { rotulo: "Pedidos no mês", valor: 1248, formato: "integer", variacao: 0.08 },
  { rotulo: "Faturamento", valor: 182430, formato: "currency", variacao: 0.12 },
  { rotulo: "Ticket médio", valor: 146.17, formato: "currency", variacao: -0.03 },
  { rotulo: "Entregas atrasadas", valor: 14, formato: "integer", variacao: -0.21 },
] as const;

const atrasadas = [
  { codigo: "E-2045", cliente: "Padaria Estrela", atraso: "2 h" },
  { codigo: "E-2052", cliente: "Farmácia Vida", atraso: "1 dia" },
  { codigo: "E-2058", cliente: "Oficina Rocha", atraso: "40 min" },
];

const tarefas = ["Conferir o estoque de café", "Emitir a fatura FT-2026-0331"];

export default function Painel() {
  const [alinhamento, setAlinhamento] = useState<FlexAlign>("stretch");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Alinhamento das colunas"
        mandatory
        value={[alinhamento]}
        onValueChange={([valor]) => valor && setAlinhamento(valor as FlexAlign)}
        items={[
          { value: "stretch", label: "stretch" },
          { value: "start", label: "start" },
        ]}
        classNames={{ item: "font-mono" }}
      />
      {/* 8px entre os cartões no celular; 24px a partir de 1024px (`lg`). */}
      <Row gap={{ base: "sm", lg: "lg" }} align={alinhamento}>
        {metricas.map((metrica) => (
          // Um por linha no celular, dois a partir de 640px (`sm`), quatro a partir de 1024px (`lg`).
          <Col key={metrica.rotulo} cols={12} sm={6} lg={3}>
            <Card className="h-full">
              <Metric
                label={metrica.rotulo}
                value={metrica.valor}
                format={metrica.formato}
                delta={{
                  value: metrica.variacao,
                  format: "percent",
                  label: "vs. fevereiro",
                  goodWhen: metrica.rotulo === "Entregas atrasadas" ? "down" : "up",
                }}
              />
            </Card>
          </Col>
        ))}
        <Col cols={12} lg={8}>
          <Card headingLevel={2} title="Entregas atrasadas" className="h-full">
            <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
              {atrasadas.map((entrega) => (
                <li key={entrega.codigo} className="flex items-center gap-3 py-3 text-body">
                  <span className="font-mono text-meta">{entrega.codigo}</span>
                  <span className="min-w-0 flex-1">{entrega.cliente}</span>
                  <Chip variant="tonal" color="warning" density="compact">
                    {entrega.atraso}
                  </Chip>
                </li>
              ))}
            </ul>
          </Card>
        </Col>
        <Col cols={12} lg={4}>
          {/* Mais curto que a coluna ao lado: com `stretch`, estica até a altura dela. */}
          <Card headingLevel={2} title="Tarefas de hoje" className="h-full">
            <ul className="m-0 flex list-disc flex-col gap-1 ps-5 text-body">
              {tarefas.map((tarefa) => (
                <li key={tarefa}>{tarefa}</li>
              ))}
            </ul>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
