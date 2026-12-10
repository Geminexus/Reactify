import { Card, Container, Image, ScrollRow, useFormat } from "@geminexus/reactify";

import { produtos } from "./produtos";

export default function MaisVendidos() {
  const { formatNumber } = useFormat();
  return (
    <Container className="flex flex-col gap-3 py-6">
      <h2 className="text-title">Mais vendidos</h2>
      {/* #region fileira */}
      <ScrollRow
        label="Mais vendidos"
        // Ao soltar o gesto, o card para alinhado ao início.
        snap="start"
        gap="md"
        // Todos os cards da mesma largura: 160px no celular, 176px a partir de `md`.
        itemWidth={{ base: "40", md: "44" }}
        bleed={{ mobile: true }}
      >
        {produtos.map((produto) => (
          // Cada filho é um item; cards de alturas diferentes ficam iguais.
          <Card
            key={produto.id}
            href={`#produto-${produto.id}`}
            media={<Image src={produto.foto} alt="" aspect="photo" />}
            title={produto.nome}
            subtitle={
              <span className="tabular-nums">{formatNumber("currency", produto.preco)}</span>
            }
          />
        ))}
      </ScrollRow>
      {/* #endregion */}
    </Container>
  );
}
