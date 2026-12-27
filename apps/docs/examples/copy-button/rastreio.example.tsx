import { Chip, CopyButton } from "@geminexus/reactify";

const deliveries = [
  { id: "4827", customer: "Mercado Bom Preço", code: "BR482715930PT", status: "Em transporte" },
  {
    id: "4821",
    customer: "Livraria do Bairro",
    code: "BR482112044PT",
    status: "Saiu para entrega",
  },
  { id: "4809", customer: "Empório Vida Plena", code: "BR480977316PT", status: "Entregue" },
] as const;

const statusColors = {
  "Em transporte": "progress",
  "Saiu para entrega": "warning",
  Entregue: "success",
} as const;

export default function TrackingCodes() {
  return (
    <ul className="flex w-full max-w-md flex-col divide-y divide-border">
      {deliveries.map((delivery) => (
        <li key={delivery.id} className="flex items-center gap-3 py-2.5">
          <div className="flex min-w-0 flex-1 flex-col items-start gap-1">
            <span className="text-ui font-medium break-words">
              #{delivery.id} · {delivery.customer}
            </span>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-1">
              <Chip variant="tonal" color={statusColors[delivery.status]} density="compact">
                {delivery.status}
              </Chip>
              <code className="font-mono text-meta text-muted-foreground">{delivery.code}</code>
            </div>
          </div>
          {/* Só ícone: o nome acessível diz o que cada botão copia. */}
          <CopyButton
            value={delivery.code}
            aria-label={`Copiar o código de rastreio do pedido ${delivery.id}`}
          />
        </li>
      ))}
    </ul>
  );
}
