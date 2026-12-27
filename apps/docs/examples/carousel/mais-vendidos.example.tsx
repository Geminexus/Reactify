import { Carousel } from "@geminexus/reactify";

import ProductCard from "./product-card";
import { bestSellers } from "./slides";

export default function BestSellers() {
  return (
    <section className="flex flex-col gap-4" aria-labelledby="mais-vendidos">
      <h3 id="mais-vendidos" className="text-heading">
        Mais vendidos da semana
      </h3>
      <Carousel
        aria-labelledby="mais-vendidos"
        // No celular, um cartão e a ponta do próximo; depois, dois e três por vez.
        slidesPerView={{ base: 1.15, sm: 2, lg: 3 }}
        // As setas na linha de baixo não cobrem o cartão.
        arrows="below"
      >
        {bestSellers.map((product) => (
          <ProductCard key={product.id} product={product} />
        ))}
      </Carousel>
    </section>
  );
}
