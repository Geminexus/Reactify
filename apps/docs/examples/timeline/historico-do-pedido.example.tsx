import { Timeline, type TimelineItem } from "@geminexus/reactify";
import {
  CreditCardIcon,
  PackageCheckIcon,
  RotateCcwIcon,
  ShoppingCartIcon,
  TruckIcon,
} from "lucide-react";

// O tom diz o tipo do evento: neutro para o registro, verde para o que deu
// certo, azul para o transporte e vermelho para o problema.
const events: TimelineItem[] = [
  {
    id: "criado",
    title: "Pedido #4827 criado",
    time: "12/03, 09:10",
    description: "3 produtos, pela loja virtual.",
    icon: <ShoppingCartIcon aria-hidden />,
    color: "neutral",
  },
  {
    id: "pago",
    title: "Pagamento aprovado",
    time: "12/03, 09:12",
    description: "Cartão de crédito, em 3 parcelas sem juros.",
    icon: <CreditCardIcon aria-hidden />,
    color: "success",
  },
  {
    id: "enviado",
    title: "Enviado pela Rota Sul",
    time: "13/03, 08:05",
    description: "Código de rastreio RS482700BR.",
    icon: <TruckIcon aria-hidden />,
    color: "info",
  },
  {
    id: "devolvido",
    title: "Item devolvido",
    time: "18/03, 14:30",
    description: "Luminária de mesa articulada: chegou com a cúpula trincada.",
    icon: <RotateCcwIcon aria-hidden />,
    color: "danger",
  },
  {
    id: "reenviado",
    title: "Novo item entregue",
    time: "21/03, 11:02",
    description: "Recebido por Marina Duarte, na portaria.",
    icon: <PackageCheckIcon aria-hidden />,
    color: "success",
  },
];

export default function OrderHistory() {
  return (
    <div className="w-full max-w-md">
      <h3 className="mb-4 text-title">Histórico do pedido</h3>
      <Timeline items={events} headingLevel={4} />
    </div>
  );
}
