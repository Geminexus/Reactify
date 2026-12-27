import {
  Button,
  Card,
  CheckboxField,
  Chip,
  SplitLayout,
  useSplitLayout,
} from "@geminexus/reactify";
import { SlidersHorizontalIcon } from "lucide-react";
import { useState } from "react";

const statuses = ["Em rota", "Atrasada", "Entregue"];

const deliveries = [
  { id: "E-2041", customer: "Mercado Bom Preço", status: "Em rota" },
  { id: "E-2045", customer: "Padaria Estrela", status: "Atrasada" },
  { id: "E-2047", customer: "Farmácia Vida", status: "Entregue" },
  { id: "E-2052", customer: "Oficina Rocha", status: "Atrasada" },
];

// O botão vive no conteúdo e fala com o `SplitLayout` em volta: nenhum
// estado de "aberto" no app.
function FiltersToggle() {
  const split = useSplitLayout();
  return (
    <Button
      variant="outlined"
      size="sm"
      prependIcon={<SlidersHorizontalIcon aria-hidden />}
      aria-expanded={!split?.collapsed}
      onClick={split?.toggle}
    >
      {split?.collapsed ? "Mostrar filtros" : "Esconder filtros"}
    </Button>
  );
}

export default function DeliveriesWithFilters() {
  const [shown, setShown] = useState<string[]>(statuses);
  const visible = deliveries.filter((delivery) => shown.includes(delivery.status));
  return (
    // `collapsible`: a lateral recolhe pelo botão da divisa ou pelo botão do
    // conteúdo, e a lista ganha a largura toda.
    <SplitLayout
      collapsible
      asideSide="start"
      asideWidth="64"
      stackBelow="md"
      asideLabel="Filtros"
      aside={
        <Card headingLevel={2} title="Filtros" density="compact">
          <CheckboxField
            label="Situação"
            options={statuses.map((status) => ({ value: status, label: status }))}
            value={shown}
            onChange={(value: string[]) => setShown(value)}
          />
        </Card>
      }
    >
      <Card
        variant="plain"
        headingLevel={2}
        title={`${visible.length} entregas`}
        headerActions={<FiltersToggle />}
      >
        <ul className="m-0 flex list-none flex-col divide-y divide-border p-0">
          {visible.map((delivery) => (
            <li key={delivery.id} className="flex flex-wrap items-center gap-x-4 gap-y-1 py-3">
              <span className="font-mono text-meta">{delivery.id}</span>
              <span className="min-w-0 flex-1 text-body">{delivery.customer}</span>
              <Chip variant="tonal" density="compact">
                {delivery.status}
              </Chip>
            </li>
          ))}
        </ul>
      </Card>
    </SplitLayout>
  );
}
