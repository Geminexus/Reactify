import { Card, CheckboxField, Chip, Col, Row, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { produtos } from "./produtos";

const categorias = [...new Set(produtos.map((produto) => produto.categoria))];

export default function LateralEConteudo() {
  const { formatNumber } = useFormat();
  const [marcadas, setMarcadas] = useState<string[]>(categorias);
  const visiveis = produtos.filter((produto) => marcadas.includes(produto.categoria));
  return (
    // Abaixo de 768px (`md`), filtros em cima e produtos embaixo; dele para cima, 3 + 9.
    <Row gap="lg" className="w-full">
      <Col cols={12} md={3}>
        <CheckboxField
          label="Categorias"
          options={categorias.map((categoria) => ({ value: categoria, label: categoria }))}
          value={marcadas}
          onChange={(valor: string[]) => setMarcadas(valor)}
        />
      </Col>
      <Col cols={12} md={9}>
        {/* Os cartões: um por linha no celular e dois a partir de 640px (`sm`). */}
        <Row gap="md">
          {visiveis.map((produto) => (
            <Col key={produto.sku} cols={12} sm={6}>
              <Card title={produto.nome} subtitle={produto.categoria} className="h-full">
                <p className="m-0 flex items-center justify-between gap-2">
                  <span className="font-semibold tabular-nums">
                    {formatNumber("currency", produto.preco)}
                  </span>
                  {produto.estoque === 0 ? (
                    <Chip variant="tonal" color="danger" density="compact">
                      Sem estoque
                    </Chip>
                  ) : (
                    <span className="text-meta text-muted-foreground tabular-nums">
                      {produto.estoque} em estoque
                    </span>
                  )}
                </p>
              </Card>
            </Col>
          ))}
          {visiveis.length === 0 && (
            <Col>
              <p className="m-0 py-6 text-center text-body text-muted-foreground">
                Marque uma categoria para ver os produtos.
              </p>
            </Col>
          )}
        </Row>
      </Col>
    </Row>
  );
}
