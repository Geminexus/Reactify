import { Chip, List, toast, type ChipAppearance } from "@geminexus/reactify";
import { CircleCheckIcon, MapPinIcon, OctagonXIcon, RotateCcwIcon, TruckIcon } from "lucide-react";

type DeliveryStatus = "route" | "delivered" | "failed";

const deliveries = [
  {
    id: "d1",
    recipient: "Mercado Bom Preço",
    address: "Rua das Flores, 120 · Centro",
    window: "8h–10h",
    status: "delivered",
  },
  {
    id: "d2",
    recipient: "Padaria Pão Quente",
    address: "Av. Brasil, 2.045 · Jardim América",
    window: "10h–12h",
    status: "route",
  },
  {
    id: "d3",
    recipient: "Farmácia Vida Plena",
    address: "Rua Sete de Setembro, 88, sala 4 · Vila Nova",
    window: "13h–15h",
    status: "failed",
  },
] satisfies { status: DeliveryStatus; [key: string]: string }[];

const statuses = {
  route: { label: "Em rota", color: "progress", icon: <TruckIcon /> },
  delivered: { label: "Entregue", color: "success", icon: <CircleCheckIcon /> },
  failed: { label: "Ausente", color: "danger", icon: <OctagonXIcon /> },
} satisfies Record<DeliveryStatus, ChipAppearance>;

// A placa do ícone ganha a cor da situação: reforço do carimbo, não o sinal.
const accents = { route: "progress", delivered: "success", failed: "danger" } as const;

export default function DeliveriesOfTheDay() {
  return (
    <List
      className="w-full"
      label="Entregas de hoje"
      // #region midia
      layout="media"
      divider="inset"
      // #endregion
      items={deliveries}
      render={(delivery) => ({
        id: delivery.id,
        title: delivery.recipient,
        description: delivery.address,
        media: <MapPinIcon aria-hidden />,
        accent: accents[delivery.status],
        details: <span>Janela {delivery.window}</span>,
        status: (
          <Chip
            variant="stamp"
            density="compact"
            color={statuses[delivery.status].color}
            prependIcon={statuses[delivery.status].icon}
          >
            {statuses[delivery.status].label}
          </Chip>
        ),
        actions:
          delivery.status === "failed"
            ? [
                {
                  id: "reagendar",
                  label: "Reagendar",
                  icon: <RotateCcwIcon aria-hidden />,
                  onSelect: () => toast.success(`Entrega de ${delivery.recipient} reagendada`),
                },
              ]
            : undefined,
      })}
    />
  );
}
