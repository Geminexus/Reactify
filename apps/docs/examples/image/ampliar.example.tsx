import { Image } from "@geminexus/reactify";

import { products } from "./products";

const product = products[0]!;

export default function ZoomablePhoto() {
  return (
    <div className="w-full max-w-xs">
      {/* `zoom` abre a foto em tela cheia; `caption` é a legenda dela lá. */}
      <Image
        src={product.photo}
        alt={product.name}
        caption={product.name}
        aspect="square"
        rounded="xl"
        zoom
      />
    </div>
  );
}
