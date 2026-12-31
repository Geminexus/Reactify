import { TransferList, type TransferListItem } from "@geminexus/reactify";

const names = [
  "Café torrado em grãos 1 kg",
  "Café moído extraforte 500 g",
  "Chá verde em sachê 25 un.",
  "Chá de camomila 15 un.",
  "Açúcar demerara 1 kg",
  "Adoçante líquido 100 ml",
  "Leite integral 1 L",
  "Leite em pó 400 g",
  "Biscoito de polvilho 200 g",
  "Biscoito integral de aveia 150 g",
  "Torrada multigrãos 160 g",
  "Geleia de morango 320 g",
  "Mel silvestre 500 g",
  "Granola tradicional 800 g",
  "Suco de uva integral 1,5 L",
  "Água de coco 1 L",
  "Achocolatado em pó 400 g",
  "Cápsulas de café 10 un.",
  "Filtro de papel 103 30 un.",
  "Caneca de cerâmica 300 ml",
];

const products: TransferListItem[] = names.map((label, index) => ({
  id: `sku-${1001 + index}`,
  label,
  description: `SKU ${1001 + index}`,
}));

export default function Busca() {
  return (
    <TransferList
      items={products}
      defaultValue={["sku-1001", "sku-1018"]}
      titles={{ available: "Produtos", chosen: "Na promoção" }}
      emptyText={{ chosen: "Nenhum produto na promoção." }}
      // A busca olha o nome e a descrição; a promoção aceita até cinco produtos.
      searchable
      max={5}
    />
  );
}
