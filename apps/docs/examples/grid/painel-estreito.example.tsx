import { Card, Col, Grid, Row, useFormat } from "@geminexus/reactify";

import ProductCard from "./product-card";
import { products } from "./products";

export default function NarrowPanel() {
  const { formatNumber } = useFormat();
  return (
    <Row>
      <Col cols={12} md={8}>
        {/* Na coluna larga, a mesma grade abre duas ou três colunas. */}
        <Grid minItemWidth={13}>
          {products.slice(0, 4).map((product) => (
            <ProductCard key={product.sku} product={product} />
          ))}
        </Grid>
      </Col>
      <Col cols={12} md={4}>
        <Card title="Vistos há pouco" subtitle="Nesta visita">
          {/* Na lateral só cabe uma coluna: a grade segue o cartão, não a tela. */}
          <Grid minItemWidth={13} gap="sm">
            {products.slice(3).map((product) => (
              <div
                key={product.sku}
                className="flex flex-col rounded-md bg-muted px-3 py-2 text-ui"
              >
                <span className="font-semibold">{product.name}</span>
                <span className="text-muted-foreground tabular-nums">
                  {formatNumber("currency", product.price)}
                </span>
              </div>
            ))}
          </Grid>
        </Card>
      </Col>
    </Row>
  );
}
