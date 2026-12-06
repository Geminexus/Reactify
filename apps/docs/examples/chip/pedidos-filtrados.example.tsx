import { Button, Chip, List, useFormat } from "@geminexus/reactify";
import { CircleCheckIcon, ClockIcon, FilterXIcon, TruckIcon } from "lucide-react";
import { useState } from "react";

type Status = "paid" | "pending" | "shipping";

const statuses = {
  paid: { label: "Pago", color: "success", icon: <CircleCheckIcon /> },
  pending: { label: "Aguardando pagamento", color: "warning", icon: <ClockIcon /> },
  shipping: { label: "Em transporte", color: "progress", icon: <TruckIcon /> },
} as const;

const orders: { id: string; customer: string; total: number; status: Status }[] = [
  { id: "2026-0457", customer: "Mercado Central", total: 1_345.6, status: "paid" },
  { id: "2026-0458", customer: "Padaria Trigo Fino", total: 389.9, status: "pending" },
  { id: "2026-0459", customer: "Livraria do Bairro", total: 712.4, status: "shipping" },
  { id: "2026-0460", customer: "Empório Vida Plena", total: 2_104, status: "paid" },
  { id: "2026-0461", customer: "Casa Dois Irmãos", total: 158.3, status: "pending" },
];

export default function FilteredOrders() {
  const { formatNumber } = useFormat();
  const [active, setActive] = useState<Status[]>([]);
  const visible = active.length ? orders.filter((order) => active.includes(order.status)) : orders;
  const toggle = (status: Status) =>
    setActive((current) =>
      current.includes(status) ? current.filter((item) => item !== status) : [...current, status],
    );
  return (
    <div className="flex w-full flex-col gap-3">
      <div
        className="flex flex-wrap items-center gap-2"
        role="group"
        aria-label="Filtrar por situação"
      >
        {(Object.keys(statuses) as Status[]).map((status) => (
          <Chip
            key={status}
            variant="outlined"
            color={statuses[status].color}
            selected={active.includes(status)}
            onClick={() => toggle(status)}
          >
            {statuses[status].label}
          </Chip>
        ))}
        <Button
          variant="text"
          size="sm"
          prependIcon={<FilterXIcon aria-hidden />}
          disabled={active.length === 0 ? "Nenhum filtro aplicado." : undefined}
          onClick={() => setActive([])}
        >
          Limpar
        </Button>
      </div>
      <List
        label="Pedidos"
        divider="line"
        items={visible}
        render={(order) => ({
          id: order.id,
          title: `Pedido ${order.id}`,
          description: order.customer,
          details: <span className="tabular-nums">{formatNumber("currency", order.total)}</span>,
          status: (
            <Chip
              variant="stamp"
              density="compact"
              color={statuses[order.status].color}
              prependIcon={statuses[order.status].icon}
            >
              {statuses[order.status].label}
            </Chip>
          ),
        })}
      />
    </div>
  );
}
