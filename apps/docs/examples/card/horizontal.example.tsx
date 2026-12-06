import { Button, Card, useFormat } from "@geminexus/reactify";

import { products } from "./products";

export default function HorizontalProduct() {
  const { formatNumber, formatCount } = useFormat();
  const lamp = products[1];
  return (
    <Card
      className="w-full max-w-3xl"
      // O layout segue a largura do cartão, não a da tela: lado a lado a
      // partir de 640px de cartão (`sm`); numa coluna estreita, empilhado.
      breakpointsOf="container"
      layout={{ base: "vertical", sm: "horizontal" }}
      // No horizontal, a foto ganha a altura do cartão e corta pelo `object-cover`.
      media={<img src={lamp.image} alt={lamp.alt} className="object-cover" />}
      title={lamp.name}
      subtitle={`${lamp.category} · ${formatCount(lamp.stock)} em estoque`}
      // Na ordem do rodapé, a principal por último; na coluna, ela fica no topo.
      actions={
        <>
          <Button variant="outlined" color="neutral">
            Ver detalhes
          </Button>
          <Button variant="flat" color="primary">
            Adicionar
          </Button>
        </>
      }
    >
      <p className="max-w-[60ch] text-ui text-pretty">
        Braço de aço com duas articulações e cúpula amarela. Lâmpada de LED inclusa.
      </p>
      <span className="text-title tabular-nums">{formatNumber("currency", lamp.price)}</span>
    </Card>
  );
}
