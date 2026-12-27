import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

import type { Product } from "./products";

/**
 * Cartão de produto da grade: a categoria num selo, o nome, o estoque e, no
 * rodapé, o preço ao lado da ação. O rodapé desce até a base, para o preço
 * alinhar entre os cartões da mesma linha.
 */
export default function ProductCard({ product }: { product: Product }) {
  const { formatNumber, formatCount } = useFormat();
  const soldOut = product.stock === 0;
  return (
    <Card
      title={product.name}
      subtitle={soldOut ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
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
