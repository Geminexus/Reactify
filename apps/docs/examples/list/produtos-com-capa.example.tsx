import { Image, List } from "@geminexus/reactify";
import { useState } from "react";

import { products } from "./produtos-com-foto";

export default function ProductCovers() {
  const [chosen, setChosen] = useState("mochila");
  return (
    <List
      className="w-full"
      label="Produtos"
      // #region capa
      // Miniatura nas linhas do celular; capa no topo do cartão a partir do `md`.
      layout={{ base: "media", md: "grid" }}
      columns={{ base: 2, sm: 3, md: 4 }}
      items={products}
      onItemClick={(product) => setChosen(product.id)}
      render={(product) => ({
        id: product.id,
        title: product.name,
        // A luminária fica sem descrição: o cartão encolhe sem buraco.
        description: product.id === "luminaria" ? undefined : product.price,
        // Sem foto, a `Image` mostra a reserva no mesmo tamanho.
        cover: <Image src={product.photo} alt="" aspect="square" />,
        selected: product.id === chosen,
      })}
      // #endregion
    />
  );
}
