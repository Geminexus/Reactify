import { Stack, List, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const products = [
  { sku: "CAF-006", name: "Cafeteira italiana 6 xícaras", supplier: "Casa Ponto", stock: 148 },
  { sku: "LUM-112", name: "Luminária de mesa articulada", supplier: "Ilumina Sul", stock: 6 },
  { sku: "CAD-A5P", name: "Caderno pautado A5", supplier: "Papelaria Ponto Final", stock: 0 },
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", supplier: "Casa Ponto", stock: 12 },
];

const bestSellers = [
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", sold: 1240 },
  { sku: "CAF-006", name: "Cafeteira italiana 6 xícaras", sold: 980 },
  { sku: "CAD-A5P", name: "Caderno pautado A5", sold: 733 },
];

export default function ProductsByCode() {
  const { formatCount } = useFormat();
  const [preloaded, setPreloaded] = useState<string>();
  return (
    <Stack className="w-full" gap="lg">
      <List
        className="w-full"
        label="Produtos por código"
        layout="media"
        // #region codigo
        mediaSize="auto"
        mediaFrame="none"
        classNames={{ media: "w-20 font-mono text-meta" }}
        // #endregion
        items={products}
        // #region preload
        itemProps={(product) => ({
          onPointerEnter: () => setPreloaded(product.sku),
          "data-preloaded": product.sku === preloaded ? "" : undefined,
        })}
        // #endregion
        render={(product) => ({
          id: product.sku,
          href: `/produtos/${product.sku}`,
          media: product.sku,
          title: product.name,
          description: product.supplier,
          meta: product.sku === preloaded ? "pré-carregado" : undefined,
          details: (
            <span className="tabular-nums">
              {product.stock === 0 ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
            </span>
          ),
        })}
      />
      <List
        className="w-full"
        label="Mais vendidos do mês"
        // #region ordered
        ordered
        // #endregion
        items={bestSellers}
        render={(product) => ({
          id: product.sku,
          title: product.name,
          details: <span className="tabular-nums">{formatCount(product.sold)} vendidos</span>,
        })}
      />
    </Stack>
  );
}
