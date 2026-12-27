import { Card, Chip, Timeline, type TimelineItem } from "@geminexus/reactify";

// #region etapas
const steps: TimelineItem[] = [
  {
    id: "pago",
    title: "Pagamento aprovado",
    time: "seg., 09:12",
    description: "Cartão de crédito, em 3 parcelas sem juros.",
  },
  {
    id: "separado",
    title: "Pedido separado",
    time: "seg., 15:40",
    description: "3 itens conferidos no Depósito Sul.",
  },
  {
    id: "transporte",
    title: "Em transporte",
    time: "ter., 08:05",
    description: "Saiu de Curitiba com a Rota Sul. Próxima parada: Joinville.",
    // O ponto de agora: anel no marcador e `aria-current` no item.
    current: true,
  },
  // O que ainda não aconteceu: marcador vazado e texto apagado.
  { id: "rota", title: "Saiu para entrega", pending: true },
  { id: "entregue", title: "Entregue", description: "Previsão: sexta-feira.", pending: true },
];
// #endregion

export default function DeliveryTracking() {
  return (
    <Card
      title="Pedido #4827"
      subtitle="Rastreio RS482700BR"
      className="w-full max-w-md"
      headerActions={
        <Chip variant="tonal" color="progress" density="compact">
          Em transporte
        </Chip>
      }
    >
      <Timeline items={steps} />
    </Card>
  );
}
