import { Chip, List, Stack, TableFilters, type FilterFieldConfig } from "@geminexus/reactify";
import { useState } from "react";

import { carriers, deliveries, statusLabels, type DeliveryStatus } from "./entregas";

interface DeliveryFilters {
  q?: string;
  status?: DeliveryStatus;
  carriers?: string[];
  district?: string;
}

const districts = [...new Set(deliveries.map((delivery) => delivery.district))].sort();

// #region campos
const fields: FilterFieldConfig<DeliveryFilters>[] = [
  // `inline`: fica à vista na barra, ao lado do botão Filtros.
  {
    type: "text",
    name: "q",
    label: "Buscar entrega",
    placeholder: "Código ou cliente",
    inline: true,
  },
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
  {
    type: "select",
    name: "district",
    label: "Bairro",
    options: districts.map((district) => ({ value: district, label: district })),
  },
];
// #endregion

const statusColors = {
  inTransit: "progress",
  awaitingPickup: "warning",
  delivered: "success",
  returned: "danger",
} as const;

export default function FiltersPanel() {
  const [filters, setFilters] = useState<Partial<DeliveryFilters>>({ status: "inTransit" });
  const query = (filters.q ?? "").toLowerCase();
  const visible = deliveries.filter(
    (delivery) =>
      (!query || `${delivery.code} ${delivery.recipient}`.toLowerCase().includes(query)) &&
      (!filters.status || delivery.status === filters.status) &&
      (!filters.carriers?.length || filters.carriers.includes(delivery.carrier)) &&
      (!filters.district || delivery.district === filters.district),
  );
  return (
    <Stack gap="md" className="w-full">
      <TableFilters fields={fields} values={filters} onChange={setFilters} />
      <List
        label="Entregas"
        layout="simple"
        divider="line"
        items={visible}
        empty={{ title: "Nenhuma entrega com esses filtros" }}
        render={(delivery) => ({
          id: delivery.code,
          title: delivery.recipient,
          description: `${delivery.code} · ${delivery.district} · ${delivery.carrier}`,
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
