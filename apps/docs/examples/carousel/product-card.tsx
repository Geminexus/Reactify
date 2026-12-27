import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

import type { BestSeller } from "./slides";

/** O cartão de um produto: a categoria, o nome, o estoque e o preço ao lado da ação. */
export default function ProductCard({ product }: { product: BestSeller }) {
  const { formatNumber, formatCount } = useFormat();
  const soldOut = product.stock === 0;
  return (
    <Card
      title={product.name}
      subtitle={soldOut ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
      // O rodapé desce até a base: o preço alinha entre os slides.
      classNames={{ actions: "mt-auto" }}
      actions={
        <>
          <span className="me-auto text-title tabular-nums">
            {formatNumber("currency", product.price)}
          </span>
          <Button
            variant={soldOut ? "outlined" : "flat"}
            color={soldOut ? "neutral" : "primary"}
            size="sm"
          >
            {soldOut ? "Avise-me" : "Adicionar"}
          </Button>
        </>
      }
    >
      <Chip variant="tonal" density="compact" className="self-start">
        {product.category}
      </Chip>
    </Card>
  );
}
