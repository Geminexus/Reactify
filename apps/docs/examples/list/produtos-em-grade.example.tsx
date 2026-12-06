import { List, useFormat } from "@geminexus/reactify";
import { useState } from "react";
import { CoffeeIcon, CupSodaIcon, LampDeskIcon, NotebookIcon, SproutIcon } from "lucide-react";

const products = [
  {
    sku: "CAF-006",
    name: "Cafeteira italiana 6 xícaras",
    price: 189.9,
    stock: 148,
    icon: CoffeeIcon,
  },
  {
    sku: "LUM-112",
    name: "Luminária de mesa articulada",
    price: 239,
    stock: 6,
    icon: LampDeskIcon,
  },
  { sku: "CAD-A5P", name: "Caderno pautado A5", price: 32.5, stock: 0, icon: NotebookIcon },
  { sku: "GAR-500", name: "Garrafa térmica 500 ml", price: 89, stock: 12, icon: CupSodaIcon },
  { sku: "VAS-030", name: "Vaso de cerâmica 30 cm", price: 74.9, stock: 73, icon: SproutIcon },
];

export default function ProductGrid() {
  const { formatNumber, formatCount } = useFormat();
  const [chosen, setChosen] = useState("LUM-112");
  return (
    <List
      className="w-full"
      label="Produtos"
      // #region colunas
      layout="grid"
      columns={{ base: 1, sm: 2, lg: 3 }}
      // #endregion
      items={products}
      onItemClick={(product) => setChosen(product.sku)}
      render={(product) => ({
        id: product.sku,
        title: product.name,
        description: product.sku,
        media: <product.icon aria-hidden />,
        details: (
          <>
            <span className="tabular-nums">{formatNumber("currency", product.price)}</span>
            <span className="tabular-nums">
              {product.stock === 0 ? "Esgotado" : `${formatCount(product.stock)} em estoque`}
            </span>
          </>
        ),
        selected: product.sku === chosen,
      })}
    />
  );
}
