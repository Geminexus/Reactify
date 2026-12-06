import { Chip, List, Stack, TableFilters, type FilterFieldConfig } from "@geminexus/reactify";
import { TruckIcon } from "lucide-react";
import { useState } from "react";

import { carriers, deliveries, statusLabels, type DeliveryStatus } from "./entregas";

interface DeliveryFilters {
  q?: string;
  status?: DeliveryStatus;
  carriers?: string[];
}

const fields: FilterFieldConfig<DeliveryFilters>[] = [
  { type: "text", name: "q", label: "Buscar entrega", placeholder: "Código ou destinatário" },
  {
    type: "select",
    name: "status",
    label: "Situação",
    options: Object.entries(statusLabels).map(([value, label]) => ({ value, label })),
  },
  {
    type: "autocomplete",
    name: "carriers",
    label: "Transportadoras",
    multiple: true,
    options: carriers.map((carrier) => ({ value: carrier, label: carrier })),
  },
];

const statusColors = {
  inTransit: "progress",
  awaitingPickup: "warning",
  delivered: "success",
  returned: "danger",
} as const;

export default function FiltersOverList() {
  // #region controlado
  const [filters, setFilters] = useState<Partial<DeliveryFilters>>({ status: "inTransit" });
  const query = (filters.q ?? "").toLowerCase();
  const visible = deliveries.filter(
    (delivery) =>
      (!query || `${delivery.code} ${delivery.recipient}`.toLowerCase().includes(query)) &&
      (!filters.status || delivery.status === filters.status) &&
      (!filters.carriers?.length || filters.carriers.includes(delivery.carrier)),
  );
  // #endregion
  return (
    <Stack gap="md" className="w-full">
      <TableFilters fields={fields} values={filters} onChange={setFilters} />
      <List
        label="Entregas"
        layout="media"
        divider="line"
        items={visible}
        empty={{ title: "Nenhuma entrega com esses filtros" }}
        render={(delivery) => ({
          id: delivery.code,
          title: delivery.recipient,
          description: `${delivery.code} · ${delivery.district}`,
          media: <TruckIcon aria-hidden />,
          details: delivery.carrier,
          status: (
            <Chip variant="stamp" density="compact" color={statusColors[delivery.status]}>
              {statusLabels[delivery.status]}
            </Chip>
          ),
        })}
      />
    </Stack>
  );
}
