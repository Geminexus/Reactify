import { ButtonToggle, Card, DateField, KitProvider, useFormat } from "@geminexus/reactify";
import { useState } from "react";

import { pedido } from "./pedido";

// O texto do app segue o idioma escolhido; o do kit (calendário, formato da
// data digitada) e os números vêm do `locale` do provider.
const opcoes = {
  "pt-BR": {
    moeda: "BRL",
    pedido: "Pedido",
    criado: "Criado em",
    total: "Total",
    entrega: "Entrega prevista",
  },
  "en-US": {
    moeda: "USD",
    pedido: "Order",
    criado: "Created on",
    total: "Total",
    entrega: "Expected delivery",
  },
} as const;

type Idioma = keyof typeof opcoes;

function ResumoDoPedido({ idioma }: { idioma: Idioma }) {
  const { formatDate, formatNumber } = useFormat();
  const rotulos = opcoes[idioma];
  return (
    <Card
      title={`${rotulos.pedido} ${pedido.codigo}`}
      subtitle={pedido.cliente}
      className="w-full max-w-md"
    >
      <dl className="m-0 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1 text-body">
        <dt className="text-muted-foreground">{rotulos.criado}</dt>
        <dd className="m-0 tabular-nums">{formatDate(pedido.criadoEm, "datetime")}</dd>
        <dt className="text-muted-foreground">{rotulos.total}</dt>
        <dd className="m-0 font-semibold tabular-nums">{formatNumber("currency", pedido.total)}</dd>
      </dl>
      <DateField
        label={rotulos.entrega}
        defaultValue={pedido.entregaPrevista}
        valueFormat="iso"
        className="mt-4"
      />
    </Card>
  );
}

export default function Idioma() {
  const [idioma, setIdioma] = useState<Idioma>("pt-BR");
  return (
    <div className="flex w-full flex-col items-center gap-4">
      <ButtonToggle
        label="Idioma do pedido"
        mandatory
        value={[idioma]}
        onValueChange={([proximo]) => proximo && setIdioma(proximo as Idioma)}
        items={[
          { value: "pt-BR", label: "pt-BR · BRL" },
          { value: "en-US", label: "en-US · USD" },
        ]}
      />
      {/* O `lang` diz ao leitor de tela em que língua ler o quadro. */}
      <div lang={idioma} className="flex w-full justify-center">
        <KitProvider locale={idioma} currency={opcoes[idioma].moeda}>
          <ResumoDoPedido idioma={idioma} />
        </KitProvider>
      </div>
    </div>
  );
}
