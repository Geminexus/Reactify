import { Button, Card, Col, Row, SelectField, TextField, useFormat } from "@geminexus/reactify";
import { useState } from "react";

const itens = [
  { produto: "Café torrado e moído, 500 g", quantidade: 10, preco: 18.5 },
  { produto: "Arroz tipo 1, 5 kg", quantidade: 4, preco: 27.9 },
];

const fretes = { expressa: 39.9, normal: 19.9, retirada: 0 } as const;
type Entrega = keyof typeof fretes;

export default function FormularioEResumo() {
  const { formatNumber } = useFormat();
  const [entrega, setEntrega] = useState<Entrega>("normal");
  const subtotal = itens.reduce((soma, item) => soma + item.quantidade * item.preco, 0);
  return (
    // Abaixo de 1024px (`lg`), o resumo desce para baixo do formulário; dele para cima, 8 + 4.
    <Row gap={{ base: "md", lg: "xl" }} className="w-full">
      <Col cols={12} lg={8}>
        <Card headingLevel={2} title="Endereço de entrega">
          <Row gap="md">
            <Col cols={12}>
              <TextField label="Cliente" defaultValue="Mercado Bom Preço" />
            </Col>
            <Col cols={12} md={8}>
              <TextField label="Rua" defaultValue="Avenida Anhanguera" />
            </Col>
            <Col cols={12} md={4}>
              <TextField label="Número" defaultValue="1520" />
            </Col>
            <Col cols={12} md={6}>
              <TextField label="Cidade" defaultValue="Goiânia" />
            </Col>
            <Col cols={12} md={6}>
              <SelectField
                label="Entrega"
                value={entrega}
                onChange={(valor) => valor && setEntrega(valor as Entrega)}
                options={[
                  { value: "expressa", label: "Expressa, em 1 dia útil" },
                  { value: "normal", label: "Normal, em 3 dias úteis" },
                  { value: "retirada", label: "Retirada na loja" },
                ]}
              />
            </Col>
          </Row>
        </Card>
      </Col>
      <Col cols={12} lg={4}>
        <Card headingLevel={2} title="Resumo">
          {/* Sem espaço entre as colunas: o fio do total corre inteiro; o `pe-4` separa. */}
          <dl className="m-0 grid grid-cols-[1fr_auto] gap-y-2 text-body">
            {itens.map((item) => (
              <div key={item.produto} className="contents">
                <dt className="pe-4 text-muted-foreground">
                  {item.produto} × {item.quantidade}
                </dt>
                <dd className="m-0 text-end tabular-nums">
                  {formatNumber("currency", item.quantidade * item.preco)}
                </dd>
              </div>
            ))}
            <dt className="pe-4 text-muted-foreground">Frete</dt>
            <dd className="m-0 text-end tabular-nums">
              {formatNumber("currency", fretes[entrega])}
            </dd>
            <dt className="border-t border-border pe-4 pt-2 font-semibold">Total</dt>
            <dd className="m-0 border-t border-border pt-2 text-end font-semibold tabular-nums">
              {formatNumber("currency", subtotal + fretes[entrega])}
            </dd>
          </dl>
          <Button variant="flat" color="primary" block className="mt-4">
            Fechar pedido
          </Button>
        </Card>
      </Col>
    </Row>
  );
}
