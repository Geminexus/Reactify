import { Card, ScrollArea, Timeline } from "@geminexus/reactify";

const eventos = [
  { id: "1", title: "Pedido criado", description: "Segunda-feira, 9h12" },
  { id: "2", title: "Pagamento aprovado", description: "Segunda-feira, 9h14" },
  { id: "3", title: "Nota fiscal emitida", description: "Segunda-feira, 10h40" },
  { id: "4", title: "Separação iniciada", description: "Terça-feira, 8h05" },
  { id: "5", title: "Separação concluída", description: "Terça-feira, 11h30" },
  { id: "6", title: "Coletado pela transportadora", description: "Terça-feira, 16h20" },
  { id: "7", title: "Em trânsito para Curitiba", description: "Quarta-feira, 6h00" },
  { id: "8", title: "Saiu para entrega", description: "Quinta-feira, 8h45" },
];

export default function HistoricoDoPedido() {
  return (
    <Card title="Histórico do pedido 1042" className="w-full max-w-md">
      {/* A altura vai na raiz; o que passa dela rola por dentro. */}
      <ScrollArea className="h-56" label="Histórico do pedido 1042">
        <Timeline items={eventos} className="pe-3" />
      </ScrollArea>
    </Card>
  );
}
