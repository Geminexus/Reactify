import { Button, Card, useFormat } from "@geminexus/reactify";

import type { Product } from "./products";

/**
 * Cartão de produto: a foto de ponta a ponta no topo (`media`), o nome como
 * título e, no rodapé, o preço ao lado da ação. Com `href`, o cartão inteiro
 * leva à página do produto; o botão fica acima do link e só adiciona.
 */
export default function ProductCard({ product, href }: { product: Product; href?: string }) {
  const { formatNumber, formatCount } = useFormat();
  const soldOut = product.stock === 0;
  return (
    <Card
      media={<img src={product.image} alt={product.alt} className="aspect-video object-cover" />}
      title={product.name}
      subtitle={soldOut ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
      href={href}
      // O rodapé desce até a base: na grade, preço e ação alinham entre os cartões.
      classNames={{ actions: "mt-auto" }}
      actions={
        <>
          <span className="me-auto text-title tabular-nums">
            {formatNumber("currency", product.price)}
          </span>
          <Button variant={soldOut ? "outlined" : "flat"} color={soldOut ? "neutral" : "primary"}>
            {soldOut ? "Avise-me" : "Adicionar"}
          </Button>
        </>
      }
    />
  );
}
