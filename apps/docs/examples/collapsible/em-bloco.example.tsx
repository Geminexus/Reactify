import { Card, Collapsible, DescriptionList } from "@geminexus/reactify";

export default function DetalhesDaEntrega() {
  return (
    <Card title="Entrega" subtitle="Previsão para sexta-feira" className="w-full max-w-md">
      {/* `block`: o botão ocupa a largura do cartão, com a seta no fim. */}
      <Collapsible trigger="Detalhes do transporte" block defaultOpen>
        <DescriptionList
          className="pt-3"
          items={[
            { label: "Transportadora", value: "Rápida Cargas" },
            { label: "Código de rastreio", value: "RC-4821-BR" },
            { label: "Volumes", value: "3 caixas, 14,2 kg" },
          ]}
        />
      </Collapsible>
    </Card>
  );
}
