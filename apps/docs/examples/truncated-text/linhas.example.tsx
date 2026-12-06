import { Card, TruncatedText, TruncatedTextGroup } from "@geminexus/reactify";

const products = [
  {
    name: "Garrafa térmica de inox 750 ml",
    price: "R$ 69,90",
    description:
      "Parede dupla de inox: mantém o café quente por 12 horas e a água gelada por 24. Tampa rosqueável com trava, alça dobrável e boca larga para pôr gelo e lavar com escova.",
  },
  {
    name: "Caneca de cerâmica 350 ml",
    price: "R$ 39,90",
    description: "Esmalte fosco, vai ao micro-ondas.",
  },
];

export default function ProductDescriptions() {
  return (
    <TruncatedTextGroup>
      <div className="grid w-full grid-cols-[repeat(auto-fit,minmax(14rem,1fr))] gap-4">
        {products.map((product) => (
          <Card
            key={product.name}
            title={product.name}
            classNames={{ actions: "mt-auto" }}
            actions={<span className="me-auto text-title tabular-nums">{product.price}</span>}
          >
            <TruncatedText
              lines={2}
              text={product.description}
              className="text-meta text-muted-foreground"
            />
          </Card>
        ))}
      </div>
    </TruncatedTextGroup>
  );
}
