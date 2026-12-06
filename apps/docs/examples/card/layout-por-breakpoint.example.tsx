import { Button, Card, useFormat } from "@geminexus/reactify";

import { products, type Product } from "./products";

function ProductRow({ product, className }: { product: Product; className?: string }) {
  const { formatNumber, formatCount } = useFormat();
  return (
    <Card
      className={className}
      // Horizontal a partir de 640px de cartão (`sm`); abaixo, empilhado.
      layout={{ base: "vertical", sm: "horizontal" }}
      breakpointsOf="container"
      media={<img src={product.image} alt={product.alt} className="object-cover" />}
      title={product.name}
      subtitle={`${product.sku} · ${formatCount(product.stock)} em estoque`}
      actions={
        <>
          <Button variant="outlined" color="neutral">
            Editar
          </Button>
          <Button variant="flat" color="primary">
            Repor estoque
          </Button>
        </>
      }
    >
      <span className="text-title tabular-nums">{formatNumber("currency", product.price)}</span>
    </Card>
  );
}

export default function LayoutByBreakpoint() {
  return (
    <div className="flex w-full flex-col gap-4">
      <ProductRow product={products[3]} className="w-full" />
      <ProductRow product={products[0]} className="w-full max-w-80" />
    </div>
  );
}
