import { Card, Image } from "@geminexus/reactify";

import { banner, products } from "./products";

export default function Showcase() {
  return (
    <div className="flex flex-col gap-6">
      {/* A imagem do topo da página carrega já, com prioridade. */}
      <Card
        media={<Image src={banner} alt="" aspect="video" loading="eager" fetchPriority="high" />}
        title="Coleção de outono"
        subtitle="32 produtos"
        href="#colecao"
      />
      <ul className="grid grid-cols-[repeat(auto-fill,minmax(9rem,1fr))] gap-4">
        {products.map((product) => (
          <li key={product.id} className="flex min-w-0 flex-col gap-2">
            {/* O nome está escrito embaixo: a imagem é decorativa. */}
            <Image
              src={product.photo}
              alt=""
              aspect={{ base: "square", md: "photo" }}
              rounded="lg"
            />
            <span className="text-ui line-clamp-2">{product.name}</span>
            <span className="text-meta text-muted-foreground tabular-nums">{product.price}</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
