import { Button, Card, Chip, useFormat } from "@geminexus/reactify";

import { products } from "./products";

export default function ClickableProduct() {
  const { formatNumber, formatCount } = useFormat();
  const lamp = products[1];
  return (
    <Card
      className="w-full max-w-80"
      media={<img src={lamp.image} alt={lamp.alt} className="aspect-video object-cover" />}
      title={lamp.name}
      href={`/produtos/${lamp.sku}`}
      subtitle={`${formatCount(lamp.stock)} em estoque`}
      // O chip e o botão ficam acima do link esticado: cada um faz a própria ação.
      headerActions={<Chip href="/produtos?categoria=iluminacao">{lamp.category}</Chip>}
      actions={
        <>
          <span className="me-auto text-title tabular-nums">
            {formatNumber("currency", lamp.price)}
          </span>
          <Button variant="flat" color="primary">
            Adicionar
          </Button>
        </>
      }
    />
  );
}
