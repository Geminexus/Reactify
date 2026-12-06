import { ButtonToggle, Chip, Container, type ContainerWidth } from "@geminexus/reactify";
import { useState } from "react";

const pedidos = [
  { codigo: "4F2A9C", cliente: "Mercado Bom Preço", situacao: "Em separação" },
  { codigo: "4F2B11", cliente: "Padaria Estrela", situacao: "Despachado" },
  { codigo: "4F2B3E", cliente: "Farmácia Vida", situacao: "Aguardando pagamento" },
];

const larguras: Record<ContainerWidth, string> = {
  full: "toda a largura",
  contained: "até 1152px",
  narrow: "até 768px",
};

export default function LargurasDoContainer() {
  const [largura, setLargura] = useState<ContainerWidth>("contained");
  return (
    <div className="flex w-full flex-col gap-4">
      <ButtonToggle
        label="Largura do contêiner"
        mandatory
        value={[largura]}
        onValueChange={([valor]) => valor && setLargura(valor as ContainerWidth)}
        items={(Object.keys(larguras) as ContainerWidth[]).map((valor) => ({
          value: valor,
          label: valor,
        }))}
        classNames={{ item: "font-mono" }}
      />
      {/* O fundo mostra a faixa toda; o contêiner limita, centra e põe as calhas. */}
      <div className="rounded-lg bg-muted py-4">
        <Container width={largura} className="rounded-md bg-background py-4">
          <p className="m-0 mb-3 flex items-baseline justify-between gap-3">
            <span className="font-semibold">Pedidos de hoje</span>
            <span className="text-meta text-muted-foreground">{larguras[largura]}</span>
          </p>
          <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
            {pedidos.map((pedido) => (
              <li key={pedido.codigo} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-2">
                <span className="font-mono text-meta">{pedido.codigo}</span>
                <span className="min-w-0 flex-1 text-body">{pedido.cliente}</span>
                <Chip variant="tonal" density="compact">
                  {pedido.situacao}
                </Chip>
              </li>
            ))}
          </ul>
        </Container>
      </div>
    </div>
  );
}
